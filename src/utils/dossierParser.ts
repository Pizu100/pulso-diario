import {
  BASE_SNAPSHOT,
  computeDerivedSnapshotFields,
  type AnomalyStory,
  type AssetItem,
  type DossierSnapshot,
  type HorizonKey,
  type HorizonScenario,
  type NewsItem,
} from '../data/dossierData'

export interface ParseDossierResult {
  snapshot: DossierSnapshot
  stats: {
    matchedAssets: number
    parsedNews: number
    parsedQuestions: number
    parsedHorizons: number
  }
}

const ASSET_MATCHERS: { id: string; rx: RegExp; unitHint?: string }[] = [
  { id: 'us10y', rx: /\b(?:US\s*10Y|bono(?:s)?\s*(?:EE\.?\s*UU\.?|del\s*Tesoro)?\s*(?:a\s*)?10\s*a[ñn]os)\b/i, unitHint: '%' },
  { id: 'hy-oas', rx: /\bHY\s*OAS\b/i, unitHint: 'pb' },
  { id: 'ig-oas', rx: /\bIG\s*OAS\b/i, unitHint: 'pb' },
  { id: 'brent', rx: /\b(?:Crudo\s*)?Brent\b/i, unitHint: 'USD' },
  { id: 'wti', rx: /\bWTI\b/i, unitHint: 'USD' },
  { id: 'ttf', rx: /\b(?:Gas\s*)?TTF\b/i, unitHint: '€' },
  { id: 'xau', rx: /\b(?:Oro|XAU(?:\/USD)?)\b/i },
  { id: 'xag', rx: /\b(?:Plata|XAG(?:\/USD)?)\b/i },
  { id: 'ndx', rx: /\b(?:Nasdaq\s*100|NDX)\b/i },
  { id: 'sp500', rx: /\b(?:S&P\s*500|SPX)\b/i },
  { id: 'dow', rx: /\b(?:Dow\s*Jones|DJI)\b/i },
  { id: 'ionq', rx: /\bIonQ\b/i },
  { id: 'ibex', rx: /\bIBEX\s*35\b/i },
  { id: 'stoxx50', rx: /\bEuro\s*Stoxx\s*50\b/i },
  { id: 'dax', rx: /\bDAX\b/i },
  { id: 'cac', rx: /\bCAC\s*40\b/i },
  { id: 'ftse100', rx: /\bFTSE\s*100\b/i },
  { id: 'ftsemib', rx: /\bFTSE\s*MIB\b/i },
  { id: 'eurusd', rx: /\bEUR\/USD\b/i },
  { id: 'dxy', rx: /\bDXY\b/i },
  { id: 'usdjpy', rx: /\bUSD\/JPY\b/i },
  { id: 'btceth', rx: /\bBTC\/ETH\b/i },
  { id: 'btc', rx: /\b(?:Bitcoin|BTC(?:\/USD)?)\b/i },
  { id: 'eth', rx: /\b(?:Ethereum|ETH(?:\/USD)?)\b/i },
  { id: 'sol', rx: /\b(?:Solana|SOL(?:\/USD)?)\b/i },
  { id: 'bnb', rx: /\bBNB(?:\/USD)?\b/i },
  { id: 'xrp', rx: /\bXRP(?:\/USD)?\b/i },
]

function parseSpanishFloat(raw: string): number | null {
  const clean = raw.replace(/\s/g, '').replace(/[−–]/g, '-')
  // Handle 19.565,35 vs 5,10 vs 1,0665 vs 48.200
  let normalized = clean
  if (clean.includes(',') && clean.includes('.')) {
    normalized = clean.replace(/\./g, '').replace(',', '.')
  } else if (clean.includes(',')) {
    normalized = clean.replace(',', '.')
  } else if (/^\-?\d{1,3}\.\d{3}$/.test(clean)) {
    normalized = clean.replace(/\./g, '')
  }
  const n = Number(normalized)
  return Number.isFinite(n) ? n : null
}

