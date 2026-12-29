import type { AssetItem, DossierSnapshot } from '../data/dossierData'

export interface QaPromptSuggestion {
  label: string
  question: string
}

export function getSuggestedQuestions(asset: AssetItem): QaPromptSuggestion[] {
  return [
    {
      label: '¿Mi bolsillo / hipoteca?',
      question: `¿Cómo afecta ${asset.ticker} a mi bolsillo o hipoteca?`,
    },
    {
      label: '¿Qué sectores ganan?',
      question: `¿Qué sectores ganan y cuáles pierden con ${asset.ticker}?`,
    },
    {
      label: '¿Nivel clave / invalidación?',
      question: `¿Qué nivel anularía este movimiento en ${asset.ticker}?`,
    },
    {
      label: 'Sin tecnicismos',
      question: `Explícame ${asset.ticker} hoy sin tecnicismos.`,
    },
  ]
}

function stripTokens(text: string): string {
  return text.replace(/\[\[([^\]]+)\]\]/g, '$1')
}

export function answerAssetQuestion(
  asset: AssetItem,
  rawQuestion: string,
  snapshot: DossierSnapshot,
): string {
  const q = rawQuestion.toLowerCase().trim()
  const { causal } = asset
  const relatedHorizons = snapshot.horizonScenarios.filter((h) =>
    h.focusAssetIds.includes(asset.id),
  )

  const header = `${asset.ticker} está ahora en ${asset.price}${asset.unit ? ` ${asset.unit}` : ''}${asset.delta ? ` (${asset.delta})` : ''} — nivel ${causal.levelLabel.toLowerCase()}.`

  // 1. Pocket / mortgage / inflation / family impact
  if (/bolsillo|hipoteca|casa|pr[eé]stamo|gasolina|luz|factura|inflaci[oó]n|familia|ahorro|mi dinero/.test(q)) {
    return `${header}\n\nImpacto en tu día a día: ${stripTokens(causal.impacts.bolsillo.text)}\n\nY en política económica: ${stripTokens(causal.impacts.gobiernos.text)}`
  }

  // 2. Sectors winning / losing
  if (/sector|gana|pierde|empresa|acci[oó]n|tech|tecnol|banca|energ|utilit|favor|contra/.test(q)) {
    return `${header}\n\n• Viento a favor: ${stripTokens(causal.impacts.sectoresFavor.text)}\n• Presión / riesgo: ${stripTokens(causal.impacts.sectoresPresion.text)}`
  }

  // 3. Invalidation / triggers / levels / forecast
  if (/nivel|invalida|anula|frena|soporte|resistencia|cuando|cu[aá]ndo|objetivo|futuro|pasar|escenario|horizonte/.test(q)) {
    if (relatedHorizons.length > 0) {
      const lines = relatedHorizons.slice(0, 2).map((h) => {
        const inv = stripTokens(h.invalidationBullets[0] || h.invalidationText)
        return `• ${h.horizonLabel} (${h.biasLabel}): ${inv}`
      })
      return `${header}\n\nNiveles clave según los escenarios activos:\n${lines.join('\n')}\n\nContexto inmediato: ${stripTokens(causal.todayNuance)}`
    }
    return `${header}\n\nNo hay una invalidación numérica fija asignada hoy a ${asset.ticker}, así que la señal práctica es vigilar su rango: ${stripTokens(causal.todayNuance)}`
  }

  // 4. Plain Spanish / simple explanation / beginner
  if (/sencill|simple|tonto|niño|15 a|tecnicismo|f[aá]cil|no entiendo|qu[eé] significa|resumen|explic/.test(q)) {
    return `En palabras claras: ${asset.teaser}\n\n${stripTokens(causal.generalRule)}\n\nHoy (${snapshot.meta.dateShort}): ${stripTokens(causal.todayNuance)}`
  }

  // 5. Central banks / governments
  if (/gobierno|fed|bce|banco central|tipos|d[eé]ficit|deuda|pol[ií]tica|actas|fomc/.test(q)) {
    return `${header}\n\nEfecto en gobiernos y bancos centrales: ${stripTokens(causal.impacts.gobiernos.text)}\n\nLectura de la sesión: ${stripTokens(causal.todayNuance)}`
  }

  // 6. Why / trap / anomaly / movement
  if (/por qu[eé]|causa|trampa|anomal|cae|sube|baja|mueve|brusc/.test(q)) {
    const extra = asset.anomalyReason ? `\n\nPor qué destaca hoy: ${asset.anomalyReason}` : ''
    return `${header}\n\n${stripTokens(causal.movementSummary)}${extra}\n\nMatiz clave: ${stripTokens(causal.todayNuance)}`
  }

  // 7. Default structured executive briefing
  return `${header}\n\n• Movimiento: ${stripTokens(causal.movementSummary)}\n• Gobiernos/BC: ${stripTokens(causal.impacts.gobiernos.text)}\n• Bolsillo: ${stripTokens(causal.impacts.bolsillo.text)}\n• Matiz hoy: ${stripTokens(causal.todayNuance)}`
}
