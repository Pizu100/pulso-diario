// Pulso Diario — Descarga automática de datos reales de mercado (Yahoo Finance, CoinGecko, BCE Frankfurter, RSS).
// Sin IA y sin claves API. Escribe únicamente datos públicos en src/data/liveSnapshot.json.
import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)))
const P = (...parts) => path.join(ROOT, ...parts)
const UA = 'Mozilla/5.0 (compatible; PulsoDiario/1.0)'

async function fetchText(url, { timeoutMs = 15000, retries = 1 } = {}) {
  let lastErr
  for (let i = 0; i <= retries; i++) {
    const ctl = new AbortController()
    const t = setTimeout(() => ctl.abort(), timeoutMs)
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: '*/*' }, signal: ctl.signal })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const buf = await res.arrayBuffer()
      const ct = res.headers.get('content-type') || ''
      let enc = (ct.match(/charset=([\w-]+)/i) || [])[1]
      if (!enc) {
        enc = (new TextDecoder('latin1').decode(buf.slice(0, 220)).match(/encoding=["']([\w-]+)["']/i) || [])[1]
      }
      try {
        return new TextDecoder(enc || 'utf-8').decode(buf)
      } catch {
        return new TextDecoder('utf-8').decode(buf)
      }
    } catch (e) {
      lastErr = e
      await new Promise((r) => setTimeout(r, 900 * (i + 1)))
    } finally {
      clearTimeout(t)
    }
  }
  throw new Error(`${url} -> ${lastErr?.message || lastErr}`)
}

const fetchJson = async (url, opts) => JSON.parse(await fetchText(url, opts))
const pct = (a, b) => (b ? ((a / b) - 1) * 100 : 0)
const round = (n, d = 4) => Math.round(n * 10 ** d) / 10 ** d

function downsample(arr, n = 10) {
  const a = (arr || []).filter((x) => typeof x === 'number' && Number.isFinite(x))
  if (a.length <= n) return a.length ? a : []
  const out = []
  for (let i = 0; i < n; i++) out.push(a[Math.round((i * (a.length - 1)) / (n - 1))])
  return out
}