function detectHorizon(raw: string): { key: HorizonKey; label: string } {
  const s = raw.toLowerCase()
  if (/mismo\s*d[ií]a|intrad|hoy/.test(s)) return { key: 'hoy', label: raw.trim() }
  if (/semanal|semana/.test(s)) return { key: 'semanal', label: raw.trim() }
  if (/10\s*a[ñn]os|d[eé]cada/.test(s)) return { key: '10y', label: raw.trim() }
  if (/5\s*a[ñn]os/.test(s)) return { key: '5y', label: raw.trim() }
  if (/2\s*a[ñn]os/.test(s)) return { key: '2y', label: raw.trim() }
  return { key: '1y', label: raw.trim() || '1 año' }
}

function findMentionedAssets(text: string): string[] {
  const found: string[] = []
  for (const m of ASSET_MATCHERS) {
    if (m.rx.test(text) && !found.includes(m.id)) found.push(m.id)
  }
  return found
}

export function parseGeminiDossier(rawText: string): ParseDossierResult {
  const text = rawText.replace(/\r\n/g, '\n').trim()
  const now = new Date()

  // Extract date and cutoff time
  const dateMatch = text.match(/(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?:\s+de\s+(\d{4}))?/i)
  const timeMatch = text.match(/(\d{1,2}:\d{2}\s*(?:CET|CEST|UTC))/i)
  const headlineBracket = text.match(/\(([^()]{15,120})\)\s*\]/)

  const monthShortMap: Record<string, string> = {
    enero: 'ene', febrero: 'feb', marzo: 'mar', abril: 'abr', mayo: 'may', junio: 'jun',
    julio: 'jul', agosto: 'ago', septiembre: 'sep', octubre: 'oct', noviembre: 'nov', diciembre: 'dic',
  }

  const dateShort = dateMatch
    ? `${dateMatch[1]} ${monthShortMap[dateMatch[2].toLowerCase()] || dateMatch[2].slice(0, 3)}`
    : new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(now).replace('.', '')
  const dateFull = dateMatch
    ? `${dateMatch[1]} de ${dateMatch[2].toLowerCase()}${dateMatch[3] ? ` de ${dateMatch[3]}` : ''}`
    : new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'long', year: 'numeric' }).format(now)
  const cutoff = timeMatch ? timeMatch[1].toUpperCase() : 'Importado'

  // Clone base assets to enrich with parsed values
  const clonedAssets: AssetItem[] = BASE_SNAPSHOT.assets.map((a) => ({
    ...a,
    causal: {
      ...a.causal,
      impacts: {
        gobiernos: { ...a.causal.impacts.gobiernos },
        sectoresFavor: { ...a.causal.impacts.sectoresFavor },
        sectoresPresion: { ...a.causal.impacts.sectoresPresion },
        bolsillo: { ...a.causal.impacts.bolsillo },
      },
      relatedAssetIds: [...a.causal.relatedAssetIds],
    },
    sparkline: a.sparkline ? [...a.sparkline] : undefined,
  }))

  let matchedAssets = 0
  const lines = text.split('\n').map((l) => l.trim()).filter(Boolean)

  for (const matcher of ASSET_MATCHERS) {
    const asset = clonedAssets.find((a) => a.id === matcher.id)
    if (!asset) continue

    // Find the first informative line mentioning the asset
    const relevantLine = lines.find((l) => matcher.rx.test(l) && !l.startsWith('¿'))
    if (!relevantLine) continue

    const isUnavailable = /datos insuficientes|no verificable/i.test(relevantLine)
    const sliceIdx = Math.max(0, relevantLine.search(matcher.rx))
    const windowStr = relevantLine.slice(sliceIdx, sliceIdx + 120)

    const pctMatch = windowStr.match(/([+\-−–]?\d+(?:,\d+)?)\s*%/)
    const pbMatch = windowStr.match(/(\d{2,4})\s*pb\b/i)
    const priceMatch = windowStr.match(
      /(?:en|a|al|hasta|en\s+torno\s+a|cotiza\s+en|spot\s+en)\s*~?(\d{1,3}(?:\.\d{3})*(?:,\d+)?|\d+(?:,\d+)?)\s*(%|USD|EUR|€|pb)?/i,
    )

    let changed = false

    if (pctMatch) {
      const val = parseSpanishFloat(pctMatch[1])
      if (val !== null) {
        if (asset.id === 'us10y' && Math.abs(val) > 2 && Math.abs(val) < 12) {
          asset.price = `${pctMatch[1].replace('.', ',')}%`
          changed = true
        } else {
          const sign = val > 0 ? '+' : val < 0 ? '−' : ''
          asset.delta = `${sign}${Math.abs(val).toFixed(2).replace('.', ',')}%`
          asset.deltaDirection = val > 0.02 ? 'up' : val < -0.02 ? 'down' : 'flat'
          changed = true
        }
      }
    }

    if (pbMatch && (asset.id === 'hy-oas' || asset.id === 'ig-oas')) {
      asset.price = `${pbMatch[1]} pb`
      changed = true
    }

    if (priceMatch && asset.id !== 'hy-oas' && asset.id !== 'ig-oas') {
      const rawNum = priceMatch[1]
      const unit = priceMatch[2]
      const numeric = parseSpanishFloat(rawNum)
      if (numeric !== null && numeric > 0) {
        if (asset.id === 'us10y' && unit === '%') {
          asset.price = `${rawNum}%`
        } else if (asset.id === 'ttf') {
          asset.price = `${rawNum}\u00A0€`
        } else if (asset.id === 'brent' || asset.id === 'wti') {
          asset.price = `${rawNum} USD`
        } else {
          asset.price = rawNum
        }
        changed = true
      }
    }

    if (isUnavailable) {
      asset.telemetryStatus = 'stale'
      asset.telemetryNote = 'Sin dato live en el dossier importado'
      changed = true
    } else if (changed) {
      asset.telemetryStatus = 'live'
    }

    if (changed) matchedAssets++
  }

  // Extract News items (🟢 / 🟡 / 🔴)
  const newsItems: NewsItem[] = []
  for (const line of lines) {
    const nm = line.match(/^(🟢|🟡|🔴)\s*(?:Escenario\s+muy\s+probable|Escenario\s+poco\s+probable|Ruido\s+Retail)?\s*[—–:\-]?\s*(.+)$/i)
    if (!nm) continue
    const emoji = nm[1]
    const rest = nm[2].trim()
    const [titlePart, ...detailParts] = rest.split(':')
    const tier: NewsItem['tier'] =
      emoji === '🟢' ? 'muy_probable' : emoji === '🟡' ? 'poco_probable' : 'ruido_retail'
    newsItems.push({
      id: `gem-news-${newsItems.length + 1}`,
      tier,
      tierLabel:
        tier === 'muy_probable'
          ? 'Escenario muy probable'
          : tier === 'poco_probable'
            ? 'Escenario poco probable'
            : 'Ruido retail',
      title: (titlePart || rest).trim(),
      detail: detailParts.join(':').trim() || rest,
      impactAssets: findMentionedAssets(rest).slice(0, 5),
    })
  }

  // Extract Phase 2 Socratic Q&A
  const anomalyStories: AnomalyStory[] = []
  const qRegex = /(¿[^?]+\?)\s*\n+\s*(?:Resoluci[oó]n(?:\s+Institucional)?\s*:)?\s*([^\n]+)/gi
  let qm: RegExpExecArray | null
  let qIdx = 0
  while ((qm = qRegex.exec(text)) !== null && qIdx < 3) {
    const question = qm[1].trim()
    const answer = qm[2].trim()
    const visualTypes: AnomalyStory['visualType'][] = [
      'rates-vs-stocks',
      'eur-oversold',
      'gas-divergence',
    ]
    anomalyStories.push({
      id: `gem-story-${qIdx + 1}`,
      number: `0${qIdx + 1}`,
      tag: qIdx === 0 ? 'Clave principal' : qIdx === 1 ? 'Tensión / trampa' : 'Divergencia',
      title: question.replace(/^¿/, '').replace(/\?$/, ''),
      summary: answer.slice(0, 165) + (answer.length > 165 ? '…' : ''),
      visualType: visualTypes[qIdx % 3],
      question,
      answer,
      relatedAssetIds: findMentionedAssets(`${question} ${answer}`).slice(0, 4),
    })
    qIdx++
  }

  // Extract Phase 3 table rows (| Horizonte | Activo | Vector | Catalizador | Invalidación |)
  const parsedHorizons: HorizonScenario[] = []
  for (const line of lines) {
    if (!line.startsWith('|')) continue
    const cols = line.split('|').map((c) => c.trim()).filter(Boolean)
    if (cols.length < 5) continue
    if (/^horizonte$/i.test(cols[0]) || /^:?-{2,}/.test(cols[0])) continue

    const hInfo = detectHorizon(cols[0])
    const focusTitle = cols[1]
    const vector = cols[2]
    const catalyst = cols[3]
    const invalidation = cols[4]
    const bias: HorizonScenario['bias'] = /alcista/i.test(vector)
      ? 'alcista'
      : /bajista|presi[oó]n/i.test(vector)
        ? 'bajista'
        : /whipsaw|barrido|volatil/i.test(vector)
          ? 'volatilidad'
          : /rango|compresi/i.test(vector)
            ? 'rango'
            : 'rotacion'

    parsedHorizons.push({
      id: `gem-h-${parsedHorizons.length + 1}`,
      horizon: hInfo.key,
      horizonLabel: hInfo.label,
      focusTitle,
      focusAssetIds: findMentionedAssets(`${focusTitle} ${vector}`).slice(0, 4),
      bias,
      biasLabel:
        bias === 'alcista'
          ? 'Sesgo alcista'
          : bias === 'bajista'
            ? 'Presión bajista'
            : bias === 'volatilidad'
              ? 'Alta volatilidad'
              : bias === 'rango'
                ? 'En rango'
                : 'Rotación',
      vector,
      catalystShort: catalyst.slice(0, 56) + (catalyst.length > 56 ? '…' : ''),
      catalyst,
      invalidationBullets: invalidation
        .split(/;\s+/)
        .map((s) => s.trim())
        .filter(Boolean),
      invalidationText: invalidation,
    })
  }

  // Keep long-term 2y / 5y / 10y investor scenarios always attached
  const longTermScenarios = BASE_SNAPSHOT.horizonScenarios.filter((h) => h.isLongTermModel)
  const finalHorizons = parsedHorizons.length
    ? [...parsedHorizons, ...longTermScenarios]
    : BASE_SNAPSHOT.horizonScenarios

  const customHeadline = headlineBracket
    ? headlineBracket[1].trim()
    : `Dossier Gemini · ${dateShort}`

  const draft: DossierSnapshot = {
    id: `gemini-${now.getTime()}`,
    source: 'gemini',
    importedAt: now.toISOString(),
    meta: {
      ...BASE_SNAPSHOT.meta,
      dateShort,
      dateFull,
      cutoff,
      sessionTag: 'Gemini importado',
      headline: customHeadline,
      subheadline: `Procesado automáticamente desde tu texto exportado (${matchedAssets} activos detectados, ${newsItems.length || BASE_SNAPSHOT.newsItems.length} noticias).`,
    },
    assets: clonedAssets,
    ibexMovers: BASE_SNAPSHOT.ibexMovers,
    btcPredictionBands: BASE_SNAPSHOT.btcPredictionBands,
    euGasReserves: BASE_SNAPSHOT.euGasReserves,
    anomalyStories: anomalyStories.length ? anomalyStories : BASE_SNAPSHOT.anomalyStories,
    newsItems: newsItems.length ? newsItems : BASE_SNAPSHOT.newsItems,
    sectorImpacts: BASE_SNAPSHOT.sectorImpacts,
    horizonScenarios: finalHorizons,
  }

  const snapshot = computeDerivedSnapshotFields(draft)

  return {
    snapshot,
    stats: {
      matchedAssets,
      parsedNews: newsItems.length,
      parsedQuestions: anomalyStories.length,
      parsedHorizons: parsedHorizons.length,
    },
  }
}