async function fetchYahoo(symbol) {
  const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(symbol)}?range=1y&interval=1d`
  const j = await fetchJson(url, { timeoutMs: 12000, retries: 1 })
  const r = j?.chart?.result?.[0]
  if (!r) throw new Error(`Sin resultado Yahoo para ${symbol}`)

  const metaPrice = r.meta?.regularMarketPrice
  const closesRaw = r.indicators?.quote?.[0]?.close || []
  const highsRaw = r.indicators?.quote?.[0]?.high || []
  const lowsRaw = r.indicators?.quote?.[0]?.low || []
  const ts = r.timestamp || []

  const valid = []
  for (let i = 0; i < ts.length; i++) {
    const c = closesRaw[i]
    if (typeof c === 'number' && Number.isFinite(c)) {
      valid.push({
        t: ts[i],
        c,
        h: typeof highsRaw[i] === 'number' ? highsRaw[i] : c,
        l: typeof lowsRaw[i] === 'number' ? lowsRaw[i] : c,
      })
    }
  }
  const price = typeof metaPrice === 'number' && Number.isFinite(metaPrice)
    ? metaPrice
    : valid.at(-1)?.c
  if (!(typeof price === 'number' && Number.isFinite(price))) {
    throw new Error(`Precio inválido Yahoo para ${symbol}`)
  }

  const todayIso = new Date((r.meta?.regularMarketTime || Math.floor(Date.now() / 1000)) * 1000)
    .toISOString()
    .slice(0, 10)
  const hist = valid.filter((p) => new Date(p.t * 1000).toISOString().slice(0, 10) !== todayIso)
  const prevClose = hist.at(-1)?.c ?? r.meta?.chartPreviousClose ?? price
  const close30d = hist.length >= 22 ? hist[hist.length - 22].c : hist[0]?.c ?? prevClose

  const allLows = valid.map((p) => p.l)
  const allHighs = valid.map((p) => p.h)
  const low52 = allLows.length ? Math.min(...allLows, price) : price
  const high52 = allHighs.length ? Math.max(...allHighs, price) : price
  const levelPosition = high52 > low52
    ? Math.max(2, Math.min(98, Math.round(((price - low52) / (high52 - low52)) * 100)))
    : 50

  const sparkBase = [...hist.slice(-9).map((p) => p.c), price]
  const sparkline = downsample(sparkBase, 10).map((x) => round(x, 4))

  return {
    price: round(price, 4),
    prevClose: round(prevClose, 4),
    change24h: round(pct(price, prevClose), 2),
    change30d: round(pct(price, close30d), 2),
    low52: round(low52, 4),
    high52: round(high52, 4),
    levelPosition,
    sparkline,
    currency: r.meta?.currency || '',
    source: 'Yahoo Finance',
    asOf: new Date((r.meta?.regularMarketTime || Math.floor(Date.now() / 1000)) * 1000).toISOString(),
  }
}

async function fetchCoinGecko() {
  const ids = ['bitcoin', 'ethereum', 'solana', 'binancecoin', 'ripple']
  const url = `https://api.coingecko.com/api/v3/coins/markets?vs_currency=usd&ids=${ids.join(',')}&sparkline=true&price_change_percentage=24h,30d`
  const data = await fetchJson(url, { timeoutMs: 14000, retries: 1 })
  const out = {}
  for (const c of data) {
    const spark = downsample(c.sparkline_in_7d?.price || [c.current_price], 10).map((x) => round(x, 4))
    const low = spark.length ? Math.min(...spark) : c.low_24h || c.current_price
    const high = spark.length ? Math.max(...spark) : c.high_24h || c.current_price
    // Use ATH/ATL or 7d+30d range estimate for level position
    const ath = typeof c.ath === 'number' ? c.ath : high * 1.4
    const atlRef = Math.min(low * 0.55, c.current_price * 0.65)
    const levelPosition = ath > atlRef
      ? Math.max(4, Math.min(96, Math.round(((c.current_price - atlRef) / (ath - atlRef)) * 100)))
      : 50
    out[c.id] = {
      price: round(c.current_price, c.current_price < 10 ? 4 : 2),
      change24h: round(c.price_change_percentage_24h_in_currency ?? c.price_change_percentage_24h ?? 0, 2),
      change30d: round(c.price_change_percentage_30d_in_currency ?? 0, 2),
      levelPosition,
      sparkline: spark.length >= 2 ? spark : [c.current_price, c.current_price],
      source: 'CoinGecko',
      asOf: c.last_updated || new Date().toISOString(),
    }
  }
  return out
}

async function fetchFxFrankfurter() {
  const end = new Date()
  const start = new Date(end.getTime() - 40 * 864e5)
  const iso = (d) => d.toISOString().slice(0, 10)
  const j = await fetchJson(`https://api.frankfurter.app/${iso(start)}..${iso(end)}?from=EUR&to=USD`, {
    timeoutMs: 12000,
    retries: 1,
  })
  const days = Object.keys(j.rates || {}).sort()
  if (!days.length) throw new Error('Frankfurter sin tasas')
  const series = days.map((d) => j.rates[d].USD)
  const price = series.at(-1)
  const prev = series.at(-2) ?? price
  const old = series[0] ?? prev
  const min = Math.min(...series)
  const max = Math.max(...series)
  const levelPosition = max > min ? Math.max(5, Math.min(95, Math.round(((price - min) / (max - min)) * 100))) : 50
  return {
    price: round(price, 4),
    prevClose: round(prev, 4),
    change24h: round(pct(price, prev), 2),
    change30d: round(pct(price, old), 2),
    levelPosition,
    sparkline: downsample(series.slice(-12), 10).map((x) => round(x, 4)),
    source: 'BCE (Frankfurter)',
    asOf: days.at(-1),
  }
}

const ENT = {
  amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
  hellip: '…', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”',
}
function decodeEntities(s) {
  return String(s || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&([a-z]+);/gi, (m, n) => ENT[n.toLowerCase()] ?? m)
}
const stripHtml = (s) => decodeEntities(decodeEntities(s).replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()
function pickTag(block, names) {
  for (const n of names) {
    const m = block.match(new RegExp(`<${n}(?:\\s[^>]*)?>([\\s\\S]*?)</${n}>`, 'i'))
    if (m && m[1].trim()) return m[1]
  }
  return ''
}

const RSS_FEEDS = [
  { name: 'Cinco Días', url: 'https://feeds.elpais.com/mrss-s/pages/ep/site/cincodias.elpais.com/portada', defaultTier: 'muy_probable' },
  { name: 'Expansión', url: 'https://e00-expansion.uecdn.es/rss/portada.xml', defaultTier: 'muy_probable' },
  { name: 'BBC Business', url: 'https://feeds.bbci.co.uk/news/business/rss.xml', defaultTier: 'muy_probable' },
  { name: 'BBC World', url: 'https://feeds.bbci.co.uk/news/world/rss.xml', defaultTier: 'poco_probable' },
  { name: 'Cointelegraph', url: 'https://cointelegraph.com/rss', defaultTier: 'ruido_retail' },
]

const NEWS_KEYWORDS = {
  us10y: ['bono', 'bonos', 'tesoro', 'treasury', 'fed', 'fomc', 'tipos de interés', 'interest rate', 'yield', 'bce', 'ecb', 'inflación', 'inflation', 'powell', 'warsh'],
  brent: ['petróleo', 'brent', 'crudo', 'oil', 'opec', 'opep', 'wti', 'iran', 'irán'],
  ttf: ['gas', 'gnl', 'lng', 'energía', 'energy', 'electricidad', 'rusia', 'russia'],
  xau: ['oro', 'gold', 'plata', 'silver', 'metales'],
  ndx: ['nasdaq', 'nvidia', 'apple', 'microsoft', 'tech', 'tecnológic', 'ia', 'ai', 'semiconduct', 'chip', 'ionq'],
  sp500: ['s&p', 'wall street', 'bolsa', 'stocks', 'dow jones', 'mercados'],
  ibex: ['ibex', 'españa', 'santander', 'bbva', 'repsol', 'indra', 'iberdrola', 'telefónica', 'grifols'],
  eurusd: ['euro', 'dólar', 'dollar', 'divisa', 'fx', 'yen', 'usd'],
  btc: ['bitcoin', 'btc', 'cripto', 'crypto', 'ethereum', 'eth', 'solana', 'sol', 'xrp', 'bnb', 'etf'],
}

async function fetchRssNews() {
  const results = await Promise.all(
    RSS_FEEDS.map(async (f) => {
      try {
        const xml = await fetchText(f.url, { timeoutMs: 10000, retries: 1 })
        const blocks = [...xml.matchAll(/<(item|entry)[\s>]([\s\S]*?)<\/\1>/gi)].map((m) => m[2])
        return blocks.slice(0, 12).map((b) => {
          const title = stripHtml(pickTag(b, ['title']))
          let link = stripHtml(pickTag(b, ['link']))
          if (!link) {
            const m = b.match(/<link[^>]*href="([^"]+)"/i)
            link = m ? m[1] : ''
          }
          const dateRaw = stripHtml(pickTag(b, ['pubDate', 'published', 'updated', 'dc:date']))
          const pub = new Date(dateRaw)
          const rawDesc = stripHtml(pickTag(b, ['description', 'summary', 'content:encoded']))
          const detail = rawDesc.replace(/The post .* appeared first on .*$/i, '').slice(0, 240).trim()
          return { feed: f.name, defaultTier: f.defaultTier, title, link, pubMs: isNaN(pub) ? 0 : pub.getTime(), detail }
        }).filter((i) => i.title && i.link)
      } catch (e) {
        console.warn(`⚠ RSS ${f.name}: ${e.message}`)
        return []
      }
    }),
  )

  const flat = results.flat().sort((a, b) => b.pubMs - a.pubMs)
  const seen = new Set()
  const picked = []

  for (const item of flat) {
    const key = item.title.toLowerCase().slice(0, 48)
    if (seen.has(key)) continue
    seen.add(key)

    const hay = `${item.title} ${item.detail}`.toLowerCase()
    const matchedAssets = []
    for (const [assetId, words] of Object.entries(NEWS_KEYWORDS)) {
      if (words.some((w) => hay.includes(w))) matchedAssets.push(assetId)
    }

    // Prioritize market-relevant headlines
    if (matchedAssets.length === 0 && picked.length >= 6) continue

    let tier = item.defaultTier
    if (matchedAssets.some((a) => ['us10y', 'brent', 'ttf', 'ibex', 'sp500', 'eurusd'].includes(a))) {
      tier = 'muy_probable'
    } else if (item.feed === 'Cointelegraph' && /predict|price|surge|dump|analyst|bull|bear/i.test(item.title)) {
      tier = 'ruido_retail'
    } else if (matchedAssets.length === 0) {
      tier = 'poco_probable'
    }

    picked.push({
      id: `rss-${picked.length + 1}`,
      tier,
      tierLabel:
        tier === 'muy_probable'
          ? 'Señal relevante'
          : tier === 'poco_probable'
            ? 'Contexto secundario'
            : 'Ruido / Opinión',
      title: item.title,
      detail: `${item.detail || 'Titular directo de prensa financiera.'} (${item.feed})`,
      url: item.link,
      source: item.feed,
      impactAssets: matchedAssets.length ? matchedAssets.slice(0, 4) : ['sp500'],
    })

    if (picked.length >= 7) break
  }

  return picked
}

const YAHOO_MAP = {
  us10y: '^TNX',
  brent: 'BZ=F',
  wti: 'CL=F',
  ttf: 'TTF=F',
  xau: 'GC=F',
  xag: 'SI=F',
  ndx: '^NDX',
  sp500: '^GSPC',
  dow: '^DJI',
  ionq: 'IONQ',
  ibex: '^IBEX',
  stoxx50: '^STOXX50E',
  dax: '^GDAXI',
  cac: '^FCHI',
  ftse100: '^FTSE',
  ftsemib: 'FTSEMIB.MI',
  eurusd: 'EURUSD=X',
  dxy: 'DX-Y.NYB',
  usdjpy: 'JPY=X',
}

const IBEX_MAP = [
  { id: 'IDR.MC', name: 'Indra', sector: 'Defensa' },
  { id: 'GRF.MC', name: 'Grifols', sector: 'Farma' },
  { id: 'REP.MC', name: 'Repsol', sector: 'Energía' },
  { id: 'SAN.MC', name: 'Santander', sector: 'Banca' },
  { id: 'BBVA.MC', name: 'BBVA', sector: 'Banca' },
  { id: 'IBE.MC', name: 'Iberdrola', sector: 'Utilities' },
  { id: 'TEF.MC', name: 'Telefónica', sector: 'Telecos' },
]

function esNum(n, decimals = 2) {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n)
}

function esSignedPct(n) {
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  return `${sign}${esNum(Math.abs(n), 2)}%`
}

function madridClock(now) {
  const dtf = new Intl.DateTimeFormat('es-ES', {
    timeZone: 'Europe/Madrid',
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
  const parts = Object.fromEntries(dtf.formatToParts(now).map((p) => [p.type, p.value]))
  const monthShort = new Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', month: 'short' })
    .format(now)
    .replace('.', '')
  const isoDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(now)
  const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1)
  return {
    isoDate,
    dateShort: `${parts.day} ${monthShort}`,
    dateFull: `${cap(parts.weekday)} ${parts.day} de ${parts.month} de ${parts.year}`,
    cutoff: `${parts.hour}:${parts.minute} CET`,
    hour: Number(parts.hour),
  }
}

async function main() {
  const now = new Date()
  const clock = madridClock(now)
  const cachePath = P('data', 'last_good.json')
  const cache = await fs.readFile(cachePath, 'utf8').then(JSON.parse).catch(() => ({ assets: {}, ibexMovers: [] }))
  const warnings = []

  const yahooEntries = Object.entries(YAHOO_MAP)
  const [cgRes, fxFallbackRes, newsItems, ...yResults] = await Promise.all([
    fetchCoinGecko().catch((e) => { warnings.push(`CoinGecko: ${e.message}`); return null }),
    fetchFxFrankfurter().catch((e) => { warnings.push(`Frankfurter: ${e.message}`); return null }),
    fetchRssNews(),
    ...yahooEntries.map(([id, sym]) =>
      fetchYahoo(sym).catch((e) => {
        warnings.push(`Yahoo ${id} (${sym}): ${e.message}`)
        return null
      }),
    ),
  ])

  const ibexRaw = await Promise.all(
    IBEX_MAP.map((m) =>
      fetchYahoo(m.id)
        .then((d) => ({ name: m.name, sector: m.sector, change24h: d.change24h, delta: esSignedPct(d.change24h), up: d.change24h >= 0 }))
        .catch(() => null),
    ),
  )

  const assets = {}
  const nextCacheAssets = { ...(cache.assets || {}) }
  let liveCount = 0

  yahooEntries.forEach(([id], idx) => {
    const fresh = yResults[idx]
    if (fresh) {
      assets[id] = { ...fresh, stale: false }
      nextCacheAssets[id] = assets[id]
      liveCount++
    } else if (id === 'eurusd' && fxFallbackRes) {
      assets[id] = { ...fxFallbackRes, stale: false }
      nextCacheAssets[id] = assets[id]
      liveCount++
    } else if (cache.assets?.[id]) {
      assets[id] = { ...cache.assets[id], stale: true }
    }
  })

  const cgMap = {
    btc: 'bitcoin',
    eth: 'ethereum',
    sol: 'solana',
    bnb: 'binancecoin',
    xrp: 'ripple',
  }
  for (const [id, cgId] of Object.entries(cgMap)) {
    const fresh = cgRes?.[cgId]
    if (fresh) {
      assets[id] = { ...fresh, stale: false }
      nextCacheAssets[id] = assets[id]
      liveCount++
    } else if (cache.assets?.[id]) {
      assets[id] = { ...cache.assets[id], stale: true }
    }
  }

  if (assets.btc?.price && assets.eth?.price) {
    const ratio = assets.btc.price / assets.eth.price
    const len = Math.min(assets.btc.sparkline?.length || 0, assets.eth.sparkline?.length || 0)
    const sparkline = len >= 2
      ? Array.from({ length: len }, (_, i) => round(assets.btc.sparkline[i] / assets.eth.sparkline[i], 4))
      : [round(ratio, 4), round(ratio, 4)]
    const prevR = sparkline.at(-2) ?? ratio
    assets.btceth = {
      price: round(ratio, 4),
      change24h: round(pct(ratio, prevR), 2),
      change30d: 0,
      levelPosition: 68,
      sparkline,
      source: 'CoinGecko (BTC/ETH)',
      asOf: now.toISOString(),
      stale: Boolean(assets.btc.stale || assets.eth.stale),
    }
    nextCacheAssets.btceth = assets.btceth
  }

  // Fallback for EU TTF if Yahoo ticker TTF=F is unavailable in region
  if (!assets.ttf) {
    const ng = await fetchYahoo('NG=F').catch(() => null)
    if (ng) {
      // Mark clearly as Henry Hub proxy reference only if TTF unavailable
      assets.ttf = { ...ng, source: 'Yahoo Finance (NG=F proxy)', stale: true }
      nextCacheAssets.ttf = assets.ttf
      warnings.push('TTF=F no disponible; usando referencia NG=F marcada en caché')
    }
  }

  const ibexMovers = ibexRaw.filter(Boolean).length >= 3
    ? ibexRaw.filter(Boolean).sort((a, b) => b.change24h - a.change24h)
    : cache.ibexMovers || []

  const sessionTag =
    clock.hour < 9
      ? 'Preapertura Europa'
      : clock.hour < 15
        ? 'Sesión UE · Preapertura EE. UU.'
        : clock.hour < 22
          ? 'Sesión EE. UU. abierta'
          : 'Cierre diario · After-hours'

  const snapshot = {
    generatedAt: now.toISOString(),
    isoDate: clock.isoDate,
    dateShort: clock.dateShort,
    dateFull: clock.dateFull,
    cutoff: clock.cutoff,
    sessionTag,
    liveCount,
    totalTracked: Object.keys(YAHOO_MAP).length + Object.keys(cgMap).length + 1,
    warnings,
    assets,
    ibexMovers,
    newsItems,
  }

  await fs.mkdir(P('data'), { recursive: true })
  await fs.writeFile(cachePath, JSON.stringify({ assets: nextCacheAssets, ibexMovers }, null, 2))
  await fs.mkdir(P('src', 'data'), { recursive: true })
  await fs.writeFile(P('src', 'data', 'liveSnapshot.json'), JSON.stringify(snapshot, null, 2))

  console.log(`✔ liveSnapshot.json generado · ${clock.dateShort} ${clock.cutoff} · ${liveCount}/${snapshot.totalTracked} activos en vivo · ${newsItems.length} noticias · ${warnings.length} avisos`)
  if (warnings.length) {
    for (const w of warnings.slice(0, 8)) console.warn(`  ⚠ ${w}`)
  }
}

main().catch((e) => {
  console.error('✖ fetch-market falló:', e)
  process.exit(1)
})
