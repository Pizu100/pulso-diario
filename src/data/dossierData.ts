import liveSnapshotRaw from './liveSnapshot.json'

export type LevelRegime = 'muy_bajo' | 'bajo' | 'medio' | 'medio_alto' | 'alto' | 'extremo'
export type MovementRegime =
  | 'desplome'
  | 'caida_fuerte'
  | 'presion_bajista'
  | 'en_rango'
  | 'estable'
  | 'repunte'
  | 'ruptura_alza'

export type TelemetryStatus = 'live' | 'stale' | 'unavailable'
export type Sentiment = 'positivo' | 'negativo' | 'mixto' | 'alerta'
export type AssetCategoryId =
  | 'bonos'
  | 'energia'
  | 'usa'
  | 'europa'
  | 'fx'
  | 'cripto'

export interface CausalImpactRow {
  label: string
  sentiment: Sentiment
  text: string
}

export interface AssetCausalProfile {
  levelLabel: string
  levelSummary: string
  movementLabel: string
  movementSummary: string
  impacts: {
    gobiernos: CausalImpactRow
    sectoresFavor: CausalImpactRow
    sectoresPresion: CausalImpactRow
    bolsillo: CausalImpactRow
  }
  generalRule: string
  todayNuance: string
  isTrapOrDivergence?: boolean
  relatedAssetIds: string[]
}

export type AnomalyType = 'caida' | 'subida' | 'ruptura' | 'divergencia'

export interface AssetItem {
  id: string
  ticker: string
  name: string
  category: AssetCategoryId
  price: string
  unit?: string
  secondaryPrice?: string
  delta?: string
  delta30d?: string
  deltaDirection: 'up' | 'down' | 'flat'
  telemetryStatus: TelemetryStatus
  telemetryNote?: string
  levelRegime?: LevelRegime
  /** 0 (very low) to 100 (extreme high) relative position */
  levelPosition?: number
  levelContext?: string
  movementRegime: MovementRegime
  movementTag: string
  isAnomaly?: boolean
  anomalyType?: AnomalyType
  anomalyLabel?: string
  anomalyReason?: string
  isPrototypeExtra?: boolean
  sparkline?: number[]
  teaser: string
  causal: AssetCausalProfile
}

export interface AnomalyStory {
  id: string
  number: string
  tag: string
  title: string
  summary: string
  visualType: 'rates-vs-stocks' | 'eur-oversold' | 'gas-divergence'
  question: string
  answer: string
  relatedAssetIds: string[]
}

export interface NewsItem {
  id: string
  tier: 'muy_probable' | 'poco_probable' | 'ruido_retail'
  tierLabel: string
  title: string
  detail: string
  impactAssets: string[]
}

export interface SectorImpactCard {
  id: string
  title: string
  subtitle: string
  verdict: 'a_favor' | 'presion' | 'mixto'
  verdictLabel: string
  tailwinds: string[]
  headwinds: string[]
  summary: string
  relatedAssetIds: string[]
}

export type HorizonKey = 'hoy' | 'semanal' | '1y' | '2y' | '5y' | '10y'

export interface HorizonScenario {
  id: string
  horizon: HorizonKey
  horizonLabel: string
  isLongTermModel?: boolean
  focusTitle: string
  focusAssetIds: string[]
  bias: 'bajista' | 'alcista' | 'volatilidad' | 'rango' | 'rotacion'
  biasLabel: string
  vector: string
  catalystShort: string
  catalyst: string
  invalidationBullets: string[]
  invalidationText: string
  gauge?: {
    minLabel: string
    maxLabel: string
    currentLabel: string
    currentPct: number
    triggerLabel: string
    triggerPct: number
    /** side of the bar that represents invalidation zone */
    dangerSide: 'left' | 'right'
    statusNote: string
  }
}

export interface CountdownEvent {
  id: string
  when: string
  title: string
  tone: 'urgent' | 'key' | 'structural'
}

export interface HistoricalDossierMock {
  date: string
  headline: string
  tone: string
  us10y: string
  active?: boolean
}

export const DOSSIER_META = {
  brand: 'Pulso',
  dateShort: '29 dic',
  dateFull: 'Martes 29 de diciembre de 2026',
  cutoff: '14:34 CET',
  sessionTag: 'Preapertura EE. UU.',
  statusLabel: 'Tensión en tipos',
  headline: 'El bono EE. UU. a 10 años rompe el 5,10% y golpea a oro, plata y Bitcoin',
  subheadline:
    'Mientras los activos sensibles a la liquidez ceden de inmediato ante el salto del [[US 10Y]], Europa aguanta cerca de máximos anuales y el gas cae pese al veto ruso inminente.',
  causalChain: [
    { label: 'US 10Y 5,10% ↑', assetId: 'us10y', tone: 'alert' as const },
    { label: 'Oro −0,81%', assetId: 'xau', tone: 'down' as const },
    { label: 'Plata −1,67%', assetId: 'xag', tone: 'down' as const },
    { label: 'BTC ~48,2k', assetId: 'btc', tone: 'down' as const },
    { label: 'Nasdaq −0,34%', assetId: 'ndx', tone: 'down' as const },
  ],
  countdowns: [
    { id: 'c1', when: 'Hoy noche', title: 'Subastas Tesoro + API', tone: 'key' },
    { id: 'c2', when: 'Mañana 20:00', title: 'Actas FOMC', tone: 'urgent' },
    { id: 'c3', when: '1 ene · 48 h', title: 'Veto UE GNL ruso', tone: 'structural' },
  ] as CountdownEvent[],
}

export const HISTORICAL_MOCKS: HistoricalDossierMock[] = [
  {
    date: 'Mar 29 dic · 14:34 CET',
    headline: 'US 10Y rompe el 5,10% en la víspera de las Actas FOMC',
    tone: 'Tensión en tipos',
    us10y: '5,10%',
    active: true,
  },
  {
    date: 'Lun 28 dic · 14:30 CET',
    headline: 'Londres cerrado; Brent se comprime en torno a 90 USD',
    tone: 'Consolidación',
    us10y: '5,04%',
  },
  {
    date: 'Vie 25 dic · Resumen',
    headline: 'Sesión festiva con liquidez reducida en EE. UU. y Europa',
    tone: 'Calma relativa',
    us10y: '5,01%',
  },
  {
    date: 'Jue 24 dic · Cierre corto',
    headline: 'IBEX 35 sostiene máximos anuales cerca de 19.550',
    tone: 'Riesgo moderado',
    us10y: '4,98%',
  },
]

export const ANOMALY_STORIES: AnomalyStory[] = [
  {
    id: 'story-rates',
    number: '01',
    tag: 'Divergencia global',
    title: 'Tipos rompen al alza, metales y BTC ceden… pero Europa ni se inmuta',
    summary:
      'El [[US 10Y]] supera el máximo de 20 sesiones (5,097%) y tumba al oro (−0,81%), la plata (−1,67%) y Bitcoin (~48.200 USD). En cambio, S&P (−0,14%), IBEX (+0,14%) y Euro Stoxx (+0,13%) resisten.',
    visualType: 'rates-vs-stocks',
    question:
      '¿Por qué el Oro (−0,81%) y Bitcoin (~48.200 USD) caen al instante ante el 5,10%, mientras el S&P 500 solo cede un −0,14%?',
    answer:
      'Los metales preciosos y cripto funcionan como termómetros puros de liquidez y no pagan flujo de caja: un bono seguro al 5,10% les compite directamente. En bolsa pesan hoy el [[window dressing]] de cierre de año y la rotación hacia energía y defensa. Si las subastas del Tesoro confirman falta de demanda y consolidan el 5,10%, la renta variable suele acabar ajustando después.',
    relatedAssetIds: ['us10y', 'xau', 'btc', 'sp500', 'ibex'],
  },
  {
    id: 'story-eurusd',
    number: '02',
    tag: 'Extremo técnico',
    title: 'EUR/USD en su mayor sobreventa semanal desde 2015 pre-Actas',
    summary:
      'Anclado en 1,0665 (mínimos de 21 meses) con casi todo el mercado apostando en contra del euro. Cualquier matiz de cautela mañana en las [[Actas del FOMC]] puede detonar un giro violento.',
    visualType: 'eur-oversold',
    question:
      '¿Qué trampa de liquidez se está formando en el EUR/USD (1,0665) de cara a las Actas del FOMC de mañana?',
    answer:
      'El consenso da por hechas unas Actas puramente [[hawkish]] y ha saturado las ventas en el euro ([[sobreventa]] récord desde 2015). Sin embargo, el presidente Warsh ya admitió el 9 de diciembre que las [[condiciones financieras]] se han endurecido y evitó comprometer una subida en enero. Cualquier frase sobre «pausar» o evaluar ese endurecimiento podría disparar un [[short squeeze]] sobre 1,0720.',
    relatedAssetIds: ['eurusd', 'us10y', 'dxy'],
  },
  {
    id: 'story-ttf',
    number: '03',
    tag: 'Mayor anomalía física',
    title: 'El gas europeo cae −3,01% a 48 h del veto al GNL ruso y con reservas al 54,8%',
    summary:
      'El Gas TTF baja a 64,28 EUR/MWh (−24,39% mensual) por clima templado de última semana de diciembre, ignorando un déficit de 18,2 puntos en almacenes (54,8% vs. 73% media de 5 años).',
    visualType: 'gas-divergence',
    question:
      '¿Por qué el Gas TTF se desploma hoy pese a que el 1 de enero entra en vigor el veto europeo al GNL ruso?',
    answer:
      'Los algoritmos de materias primas priorizan el cortísimo plazo: temperaturas suaves esta semana y llegadas puntuales de [[GNL]] estadounidense. El choque real —fin de contratos rusos a largo plazo y menor colchón de reservas— suele aflorar en enero en cuanto gire la meteorología hacia frío invernal.',
    relatedAssetIds: ['ttf', 'brent', 'ibex'],
  },
]

export const NEWS_ITEMS: NewsItem[] = [
  {
    id: 'news-1',
    tier: 'muy_probable',
    tierLabel: 'Escenario muy probable',
    title: 'Ruptura del US 10Y al 5,10% antes de las Actas del FOMC (mañana 20:00 CET)',
    detail:
      'Subastas débiles previas, nuevas colocaciones del Tesoro esta noche y la expectativa de un tono restrictivo (votación 12–0 y mediana [[dot plot]] en 4,625% para 2027) elevan el [[tipo libre de riesgo]] y presionan a oro, plata, Bitcoin y futuros del Nasdaq.',
    impactAssets: ['us10y', 'xau', 'xag', 'btc', 'ndx'],
  },
  {
    id: 'news-2',
    tier: 'muy_probable',
    tierLabel: 'Escenario muy probable',
    title: 'Ampliación del veto de la UE al GNL ruso el 1 de enero de 2027',
    detail:
      'En menos de 72 horas se prohíben los cargamentos de [[GNL]] ruso bajo contratos a largo plazo, justo con reservas subterráneas comunitarias en el 54,8% (18,2 puntos por debajo de la media de 5 años del 73%).',
    impactAssets: ['ttf', 'brent'],
  },
  {
    id: 'news-3',
    tier: 'muy_probable',
    tierLabel: 'Escenario muy probable',
    title: 'Agenda EE. UU. de hoy: Vivienda, Subastas del Tesoro e Inventarios API',
    detail:
      'Los precios inmobiliarios antes de la apertura, las subastas de deuda pública y el reporte semanal API de crudo actuarán como detonantes de liquidez antes del evento central de mañana.',
    impactAssets: ['us10y', 'brent', 'wti', 'sp500'],
  },
  {
    id: 'news-4',
    tier: 'poco_probable',
    tierLabel: 'Escenario poco probable',
    title: 'Rebote sostenible del EUR/USD por encima de 1,0720 antes del miércoles',
    detail:
      'Pese a la [[sobreventa]] semanal extrema desde 2015, el diferencial de tipos y el [[US 10Y]] en 5,10% limitan de momento los rebotes técnicos a la zona de 1,0700.',
    impactAssets: ['eurusd', 'us10y'],
  },
  {
    id: 'news-5',
    tier: 'ruido_retail',
    tierLabel: 'Ruido retail',
    title: 'Complacencia en el Gas TTF (−3,01% a 64,28 EUR/MWh) por clima suave puntual',
    detail:
      'El precio spot solo descuenta temperaturas templadas de finales de diciembre e ignora la convergencia estructural del 1 de enero (veto [[GNL]] ruso + déficit de reservas).',
    impactAssets: ['ttf'],
  },
]

export const ASSET_CATEGORIES: { id: AssetCategoryId; label: string; shortLabel: string }[] = [
  { id: 'bonos', label: 'Bonos y Crédito', shortLabel: 'Bonos' },
  { id: 'energia', label: 'Energía y Metales', shortLabel: 'Energía' },
  { id: 'usa', label: 'Índices EE. UU. (Preapertura)', shortLabel: 'EE. UU.' },
  { id: 'europa', label: 'Europa y España (En curso)', shortLabel: 'Europa' },
  { id: 'fx', label: 'Divisas FX', shortLabel: 'FX' },
  { id: 'cripto', label: 'Cripto y Microestructura', shortLabel: 'Cripto' },
]

export const ASSETS: AssetItem[] = [
  // --- BONOS Y CRÉDITO ---
  {
    id: 'us10y',
    ticker: 'US 10Y',
    name: 'Bono del Tesoro EE. UU. 10 años',
    category: 'bonos',
    price: '5,10%',
    secondaryPrice: 'Máx. 20 sesiones: 5,097%',
    delta: '+ruptura',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 88,
    levelContext: 'Rango tensionado · Supera máx. 20 sesiones',
    movementRegime: 'ruptura_alza',
    movementTag: 'Ruptura técnica ↑',
    isAnomaly: true,
    anomalyType: 'ruptura',
    anomalyLabel: 'Ruptura técnica ↑',
    anomalyReason:
      'Supera el máximo de 20 sesiones (5,097%) en víspera de Actas FOMC: encarece el dinero global y desencadena las ventas en oro, plata y Bitcoin.',
    sparkline: [4.86, 4.91, 4.94, 4.93, 4.98, 5.01, 5.04, 5.07, 5.097, 5.1],
    teaser: 'Encarece financiación y golpea oro, plata, BTC y tecnológicas.',
    causal: {
      levelLabel: 'Alto · Zona de tensión',
      levelSummary:
        'Un 5,10% sin riesgo de impago es un nivel exigente: obliga a que acciones, oro y proyectos empresariales rindan mucho más para justificar su riesgo.',
      movementLabel: 'Ruptura al alza',
      movementSummary:
        'En renta fija soberana, romper el máximo de 20 sesiones (5,097%) justo antes de subastas y Actas FOMC es una señal macro de primer orden, no ruido diario.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'negativo',
          text: 'Financiar el déficit sale más caro y estrecha el margen fiscal. Actúa como un freno automático de la economía (endurece las [[condiciones financieras]]).',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Banca comercial (mejores márgenes en crédito nuevo) y [[carry corto]] (letras y renta fija a corto plazo con cupón atractivo).',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Tecnológicas de crecimiento (beneficios futuros valen menos hoy), [[utilities]] endeudadas (como Iberdrola), inmobiliario y activos sin flujo de caja (oro, plata, Bitcoin).',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'alerta',
          text: 'Presión al alza en hipotecas a tipo fijo, financiación de coches y coste de préstamos corporativos; a cambio, el ahorro conservador cobra más interés.',
        },
      },
      generalRule:
        'Cuando el rendimiento del bono sube rápido, los precios de activos de «larga duración» (tech, oro, bonos largos) caen porque la competencia del dinero seguro se endurece.',
      todayNuance:
        'El salto llega por subastas débiles y nerviosismo previo a las [[Actas del FOMC]] (mañana 20:00 CET). Ojo: si las Actas muestran cautela de Warsh, podría haber una vuelta rápida bajo el 5,00% que alivie de golpe a EUR/USD y oro.',
      relatedAssetIds: ['xau', 'xag', 'btc', 'ndx', 'eurusd'],
    },
  },
  {
    id: 'hy-oas',
    ticker: 'HY OAS',
    name: 'Crédito High Yield (EE. UU.)',
    category: 'bonos',
    price: '345 pb',
    secondaryPrice: 'Última ref. verificada',
    deltaDirection: 'flat',
    telemetryStatus: 'stale',
    telemetryNote: 'Ref. anterior · Sin dato intradía live',
    levelRegime: 'medio',
    levelPosition: 44,
    levelContext: 'Calma relativa · Alerta > 400 pb',
    movementRegime: 'estable',
    movementTag: 'Sin dato en vivo',
    teaser: 'Mide si hay miedo a impagos en empresas arriesgadas.',
    causal: {
      levelLabel: 'Medio · Riesgo contenido',
      levelSummary:
        'A 345 [[pb]] (3,45% extra sobre deuda pública), el mercado de crédito todavía no descuenta una oleada grave de impagos empresariales.',
      movementLabel: 'Referencia estática',
      movementSummary:
        'El dossier indica explícitamente datos insuficientes en red para ver su cotización intradía actual; se usa 345 pb como última referencia válida.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'positivo',
          text: 'Mientras se mantenga bajo 400 pb, los bancos centrales no sienten presión de emergencia para rescatar el mercado de crédito.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Empresas de balance sólido y renta fija corta frente a compañías muy apalancadas.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'mixto',
          text: 'Si el [[US 10Y]] se enquista sobre 5,10%, las firmas pequeñas con deuda por refinanciar serían las primeras en sufrir.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Sin pánico crediticio el empleo aguanta; un salto sobre 400 pb suele anticipar despidos o crédito más escaso para pymes.',
        },
      },
      generalRule:
        'Un diferencial bajo refleja confianza económica; una subida brusca suele ser el aviso más fiable de estrés antes de que caiga la bolsa.',
      todayNuance:
        'La divergencia a vigilar es si el crédito High Yield sigue tranquilo mientras el bono a 10 años rompe máximos y en enero llegan ~220.000 M USD en nuevas emisiones [[IG OAS]].',
      relatedAssetIds: ['us10y', 'ig-oas', 'sp500'],
    },
  },
  {
    id: 'ig-oas',
    ticker: 'IG OAS',
    name: 'Crédito Investment Grade',
    category: 'bonos',
    price: '86 pb',
    secondaryPrice: 'Última ref. verificada',
    deltaDirection: 'flat',
    telemetryStatus: 'stale',
    telemetryNote: 'Ref. anterior · Sin dato intradía live',
    levelRegime: 'bajo',
    levelPosition: 28,
    levelContext: 'Prima estrecha · Alta complacencia',
    movementRegime: 'estable',
    movementTag: 'Sin dato en vivo',
    teaser: 'Colchón muy estrecho antes de ~220.000 M USD en emisiones en enero.',
    causal: {
      levelLabel: 'Bajo · Prima muy ajustada',
      levelSummary:
        'Cobrar solo 86 [[pb]] extra por prestar a grandes empresas en lugar de al Estado significa que los inversores apenas piden margen de seguridad.',
      movementLabel: 'Referencia estática',
      movementSummary:
        'No hay dato intradía verificable en este corte; la lectura se apoya en la última referencia de 86 pb.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'positivo',
          text: 'Indica mercados abiertos y líquidos para la financiación de grandes compañías.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Grandes multinacionales con caja neta que se financian casi al mismo coste que el Tesoro.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'alerta',
          text: 'Bonos corporativos largos: en enero se esperan ~220.000 M USD de nueva oferta, lo que puede presionar su precio a la baja.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'En fondos de renta fija conservadora conviene saber que los diferenciales estrechos dejan poco margen si la economía se enfría.',
        },
      },
      generalRule:
        'Cuando el [[IG OAS]] está muy bajo, el potencial de ganancia extra es limitado y la sensibilidad a malas noticias aumenta.',
      todayNuance:
        'La clave para Q1 2027 será si el mercado absorbe las emisiones corporativas de enero sin ampliar la [[prima de plazo]].',
      relatedAssetIds: ['us10y', 'hy-oas'],
    },
  },

  // --- ENERGÍA Y METALES ---
  {
    id: 'brent',
    ticker: 'BRENT',
    name: 'Crudo Brent (Europa / Global)',
    category: 'energia',
    price: '90,67 USD',
    secondaryPrice: 'Spot: 90,03–90,41 USD/bbl',
    delta: '+0,07%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 78,
    levelContext: 'Rango 89–92 USD · Presión inflacionaria',
    movementRegime: 'en_rango',
    movementTag: 'Compresión en rango',
    sparkline: [89.4, 90.1, 89.8, 90.5, 91.1, 90.6, 90.2, 90.4, 90.5, 90.67],
    teaser: 'Precio alto que dificulta bajar inflación y apoya a petroleras.',
    causal: {
      levelLabel: 'Alto · Zona inflacionaria',
      levelSummary:
        'Un Brent instalado alrededor de 90 USD/bbl actúa como un impuesto invisible sobre el transporte y la energía global, especialmente en Europa.',
      movementLabel: 'Estable / En rango',
      movementSummary:
        'Un +0,07% hoy es ruido normal: el mercado está comprimido entre 89 y 92 USD esperando los inventarios semanales API esta noche.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'negativo',
          text: 'Dificulta bajar la inflación general y reduce el margen de la Fed y el BCE para recortar tipos sin reavivar precios.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Energéticas y petroleras (como Repsol, +0,60% hoy), que generan más caja por cada barril extraído y refinado.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Aerolíneas, logística, industria química y consumo discrecional (menor renta disponible tras pagar energía).',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'negativo',
          text: 'Gasolina, diésel y transporte de mercancías más caros. Además, para Europa el efecto se agrava con el euro débil (1,0665).',
        },
      },
      generalRule:
        'Brent alto = más presión de inflación y márgenes fuertes para energéticas. Brent cayendo con fuerza = alivio inflacionario SI cae por oferta o paz; señal de alarma SI cae por miedo a recesión.',
      todayNuance:
        'Hoy no hay dirección clara: el detonante inmediato son los inventarios API esta noche y cualquier noticia diplomática entre EE. UU. e Irán. Vigilar ruptura diaria bajo 88,50 USD.',
      relatedAssetIds: ['wti', 'ttf', 'eurusd', 'ibex'],
    },
  },
  {
    id: 'wti',
    ticker: 'WTI',
    name: 'Crudo WTI (EE. UU.)',
    category: 'energia',
    price: '82,11 USD',
    secondaryPrice: 'Spot: 79,93 USD/bbl',
    delta: 'En espera API',
    deltaDirection: 'flat',
    telemetryStatus: 'live',
    levelRegime: 'medio_alto',
    levelPosition: 66,
    levelContext: 'Diferencial ~8–10 USD bajo Brent',
    movementRegime: 'en_rango',
    movementTag: 'Lateral',
    sparkline: [81.2, 81.8, 82.0, 82.5, 82.3, 81.9, 82.0, 82.11],
    teaser: 'Más barato que el Brent; da ventaja de costes a EE. UU.',
    causal: {
      levelLabel: 'Medio-Alto',
      levelSummary:
        'Con futuros en 82,11 USD (unos 8,5 USD por debajo del Brent), el crudo estadounidense sigue elevado pero con menor tensión que la referencia europea.',
      movementLabel: 'Estable / Lateral',
      movementSummary:
        'Sin sobresaltos a la espera del informe semanal de inventarios API esta noche.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sostiene la producción doméstica estadounidense, pero evita que la inflación energética caiga con más rapidez.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Productoras y refinerías de EE. UU. que aprovechan el diferencial amplio respecto al Brent.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Transporte por carretera y consumo sensible al precio del galón.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Combustible algo más moderado en EE. UU. que en Europa, aunque en niveles todavía altos para las familias.',
        },
      },
      generalRule:
        'Un diferencial amplio entre Brent y WTI suele reflejar tensiones logísticas o geopolíticas fuera de EE. UU.',
      todayNuance:
        'Los datos de inventarios API de esta noche marcarán si la oferta norteamericana sigue drenando o acumulando reservas.',
      relatedAssetIds: ['brent', 'us10y'],
    },
  },
  {
    id: 'ttf',
    ticker: 'TTF',
    name: 'Gas Natural Europeo (TTF)',
    category: 'energia',
    price: '64,28\u00A0€',
    unit: '/MWh',
    secondaryPrice: 'Rango: 64,28–64,90 · Mín. 4m: 63,9\u00A0€',
    delta: '−3,01%',
    delta30d: '−24,39% (30d)',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'medio_alto',
    levelPosition: 62,
    levelContext: 'Mín. 4 meses · Pero déficit estructural',
    movementRegime: 'caida_fuerte',
    movementTag: 'Caída brusca · Trampa',
    isAnomaly: true,
    anomalyType: 'divergencia',
    anomalyLabel: 'Divergencia física',
    anomalyReason:
      'Cae −3,01% (−24,4% mensual) por clima suave puntual justo a 48 h del veto UE al GNL ruso y con almacenes 18,2 pp bajo su media histórica.',
    sparkline: [85, 81, 77, 74, 71, 69, 67.5, 66.2, 65.8, 64.28],
    teaser: 'Cae por clima templado a 48 h del veto ruso y reservas al 54,8%.',
    causal: {
      levelLabel: 'Medio-Alto estructural',
      levelSummary:
        'Aunque toca mínimos de 4 meses (cerca de 63,9 EUR/MWh), sigue siendo un coste energético exigente para la industria europea frente a estándares históricos.',
      movementLabel: 'Caída brusca (−3,01%)',
      movementSummary:
        'Bajar más de un 3% en un día y un −24,39% en 30 días refleja ventas agresivas de corto plazo que chocan frontalmente con los fundamentales físicos.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'alerta',
          text: 'Alivia la inflación de corto plazo, pero deja a la UE expuesta en pleno invierno ante el veto al [[GNL]] ruso y un déficit de 18,2 puntos en reservas.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'A corto plazo da respiro a la industria electrointensiva, químicas y fabricantes europeos.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'alerta',
          text: 'Riesgo de fuerte rebote en Q1–H1 2027 si llega frío intenso: golpearía márgenes industriales y volvería a encarecer la luz.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Buenas noticias aparentes en la factura energética de diciembre, pero con riesgo real de repunte en calefacción y electricidad en enero–marzo.',
        },
      },
      generalRule:
        'Gas más barato = alivio directo para empresas europeas, familias y control de inflación.',
      todayNuance:
        'TRAMPA CLAVE DEL DÍA: el mercado solo mira el clima templado actual e ignora que en 48 h (1 ene) se prohíbe el [[GNL]] ruso de largo plazo con los almacenes al 54,8% (vs. 73% media de 5 años).',
      isTrapOrDivergence: true,
      relatedAssetIds: ['brent', 'eurusd', 'ibex'],
    },
  },
  {
    id: 'xau',
    ticker: 'XAU/USD',
    name: 'Oro',
    category: 'energia',
    price: '3.593,25',
    unit: 'USD/oz',
    secondaryPrice: 'Rango: 3.593,25–3.593,57',
    delta: '−0,81%',
    delta30d: '−2,71% (30d)',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 82,
    levelContext: 'Pierde soporte psicológico 3.600 USD',
    movementRegime: 'presion_bajista',
    movementTag: 'Pierde soporte',
    isAnomaly: true,
    anomalyType: 'caida',
    anomalyLabel: 'Pierde soporte 3.600',
    anomalyReason:
      'Liquidación intradía rápida al romper el bono US 10Y el 5,10%: un refugio sin intereses pierde atractivo cuando la deuda segura rinde más del 5%.',
    sparkline: [3695, 3678, 3660, 3648, 3635, 3628, 3622, 3615, 3602, 3593.25],
    teaser: 'Sin cupón: sufre cuando el bono seguro paga un 5,10%.',
    causal: {
      levelLabel: 'Alto · Zona elevada histórica',
      levelSummary:
        'Incluso tras caer a 3.593 USD/oz, el oro cotiza en niveles históricamente altos, aunque hoy pierde la referencia psicológica de los 3.600 USD.',
      movementLabel: 'Liquidación intradía (−0,81%)',
      movementSummary:
        'En oro, casi un −1% concentrado justo al romper el [[US 10Y]] el 5,10% confirma ventas sensibles a tipos reales, no un cambio de tendencia aleatorio.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Los bancos centrales siguen siendo compradores estructurales por diversificación, pero el repunte del dólar y los tipos frena al inversor financiero.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Dólar y bonos del Tesoro a corto plazo capturan parte del dinero que busca refugio con interés explícito.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Mineras de oro y metales preciosos (la plata amplifica la caída un −1,67%).',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Si ahorras en oro como protección, recuerda que a corto plazo sufre cuando los tipos seguros suben; a largo plazo sigue cubriendo riesgos fiscales.',
        },
      },
      generalRule:
        'El oro no paga dividendos ni intereses: cuando los tipos reales suben, sube el «coste de oportunidad» de tener oro y suele corregir.',
      todayNuance:
        'Nivel clave muy cercano: recuperar 3.615 USD/oz en cierre horario anularía la debilidad de hoy; unas Actas [[dovish]] mañana podrían provocar un rebote rápido.',
      relatedAssetIds: ['us10y', 'xag', 'btc', 'eurusd'],
    },
  },
  {
    id: 'xag',
    ticker: 'XAG/USD',
    name: 'Plata',
    category: 'energia',
    price: '41,72',
    unit: 'USD/oz',
    secondaryPrice: 'Rango: 41,72–41,73',
    delta: '−1,67%',
    delta30d: '−5,82% (30d)',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 74,
    levelContext: 'Beta alta del oro · −5,82% mensual',
    movementRegime: 'caida_fuerte',
    movementTag: 'Caída fuerte (−1,67%)',
    isAnomaly: true,
    anomalyType: 'caida',
    anomalyLabel: 'Caída fuerte ↓',
    anomalyReason:
      'Multiplica por más de 2x el castigo del oro (−1,67% vs −0,81%): señal típica de cierre forzado de posiciones apalancadas en metales.',
    sparkline: [44.3, 43.9, 43.5, 43.1, 42.9, 42.6, 42.4, 42.2, 42.0, 41.72],
    teaser: 'Multiplica por ~2x la sacudida del oro ante el 5,10%.',
    causal: {
      levelLabel: 'Alto · Con corrección mensual',
      levelSummary:
        'Cotiza en zona alta de su rango reciente, aunque acumula un desgaste del −5,82% en los últimos 30 días.',
      movementLabel: 'Desplome intradía relativo',
      movementSummary:
        'Cae más del doble que el oro (−1,67% vs. −0,81%): es la conducta clásica cuando se cierran posiciones apalancadas en metales.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sin impacto directo en política monetaria, pero refleja restricción de liquidez global.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Industria solar y electrónica a largo plazo agradecen costes de insumo algo más moderados si la caída persiste.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Mineras de plata y carteras de metales con alto apalancamiento.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Refleja que la plata es mucho más volátil que el oro: cae más rápido cuando suben los tipos y rebota más fuerte cuando ceden.',
        },
      },
      generalRule:
        'La plata combina el perfil refugio del oro con la sensibilidad cíclica de un metal industrial; suele exagerar los giros del mercado.',
      todayNuance:
        'Golpeada de lleno por el [[US 10Y]] al 5,10%. Necesita que el bono frene o que el oro recupere los 3.600–3.615 USD para estabilizarse.',
      relatedAssetIds: ['xau', 'us10y', 'btc'],
    },
  },

  // --- ÍNDICES EE. UU. ---
  {
    id: 'ndx',
    ticker: 'NDX',
    name: 'Futuros Nasdaq 100',
    category: 'usa',
    price: 'Futuros',
    secondaryPrice: 'Preapertura EE. UU.',
    delta: '−0,34%',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 84,
    levelContext: 'El más sensible al 5,10% en EE. UU.',
    movementRegime: 'presion_bajista',
    movementTag: 'Lidera caídas',
    sparkline: [100.4, 100.3, 100.2, 100.35, 100.1, 99.95, 99.82, 99.74, 99.66],
    teaser: 'La tecnología acusa el coste del capital por el US 10Y al 5,10%.',
    causal: {
      levelLabel: 'Alto · Valoraciones exigentes',
      levelSummary:
        'Las tecnológicas cotizan descontando beneficios muy lejanos, lo que las vuelve especialmente frágiles si el dinero seguro paga más del 5%.',
      movementLabel: 'Presión vendedora moderada (−0,34%)',
      movementSummary:
        'Retrocede más del doble que el S&P 500 (−0,14%), señal clara de rotación contra el coste del capital.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Una bolsa tech más fría quita presión de «efecto riqueza» sobre el consumo, lo que a la Fed no le incomoda del todo.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Casos idiosincráticos como IonQ (al alza en preapertura por inclusión en índice) y sectores defensivos/energía.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Software, IA de largo plazo y semiconductores con múltiplos altos.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'negativo',
          text: 'Pesa en fondos indexados globales y planes de pensiones, muy concentrados en las grandes tecnológicas americanas.',
        },
      },
      generalRule:
        'Subida del [[US 10Y]] = menor valor actual para los beneficios futuros de las empresas tecnológicas.',
      todayNuance:
        'El [[window dressing]] de fin de año frena caídas mayores en la preapertura, pero la prueba real llegará tras las subastas del Tesoro de esta noche.',
      relatedAssetIds: ['us10y', 'sp500', 'dow'],
    },
  },
  {
    id: 'sp500',
    ticker: 'SPX',
    name: 'Futuros S&P 500',
    category: 'usa',
    price: '~7.469',
    secondaryPrice: 'Rango: −0,14% a −0,15%',
    delta: '−0,15%',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 86,
    levelContext: 'Resiste mejor que oro/BTC por flujos fin de año',
    movementRegime: 'estable',
    movementTag: 'Amortiguado',
    sparkline: [7482, 7480, 7479, 7476, 7478, 7474, 7472, 7470, 7469],
    teaser: 'Los flujos pasivos de cierre de año amortiguan el golpe de tipos.',
    causal: {
      levelLabel: 'Alto · Zona de máximos',
      levelSummary:
        'El principal índice bursátil global sigue instalado en niveles exigentes, apoyado por beneficios sólidos y flujos pasivos.',
      movementLabel: 'Presión contenida (−0,15%)',
      movementSummary:
        'El movimiento es sorprendentemente suave comparado con la ruptura del [[US 10Y]] y el golpe a oro y Bitcoin.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Estabilidad bursátil da margen a la Fed para mantener un discurso firme contra la inflación.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Energía y defensa compensan parcialmente la caída de tecnología.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Tecnológicas de crecimiento y compañías muy sensibles a tipos de interés.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Calma aparente hoy en carteras indexadas, aunque conviene no confundir flujos de fin de año con ausencia de riesgo.',
        },
      },
      generalRule:
        'Si los tipos soberanos suben de verdad, la renta variable suele terminar ajustando valoraciones con cierto retraso respecto a bonos y oro.',
      todayNuance:
        'Divergencia destacada del dossier: si el 10Y consolida por encima del 5,10% tras las subastas de esta noche, aumenta la probabilidad de ajuste bajista en la sesión regular.',
      relatedAssetIds: ['us10y', 'ndx', 'dow', 'ibex'],
    },
  },
  {
    id: 'dow',
    ticker: 'DJI',
    name: 'Futuros Dow Jones',
    category: 'usa',
    price: 'Futuros',
    secondaryPrice: 'Preapertura EE. UU.',
    delta: '−0,21%',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 80,
    levelContext: 'Más industrial y financiero que Nasdaq',
    movementRegime: 'presion_bajista',
    movementTag: 'Cede leve',
    sparkline: [100.2, 100.15, 100.1, 100.05, 99.98, 99.9, 99.85, 99.79],
    teaser: 'Más equilibrado en industria y banca; cede menos que Nasdaq.',
    causal: {
      levelLabel: 'Alto · Zona de consolidación',
      levelSummary:
        'Agrupa empresas industriales, financieras y de consumo maduro con menor dependencia de tipos bajos que la tecnología pura.',
      movementLabel: 'Retroceso leve (−0,21%)',
      movementSummary:
        'En línea con una preapertura cautelosa antes de los datos de vivienda y las subastas del Tesoro.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Refleja resiliencia relativa de la economía tradicional estadounidense.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Banca, salud y energía ayudan a contener la caída.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Consumo cíclico e industriales sensibles al coste de financiación.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Termómetro clásico de empresas cotidianas; hoy avisa cautela, no pánico.',
        },
      },
      generalRule:
        'Cuando suben los tipos, el Dow Jones suele aguantar mejor que el Nasdaq por su mayor peso en banca y compañías con caja real.',
      todayNuance:
        'Atento al dato de precios inmobiliarios de EE. UU. y al cierre semanal del [[US 10Y]].',
      relatedAssetIds: ['sp500', 'ndx', 'us10y'],
    },
  },
  {
    id: 'ionq',
    ticker: 'IONQ',
    name: 'IonQ (Computación cuántica)',
    category: 'usa',
    price: 'Preapertura',
    secondaryPrice: 'Destaca al alza vs. resto de tecnología',
    delta: 'Alza ↑',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 79,
    levelContext: 'Catalizador propio: inclusión en índice',
    movementRegime: 'repunte',
    movementTag: 'Sube contra corriente',
    isAnomaly: true,
    anomalyType: 'subida',
    anomalyLabel: 'Subida inesperada ↑',
    anomalyReason:
      'Sube en preapertura anticipando su inclusión en índice mientras todo el Nasdaq cae (−0,34%) por el repunte de tipos.',
    sparkline: [100, 100.4, 100.8, 101.2, 101.9, 102.7, 103.5, 104.2],
    teaser: 'Flujos obligados por inclusión en índice rompen la caída tech.',
    causal: {
      levelLabel: 'Alto · Impulso por evento',
      levelSummary:
        'Cuando una acción va a entrar en un índice importante, fondos indexados y ETFs tienen que comprarla automáticamente sin mirar el precio exacto.',
      movementLabel: 'Subida inesperada ↑',
      movementSummary:
        'Se desmarca claramente al alza frente a un sector tecnológico presionado por el [[US 10Y]] al 5,10%.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sin efecto macro directo; refleja apetito selectivo por sectores estratégicos (computación cuántica/IA).',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Acciones incluidas en rebalanceos de índice y nichos tecnológicos con catalizador propio.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'El resto del software y growth sin catalizador propio sufre el mayor coste de financiación.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'alerta',
          text: 'Ojo a la volatilidad típica: los rallies por inclusión en índice suelen moderarse cuando se completa la compra forzada.',
        },
      },
      generalRule:
        'Una subida fuerte en contra del sector suele responder a un flujo puntual (inclusión en índice, resultados o noticia propia), no a una mejora general del mercado.',
      todayNuance:
        'El dossier destaca a IonQ como la gran excepción positiva en la preapertura estadounidense del 29 de diciembre.',
      isTrapOrDivergence: true,
      relatedAssetIds: ['ndx', 'sp500', 'us10y'],
    },
  },

  // --- EUROPA Y ESPAÑA ---
  {
    id: 'ibex',
    ticker: 'IBEX 35',
    name: 'IBEX 35 (España)',
    category: 'europa',
    price: '19.565',
    secondaryPrice: 'Rango: 19.522,20 – 19.585,91',
    delta: '+0,14%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 91,
    levelContext: 'Máximos anuales · Soporte 19.500 / 19.464',
    movementRegime: 'estable',
    movementTag: 'Aguanta máximos',
    sparkline: [19522, 19535, 19531, 19548, 19560, 19585, 19555, 19565],
    teaser: 'Defensa, farma, energía y banca sostienen al índice frente a telecos y utilities.',
    causal: {
      levelLabel: 'Alto · En máximos anuales',
      levelSummary:
        'Oscila plano-positivo cerca de sus techos del año (entre 19.531,35 y 19.565) con volumen reducido típico de cierre de ejercicio.',
      movementLabel: 'Consolidación firme (+0,14%)',
      movementSummary:
        'Llama la atención su aguante pese al terremoto del [[US 10Y]] en 5,10% gracias a la composición bancaria y energética de la bolsa española.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'positivo',
          text: 'Con el BCE en el 2,75%, el entorno bancario español sigue siendo cómodo mientras no se dispare el riesgo de crédito.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Defensa (Indra +0,70%), farma (Grifols +0,65%), energía (Repsol +0,60%) y banca (Santander y BBVA +0,28%).',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Telecos (Telefónica −0,64%) y [[utilities]] (Iberdrola −0,31%), más castigadas por tipos altos al tener elevada deuda.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'positivo',
          text: 'Buena foto de cierre de año para inversores y fondos españoles, aunque con poco volumen real detrás del movimiento.',
        },
      },
      generalRule:
        'Un índice muy cargado de banca y petroleras suele comportarse mucho mejor que EE. UU. cuando los tipos de interés y el crudo se mantienen altos.',
      todayNuance:
        'Nivel de vigilancia claro esta semana: perder 19.500 / 19.464 puntos de forma sostenida anularía la extensión alcista navideña.',
      relatedAssetIds: ['stoxx50', 'us10y', 'brent', 'ttf'],
    },
  },
  {
    id: 'stoxx50',
    ticker: 'SX5E',
    name: 'Euro Stoxx 50',
    category: 'europa',
    price: '6.299,0',
    secondaryPrice: 'Máx. intradía: 6.314,5',
    delta: '+0,13%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 89,
    levelContext: 'Máximos anuales · Londres reabierto',
    movementRegime: 'estable',
    movementTag: 'Consolidación',
    sparkline: [6288, 6294, 6302, 6314, 6308, 6301, 6295, 6299],
    teaser: 'Consolida arriba sin capitulación ante la subida del US 10Y.',
    causal: {
      levelLabel: 'Alto · Techos del año',
      levelSummary:
        'Se mantiene pegado a sus máximos anuales con el mercado británico ya reabierto y volúmenes navideños suaves.',
      movementLabel: 'Avance moderado (+0,13%)',
      movementSummary:
        'Resiste con calma el giro al 5,10% de la deuda americana, marcando divergencia frente a oro y cripto.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'El euro débil (1,0665) favorece exportaciones europeas, pero complica el coste de importar energía en dólares.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Exportadoras, defensa, banca y lujo europeo beneficiados por el dólar fuerte.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: '[[Utilities]] y compañías dependientes de energía barata si el Gas TTF gira al alza en enero.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Buen desempeño de índices europeos, pero pendiente de un posible [[whipsaw]] mañana tras las Actas FOMC y el cierre corto del día 31 (14:00 CET).',
        },
      },
      generalRule:
        'Europa suele resistir mejor que Wall Street ante repuntes de tipos por su mayor peso en banca e industria tradicional.',
      todayNuance:
        'Sin embargo, si las subastas del Tesoro de EE. UU. tensan más los rendimientos globales, Europa también sentirá el arrastre.',
      relatedAssetIds: ['ibex', 'dax', 'eurusd', 'us10y'],
    },
  },
  {
    id: 'dax',
    ticker: 'DAX',
    name: 'DAX (Alemania)',
    category: 'europa',
    price: '26.541',
    delta: '+0,33%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 88,
    levelContext: 'Lidera Europa hoy',
    movementRegime: 'repunte',
    movementTag: 'Líder UE (+0,33%)',
    sparkline: [26455, 26470, 26495, 26510, 26525, 26541],
    teaser: 'Lidera Europa apoyado en el euro bajo y la caída puntual del gas.',
    causal: {
      levelLabel: 'Alto',
      levelSummary: 'Se mantiene fuerte en zona de máximos anuales liderando a los grandes índices europeos.',
      movementLabel: 'Avance firme (+0,33%)',
      movementSummary: 'Impulsado hoy por la caída puntual del gas y un euro débil que favorece a la exportación industrial alemana.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'positivo',
          text: 'Da aire al corazón industrial europeo mientras se define el suministro energético de 2027.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Industriales, automoción y exportadoras que venden en dólares.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'alerta',
          text: 'Muy expuesto si el [[GNL]] ruso vetado el 1 de enero provoca un rebote fuerte del Gas TTF.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Optimismo de corto plazo que tendrá su prueba de fuego en enero con la meteorología invernal.',
        },
      },
      generalRule:
        'Alemania es el gran ganador europeo de un euro débil y gas barato, y el primero en sufrir si la energía vuelve a tensionarse.',
      todayNuance:
        'La subida de hoy apoya en un alivio del gas (−3,01%) que el dossier califica de «ruido retail».',
      relatedAssetIds: ['ttf', 'eurusd', 'stoxx50'],
    },
  },
  {
    id: 'cac',
    ticker: 'CAC 40',
    name: 'CAC 40 (Francia)',
    category: 'europa',
    price: '8.406',
    delta: '+0,06%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'medio_alto',
    levelPosition: 72,
    movementRegime: 'estable',
    movementTag: 'Plano-positivo',
    sparkline: [8400, 8403, 8401, 8405, 8408, 8406],
    teaser: 'Cierre de año en calma, atento a tipos y exportación.',
    causal: {
      levelLabel: 'Medio-Alto',
      levelSummary: 'Se sostiene en torno a 8.406 con poca volatilidad intradía.',
      movementLabel: 'Estable (+0,06%)',
      movementSummary: 'Oscilación mínima propia de la última semana del año.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'mixto', text: 'Los rendimientos soberanos altos vigilan de cerca los presupuestos públicos en Europa.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Lujo y multinacionales exportadoras con ingresos en dólares.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Valores de consumo local y empresas sensibles al coste de la deuda.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Sin sobresaltos hoy; atención al cierre anticipado del jueves 31 (14:00 CET).' },
      },
      generalRule: 'Un euro débil apoya las ventas globales del lujo francés.',
      todayNuance: 'Sesión de espera con bajo volumen antes de las Actas FOMC.',
      relatedAssetIds: ['stoxx50', 'eurusd'],
    },
  },
  {
    id: 'ftse100',
    ticker: 'UKX',
    name: 'FTSE 100 (Reino Unido)',
    category: 'europa',
    price: '10.943',
    delta: '+0,04%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 80,
    levelContext: 'Londres reabierto',
    movementRegime: 'estable',
    movementTag: 'Estable',
    sparkline: [10935, 10940, 10942, 10945, 10941, 10943],
    teaser: 'Vuelve la liquidez de Londres; energía apoya, mineras sufren por metales.',
    causal: {
      levelLabel: 'Alto',
      levelSummary: 'Reapertura tranquila de la plaza londinense en zona elevada.',
      movementLabel: 'Estable (+0,04%)',
      movementSummary: 'Equilibrio entre el apoyo del petróleo en 90 USD y la caída de oro y plata.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'mixto', text: 'La reapertura de Londres devuelve volumen real a divisas y bonos europeos.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Petroleras y banca internacional.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Mineras de metales preciosos golpeadas por la caída del oro y la plata.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Mercado defensivo que suele amortiguar tensiones tecnológicas.' },
      },
      generalRule: 'El índice británico es muy sensible al petróleo y a las materias primas metálicas.',
      todayNuance: 'Hoy ambos motores tiran en direcciones opuestas y dejan al índice casi plano.',
      relatedAssetIds: ['brent', 'xau', 'stoxx50'],
    },
  },
  {
    id: 'ftsemib',
    ticker: 'FTSEMIB',
    name: 'FTSE MIB (Italia)',
    category: 'europa',
    price: '51.391',
    delta: '+0,01%',
    deltaDirection: 'flat',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 82,
    movementRegime: 'estable',
    movementTag: 'Plano',
    sparkline: [51380, 51395, 51400, 51385, 51390, 51391],
    teaser: 'Plano con sesgo bancario firme pese a la presión en bonos.',
    causal: {
      levelLabel: 'Alto',
      levelSummary: 'Consolidación lateral en torno a 51.391.',
      movementLabel: 'Estable (+0,01%)',
      movementSummary: 'Sin dirección clara ante la falta de datos intradía verificables de deuda soberana europea.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'mixto', text: 'Muy dependiente de que la prima de deuda europea siga controlada.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Banca italiana beneficiada por tipos de interés sostenidos.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Energéticas reguladas / utilities si suben los tipos.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Tono neutral en espera de catalizadores de fin de año.' },
      },
      generalRule: 'Fuerte peso bancario lo hace similar al comportamiento del IBEX 35.',
      todayNuance: 'Vigilar si el bono americano contagia a la deuda europea en la segunda mitad de la semana.',
      relatedAssetIds: ['ibex', 'stoxx50', 'us10y'],
    },
  },

  // --- DIVISAS FX ---
  {
    id: 'eurusd',
    ticker: 'EUR/USD',
    name: 'Euro / Dólar estadounidense',
    category: 'fx',
    price: '1,0665',
    secondaryPrice: 'Mín. 21 meses · Sobreventa desde 2015',
    delta: 'En mínimos',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'muy_bajo',
    levelPosition: 10,
    levelContext: 'Soporte multianual · Alerta sobreventa',
    movementRegime: 'presion_bajista',
    movementTag: 'Sobreventa extrema',
    isAnomaly: true,
    anomalyType: 'divergencia',
    anomalyLabel: 'Sobreventa 2015',
    anomalyReason:
      'Mayor saturación vendedora semanal desde 2015 sobre soporte de 21 meses: eleva el riesgo de short squeeze violento sobre 1,0720 tras las Actas.',
    sparkline: [1.092, 1.087, 1.081, 1.078, 1.074, 1.071, 1.069, 1.067, 1.0665],
    teaser: 'Encarece la energía en euros; riesgo de giro violento pre-Actas.',
    causal: {
      levelLabel: 'Muy bajo · Mínimos de 21 meses',
      levelSummary:
        'A 1,0665 el euro está muy debilitado frente al dólar y acumula una [[sobreventa]] en gráfico semanal no vista desde 2015.',
      movementLabel: 'Anclado en extremo bajista',
      movementSummary:
        'Cuando tanta gente apuesta simultáneamente a la caída de una divisa sobre un soporte multianual, el riesgo de rebote brusco aumenta drásticamente.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'alerta',
          text: 'Dificulta al BCE bajar la inflación porque el petróleo (90 USD) y el [[GNL]] se compran en dólares y salen más caros al pasarlos a euros.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Exportadoras europeas (automoción, lujo, industria, farma): sus productos son más baratos para clientes de EE. UU. y sus ventas en dólares valen más en euros.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Empresas europeas importadoras de energía y materias primas cotizadas en USD (aerolíneas, transporte, química).',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'negativo',
          text: 'Viajar a EE. UU. o comprar tecnología/productos importados en dólares sale más caro para el consumidor europeo.',
        },
      },
      generalRule:
        'Tipos más altos en EE. UU. que en Europa atraen dinero hacia el dólar y hunden al EUR/USD.',
      todayNuance:
        'TRAMPA TÁCTICA: el mercado asume Actas [[hawkish]] mañana a las 20:00 CET. Pero si la Fed menciona cautela por el endurecimiento de las [[condiciones financieras]], puede desatarse un [[short squeeze]] agresivo por encima de 1,0720.',
      isTrapOrDivergence: true,
      relatedAssetIds: ['us10y', 'dxy', 'brent', 'ttf'],
    },
  },
  {
    id: 'dxy',
    ticker: 'DXY',
    name: 'Índice Dólar',
    category: 'fx',
    price: '106,47',
    secondaryPrice: 'Ref. matinal',
    deltaDirection: 'up',
    telemetryStatus: 'stale',
    telemetryNote: 'Ref. matinal · Sin cotización live',
    levelRegime: 'alto',
    levelPosition: 89,
    levelContext: 'Extremo opuesto al EUR/USD',
    movementRegime: 'estable',
    movementTag: 'Sin dato en vivo',
    teaser: 'Dólar fuerte actúa como aspiradora de liquidez global.',
    causal: {
      levelLabel: 'Alto · Impulso extremo',
      levelSummary:
        'Refleja el extremo opuesto al EUR/USD: un dólar muy fortalecido por la rentabilidad superior de los bonos de EE. UU.',
      movementLabel: 'Referencia matinal',
      movementSummary:
        'El dossier advierte falta de datos intradía en vivo; 106,47 es la referencia matinal.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'negativo', text: 'Presiona a países emergentes y Europa al encarecer sus deudas y compras en dólares.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Importadores estadounidenses y exportadores europeos.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Multinacionales de EE. UU. (ingresos exteriores valen menos al repatriarlos), oro, plata y Bitcoin.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Más poder de compra para viajeros americanos; más coste importado para europeos.' },
      },
      generalRule: 'Dólar fuerte = condiciones financieras más duras para el resto del mundo.',
      todayNuance: 'Vulnerable a una toma de beneficios rápida si mañana las Actas de la Fed suenan menos duras de lo temido.',
      relatedAssetIds: ['eurusd', 'us10y', 'xau'],
    },
  },
  {
    id: 'usdjpy',
    ticker: 'USD/JPY',
    name: 'Dólar / Yen japonés',
    category: 'fx',
    price: '162,74',
    secondaryPrice: 'Ref. matinal',
    deltaDirection: 'flat',
    telemetryStatus: 'stale',
    telemetryNote: 'Ref. matinal · Sin cotización live',
    levelRegime: 'extremo',
    levelPosition: 93,
    levelContext: 'Yen muy débil · Riesgo volatilidad',
    movementRegime: 'estable',
    movementTag: 'Sin dato en vivo',
    teaser: 'Yen históricamente débil frente al diferencial de tipos EE. UU.',
    causal: {
      levelLabel: 'Extremo · Dólar muy alto vs. yen',
      levelSummary:
        'A 162,74 refleja la enorme brecha entre los tipos de EE. UU. ([[US 10Y]] 5,10%) y los de Japón.',
      movementLabel: 'Referencia matinal',
      movementSummary: 'Cotización actual en vivo no verificable en este corte; se mantiene 162,74 como referencia.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'alerta', text: 'Niveles tan altos suelen mantener alerta a las autoridades japonesas por el impacto inflacionario.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Exportadores japoneses y turismo receptivo en Japón.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Consumo doméstico japonés que paga energía importada mucho más cara.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Hace muy barato viajar a Japón desde zonas dólar o euro.' },
      },
      generalRule: 'Cuando los tipos estadounidenses suben, el yen tiende a debilitarse más rápido que otras divisas.',
      todayNuance: 'Un giro a la baja en el bono EE. UU. mañana podría desencadenar un ajuste brusco del cruce.',
      relatedAssetIds: ['us10y', 'dxy', 'eurusd'],
    },
  },

  // --- CRIPTO Y MICROESTRUCTURA ---
  {
    id: 'btc',
    ticker: 'BTC/USD',
    name: 'Bitcoin',
    category: 'cripto',
    price: '~48.200',
    unit: 'USD',
    secondaryPrice: 'Banda pred.: 48.150–48.300 · Pierde 48.760',
    delta: 'Debilidad',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'bajo',
    levelPosition: 28,
    levelContext: 'Soporte crítico: 48.000 USD',
    movementRegime: 'presion_bajista',
    movementTag: 'Pierde 48.760 USD',
    isAnomaly: true,
    anomalyType: 'caida',
    anomalyLabel: 'Pierde soporte',
    anomalyReason:
      'Cede tras perder los 48.760 USD al unísono con oro y plata: confirma salida de liquidez global ante el salto del US 10Y.',
    sparkline: [49120, 48950, 48760, 48620, 48510, 48390, 48300, 48240, 48200],
    teaser: 'Termómetro puro de liquidez: pierde los 48.760 al saltar el US 10Y.',
    causal: {
      levelLabel: 'Bajo · Zona defensiva',
      levelSummary:
        'Comprimido entre 48.150 y 48.300 USD tras perder los 48.760 USD de la mañana, justo encima del soporte crítico de 48.000 USD.',
      movementLabel: 'Debilidad continuada',
      movementSummary:
        'Aunque un −1% en cripto es habitual, perder soportes intradía al unísono con oro y plata confirma salida de liquidez por el bono al 5,10%.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'No guía la política monetaria, pero reacciona con máxima sensibilidad a las expectativas sobre la Fed.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Dentro de cripto, BTC resiste ligeramente mejor que ETH (ratio BTC/ETH sube +0,14% a 31,1769).',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Altcoins, mineras cotizadas y exchanges ante menor apetito especulativo.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'alerta',
          text: 'Si pierde 48.000 USD de forma sostenida, se abre un vacío hacia 46.500 USD; recuperar 49.000 USD anularía la presión inmediata.',
        },
      },
      generalRule:
        'Bitcoin actúa como un activo de altísima sensibilidad a la liquidez global: sufre cuando los bonos seguros suben y el dólar se endurece.',
      todayNuance:
        'Datos de [[CVD / Order Flow]], Open Interest y liquidaciones NO están disponibles en vivo hoy; los mercados de predicción dan 73% de probabilidad ≥48.100 USD a las 15:00 CET, pero solo 38% ≥48.300 USD.',
      relatedAssetIds: ['us10y', 'eth', 'btceth', 'xau'],
    },
  },
  {
    id: 'eth',
    ticker: 'ETH/USD',
    name: 'Ethereum',
    category: 'cripto',
    price: '~1.548',
    unit: 'USD',
    secondaryPrice: 'Implícito: 1.545–1.550 USD',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'bajo',
    levelPosition: 22,
    levelContext: 'Rezagado frente a Bitcoin',
    movementRegime: 'presion_bajista',
    movementTag: 'Presionado',
    sparkline: [1585, 1578, 1570, 1564, 1559, 1553, 1548],
    teaser: 'Más castigado que Bitcoin; refleja aversión al riesgo en cripto.',
    causal: {
      levelLabel: 'Bajo · Debilidad relativa',
      levelSummary:
        'Calculado a partir del ratio BTC/ETH (31,1769), permanece presionado en la banda de 1.545–1.550 USD.',
      movementLabel: 'Presión bajista',
      movementSummary:
        'Cede más que Bitcoin cuando el mercado reduce exposición al riesgo.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'mixto', text: 'Sin efecto macro sistémico; reflejo de liquidez de riesgo.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'mixto', text: 'El dinero cripto se refugia más en BTC o liquidez que en ETH.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Ecosistema DeFi y tokens de riesgo asociados a Ethereum.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'negativo', text: 'Confirma que hoy no es un entorno favorable para activos alternativos volátiles.' },
      },
      generalRule: 'Cuando sube el ratio BTC/ETH, el mercado cripto suele estar en modo defensivo.',
      todayNuance: 'Rebota con fuerza si los rendimientos americanos ceden mañana tras las Actas FOMC.',
      relatedAssetIds: ['btc', 'btceth', 'us10y'],
    },
  },
  {
    id: 'btceth',
    ticker: 'BTC/ETH',
    name: 'Ratio Bitcoin / Ethereum',
    category: 'cripto',
    price: '31,1769',
    secondaryPrice: '00:00 UTC: 31,1332',
    delta: '+0,14%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'alto',
    levelPosition: 76,
    levelContext: 'Dominio defensivo de BTC',
    movementRegime: 'estable',
    movementTag: 'Rotación leve a BTC',
    sparkline: [31.1, 31.12, 31.1332, 31.15, 31.16, 31.1769],
    teaser: 'Sube porque en días de tensión el dinero cripto prefiere BTC.',
    causal: {
      levelLabel: 'Alto · Preferencia por BTC',
      levelSummary: 'Indica cuántos ETH hacen falta para comprar un BTC (31,18): dominio claro de Bitcoin.',
      movementLabel: 'Avance leve (+0,14%)',
      movementSummary: 'Un repunte moderado confirma cautela dentro del sector cripto sin pánico extremo.',
      impacts: {
        gobiernos: { label: 'Gobiernos y Bancos Centrales', sentiment: 'mixto', text: 'Sin relación directa.' },
        sectoresFavor: { label: 'Sectores favorecidos', sentiment: 'positivo', text: 'Bitcoin frente al resto del mercado cripto.' },
        sectoresPresion: { label: 'Sectores presionados', sentiment: 'negativo', text: 'Ethereum y altcoins de menor liquidez.' },
        bolsillo: { label: 'Economía real y bolsillo', sentiment: 'mixto', text: 'Señal útil para saber si dentro de cripto domina el modo «defensa» (sube) o «euforia» (baja).' },
      },
      generalRule: 'Ratio al alza = aversión al riesgo dentro de cripto. Ratio a la baja = regreso del apetito por altcoins.',
      todayNuance: 'Sin métricas de [[CVD / Order Flow]], este ratio sirve como brújula limpia de rotación interna.',
      relatedAssetIds: ['btc', 'eth', 'sol', 'bnb', 'xrp'],
    },
  },
  {
    id: 'sol',
    ticker: 'SOL/USD',
    name: 'Solana',
    category: 'cripto',
    price: '~118,40',
    unit: 'USD',
    secondaryPrice: 'Ref. visual · Top 5 cripto',
    delta: '−4,85%',
    delta30d: '−9,20% (30d)',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'bajo',
    levelPosition: 24,
    levelContext: 'Beta alta · Amplifica caída de BTC',
    movementRegime: 'caida_fuerte',
    movementTag: 'Caída brusca ↓',
    isAnomaly: true,
    anomalyType: 'caida',
    anomalyLabel: 'Caída brusca ↓',
    anomalyReason:
      'Cae −4,85% amplificando la tensión del US 10Y: cuando se seca la liquidez, los activos más volátiles (L1 de alta beta) reciben el doble de castigo.',
    isPrototypeExtra: false,
    sparkline: [125.1, 124.2, 123.5, 122.4, 121.0, 120.2, 119.3, 118.4],
    teaser: 'Amplifica la salida de liquidez: cae más fuerte que BTC y ETH.',
    causal: {
      levelLabel: 'Bajo · Zona de castigo',
      levelSummary:
        'Al ser una cripto de alta volatilidad (beta), en sesiones de aversión al riesgo tiende a caer mucho más rápido que Bitcoin.',
      movementLabel: 'Caída brusca (−4,85%)',
      movementSummary:
        'Una sacudida cerca del −5% confirma que el dinero especulativo reduce riesgo y apalancamiento antes de las [[Actas del FOMC]].',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sin impacto sistémico; es un termómetro adelantado del apetito por riesgo global.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Dentro de cripto, el flujo defensivo busca refugio relativo en Bitcoin y stablecoins.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Ecosistema DeFi, memecoins, altcoins de alta beta y plataformas ligadas al volumen minorista.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'alerta',
          text: 'Dato didáctico: si un día ves caer a Solana un 5% con el bono al 5,10%, recuerda que es la misma fuerza de liquidez golpeando activos lejanos en riesgo.',
        },
      },
      generalRule:
        'Cuando el [[US 10Y]] rompe al alza y el dólar se endurece, las altcoins de alta beta suelen liderar las caídas dentro de cripto.',
      todayNuance:
        'Valor añadido como referencia visual de las grandes criptos (muestra de prototipo no extraída del dossier original).',
      relatedAssetIds: ['btc', 'eth', 'xrp', 'bnb', 'us10y'],
    },
  },
  {
    id: 'bnb',
    ticker: 'BNB/USD',
    name: 'BNB (Ecosistema Binance)',
    category: 'cripto',
    price: '~562,00',
    unit: 'USD',
    secondaryPrice: 'Ref. visual · Top 5 cripto',
    delta: '−1,10%',
    deltaDirection: 'down',
    telemetryStatus: 'live',
    levelRegime: 'medio',
    levelPosition: 56,
    levelContext: 'Perfil más defensivo que L1 volátiles',
    movementRegime: 'presion_bajista',
    movementTag: 'Cede moderado',
    isPrototypeExtra: false,
    sparkline: [569.2, 567.8, 566.5, 565.1, 564.4, 563.0, 562.0],
    teaser: 'Resiste mejor que otras altcoins por su vínculo con comisiones de exchange.',
    causal: {
      levelLabel: 'Medio · Equilibrio relativo',
      levelSummary:
        'A diferencia de tokens puramente especulativos, BNB se apoya en la actividad y comisiones reales de intercambio.',
      movementLabel: 'Retroceso contenido (−1,10%)',
      movementSummary:
        'Cae mucho menos que Solana (−4,85%), comportándose como una altcoin más defensiva en días tensos.',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sin efecto directo en macroeconomía; su principal riesgo suele ser regulatorio.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Tokens de utilidad ligados a exchanges con ingresos recurrentes y quemas periódicas.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'negativo',
          text: 'Pierde fuerza si los volúmenes de trading se secan durante varios meses.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Suele mostrar menor sacudida porcentual que altcoins pequeñas, pero sigue muy correlacionada con Bitcoin.',
        },
      },
      generalRule:
        'En correcciones moderadas, los tokens con flujo de actividad real suelen aguantar mejor que las apuestas puras de crecimiento.',
      todayNuance:
        'Incluido como referencia visual de las grandes criptos en este prototipo (no figura en el corte original del 29 dic).',
      relatedAssetIds: ['btc', 'eth', 'sol', 'xrp'],
    },
  },
  {
    id: 'xrp',
    ticker: 'XRP/USD',
    name: 'XRP (Ripple)',
    category: 'cripto',
    price: '~1,94',
    unit: 'USD',
    secondaryPrice: 'Ref. visual · Top 5 cripto',
    delta: '+3,40%',
    deltaDirection: 'up',
    telemetryStatus: 'live',
    levelRegime: 'medio_alto',
    levelPosition: 68,
    levelContext: 'Desacople alcista frente al mercado rojo',
    movementRegime: 'repunte',
    movementTag: 'Subida inesperada ↑',
    isAnomaly: true,
    anomalyType: 'subida',
    anomalyLabel: 'Subida inesperada ↑',
    anomalyReason:
      'Sube +3,40% a contracorriente mientras BTC, ETH y SOL caen: clásico desacople por catalizador propio o rotación táctica.',
    isPrototypeExtra: false,
    sparkline: [1.86, 1.87, 1.88, 1.87, 1.89, 1.91, 1.92, 1.94],
    teaser: 'Sube fuerte pese a que casi todo el mercado cripto y metales ceden.',
    causal: {
      levelLabel: 'Medio-Alto · Impulso propio',
      levelSummary:
        'Destaca en verde (+3,40%) en una sesión dominada por el rojo de la liquidez.',
      movementLabel: 'Subida inesperada (+3,40%)',
      movementSummary:
        'Un movimiento alcista fuerte mientras el resto cae sugiere flujos idiosincráticos (noticias legales, pagos o cierre de cortos).',
      impacts: {
        gobiernos: {
          label: 'Gobiernos y Bancos Centrales',
          sentiment: 'mixto',
          text: 'Sin impacto macro; suele responder más a regulación, banca y pagos transfronterizos.',
        },
        sectoresFavor: {
          label: 'Sectores favorecidos',
          sentiment: 'positivo',
          text: 'Narrativa de infraestructura de pagos y criptoactivos con catalizador regulatorio propio.',
        },
        sectoresPresion: {
          label: 'Sectores presionados',
          sentiment: 'alerta',
          text: 'Riesgo de trampa: cuando una moneda sube sola en un día de tipos tensos, a menudo corrige si el resto del mercado sigue cayendo.',
        },
        bolsillo: {
          label: 'Economía real y bolsillo',
          sentiment: 'mixto',
          text: 'Un verde aislado puede ser oportunidad o simple rotación temporal; conviene comprobar si el catalizador es real antes de perseguirlo.',
        },
      },
      generalRule:
        'Los desacoples bruscos al alza en días de aversión al riesgo indican flujo específico, no un cambio automático en la salud del mercado cripto.',
      todayNuance:
        'Ejemplo visual añadido en prototipo para que veas cómo se muestran y explican las anomalías al alza además de las caídas.',
      isTrapOrDivergence: true,
      relatedAssetIds: ['btc', 'sol', 'bnb', 'eth'],
    },
  },
]

export const IBEX_MOVERS = [
  { name: 'Indra', delta: '+0,70%', sector: 'Defensa', up: true },
  { name: 'Grifols', delta: '+0,65%', sector: 'Farma', up: true },
  { name: 'Repsol', delta: '+0,60%', sector: 'Energía', up: true },
  { name: 'Santander', delta: '+0,28%', sector: 'Banca', up: true },
  { name: 'BBVA', delta: '+0,28%', sector: 'Banca', up: true },
  { name: 'Iberdrola', delta: '−0,31%', sector: 'Utilities', up: false },
  { name: 'Telefónica', delta: '−0,64%', sector: 'Telecos', up: false },
]

export const BTC_PREDICTION_BANDS = [
  { label: '≥ 48.100 USD', pct: 73, note: 'Alta prob.' },
  { label: '≥ 48.200 USD', pct: 63, note: 'Moderada' },
  { label: '≥ 48.300 USD', pct: 38, note: 'Resistencia' },
]

export const EU_GAS_RESERVES = {
  current: 54.8,
  average5y: 73,
  deficitPoints: 18.2,
  dateLabel: '27 dic 2026',
  eventLabel: 'Veto UE al GNL ruso a largo plazo: 1 ene 2027 (en 48 h)',
}

export const SECTOR_IMPACTS: SectorImpactCard[] = [
  {
    id: 'sec-gov',
    title: 'Gobiernos y Bancos Centrales',
    subtitle: 'Fed · BCE · Tesoro EE. UU.',
    verdict: 'presion',
    verdictLabel: 'Margen estrecho',
    tailwinds: [
      'La caída puntual del Gas TTF (−3,01%) alivia la inflación de muy corto plazo en Europa.',
      'El crédito HY (345 pb) sigue contenido y no indica pánico financiero.',
    ],
    headwinds: [
      'El [[US 10Y]] en 5,10% encarece financiar déficits y endurece las [[condiciones financieras]].',
      'Brent en 90 USD + euro en 1,0665 impiden cantar victoria sobre la inflación energética.',
      'Reservas de gas europeas al 54,8% justo al activarse el veto al [[GNL]] ruso.',
    ],
    summary:
      'Los bancos centrales se ven obligados a mantener un tono prudente ([[hawkish]] suave) para no reavivar inflación ni romper la deuda soberana.',
    relatedAssetIds: ['us10y', 'brent', 'ttf', 'eurusd'],
  },
  {
    id: 'sec-tech',
    title: 'Tecnológicas (Growth / IA)',
    subtitle: 'Nasdaq 100 · Semiconductores · Software',
    verdict: 'presion',
    verdictLabel: 'Viento en contra',
    tailwinds: [
      'Flujos pasivos de fin de año ([[window dressing]]) amortiguan ventas bruscas.',
      'Eventos puntuales al alza como IonQ por inclusión en índice.',
    ],
    headwinds: [
      'El [[US 10Y]] al 5,10% reduce el valor presente de los beneficios futuros.',
      'Las futuras [[Actas del FOMC]] podrían confirmar una mediana [[dot plot]] exigente (4,625% en 2027).',
    ],
    summary:
      'El sector más sensible a la ruptura de tipos: hoy ya lidera los recortes en EE. UU. (−0,34%) y mira de reojo las subastas nocturnas.',
    relatedAssetIds: ['ndx', 'us10y', 'sp500'],
  },
  {
    id: 'sec-energy',
    title: 'Energéticas y Defensa',
    subtitle: 'Repsol · Indra · Petroleras',
    verdict: 'a_favor',
    verdictLabel: 'Viento a favor',
    tailwinds: [
      'Brent firme en 90–91 USD sostiene márgenes y generación de caja.',
      'Mayor foco estructural en seguridad energética (veto ruso 1 ene) y gasto en defensa (Indra +0,70%).',
    ],
    headwinds: [
      'Volatilidad puntual esta noche con el dato de inventarios API de crudo.',
      'El Gas TTF cayó −3,01% hoy por clima suave, aunque apunta a tensión en Q1 2027.',
    ],
    summary:
      'Los grandes refugios relativos de la sesión europea: combinan caja presente real con protección ante shocks geopolíticos.',
    relatedAssetIds: ['brent', 'ttf', 'ibex'],
  },
  {
    id: 'sec-banks',
    title: 'Banca y Renta Fija Corta',
    subtitle: 'Santander · BBVA · Carry corto',
    verdict: 'a_favor',
    verdictLabel: 'Resiliencia relativa',
    tailwinds: [
      'Tipos sostenidos (BCE 2,75% y [[US 10Y]] 5,10%) protegen márgenes de intereses.',
      'El [[carry corto]] ofrece rentabilidades altas sin asumir tanta sacudida de precio.',
    ],
    headwinds: [
      'Vigilancia obligatoria sobre el [[HY OAS]] (alerta si supera 400 pb) y la ola de ~220.000 M USD en emisiones IG de enero.',
    ],
    summary:
      'Uno de los ganadores relativos del dossier tanto para hoy (Santander/BBVA +0,28%) como para el escenario estructural Q1–H1 2027.',
    relatedAssetIds: ['ibex', 'us10y', 'hy-oas', 'ig-oas'],
  },
  {
    id: 'sec-real',
    title: 'Consumo, Utilities y Bolsillo',
    subtitle: 'Iberdrola · Telefónica · Familias',
    verdict: 'mixto',
    verdictLabel: 'Efectos cruzados',
    tailwinds: [
      'El gas hoy en 64,28 EUR/MWh evita un susto inmediato en facturas de diciembre.',
      'Ahorro en productos conservadores a corto plazo cobra intereses atractivos.',
    ],
    headwinds: [
      'Euro en 1,0665 + Brent en 90 USD encarecen combustibles y productos importados en dólares.',
      '[[Utilities]] y telecos muy endeudadas (Iberdrola −0,31%, Telefónica −0,64%) pierden atractivo frente al bono seguro al 5,10%.',
      'Riesgo de repunte energético en enero si llega frío con almacenes al 54,8%.',
    ],
    summary:
      'Alivio engañoso en gas hoy, compensado por hipotecas/financiación cara y pérdida de poder adquisitivo exterior por el euro débil.',
    relatedAssetIds: ['ttf', 'brent', 'eurusd', 'ibex'],
  },
]

export const HORIZON_SCENARIOS: HorizonScenario[] = [
  {
    id: 'h-hoy-1',
    horizon: 'hoy',
    horizonLabel: 'Hoy · 29 dic',
    focusTitle: 'Oro, Plata y Bitcoin',
    focusAssetIds: ['xau', 'xag', 'btc'],
    bias: 'bajista',
    biasLabel: 'Presión bajista',
    vector: 'Presión continuada mientras el [[US 10Y]] sostenga el 5,10%.',
    catalystShort: 'Precios vivienda EE. UU. + subastas Tesoro hoy',
    catalyst: 'Datos de precios de vivienda EE. UU. + subastas del Tesoro esta noche.',
    invalidationBullets: [
      'Oro: recuperar 3.615 USD/oz en cierre horario anula la debilidad.',
      'BTC: perder 48.000 USD abre vacío a 46.500 USD (invalidación alcista > 49.000 USD).',
    ],
    invalidationText:
      'Oro: recuperar 3.615 USD/oz en horario anula debilidad. BTC: perder 48.000 USD abre vacío a 46.500 USD (invalidación alcista > 49.000 USD).',
    gauge: {
      minLabel: '3.570',
      maxLabel: '3.630',
      currentLabel: 'Oro 3.593',
      currentPct: 39,
      triggerLabel: 'Anula > 3.615',
      triggerPct: 75,
      dangerSide: 'right',
      statusNote: 'A 21,75 USD (+0,6%) de anular la debilidad',
    },
  },
  {
    id: 'h-hoy-2',
    horizon: 'hoy',
    horizonLabel: 'Hoy · 29 dic',
    focusTitle: 'EUR/USD y Nasdaq 100',
    focusAssetIds: ['eurusd', 'ndx'],
    bias: 'bajista',
    biasLabel: 'Sesgo táctico',
    vector: 'Sesgo bajista táctico en EUR/USD hacia 1,0620 y compresión en NDX.',
    catalystShort: 'US 10Y en 5,10% + espera Actas FOMC',
    catalyst: '[[US 10Y]] en 5,10% + posicionamiento previo a las [[Actas del FOMC]].',
    invalidationBullets: [
      'EUR/USD: cierre horario sostenido por encima de 1,0720 invalida la estructura bajista intradía.',
    ],
    invalidationText:
      'EUR/USD: cierre horario sostenido por encima de 1,0720 invalida la estructura bajista intradía.',
    gauge: {
      minLabel: '1,0600',
      maxLabel: '1,0750',
      currentLabel: 'Hoy 1,0665',
      currentPct: 43,
      triggerLabel: 'Invalida > 1,0720',
      triggerPct: 80,
      dangerSide: 'right',
      statusNote: 'A +0,0055 de activar invalidez alcista',
    },
  },
  {
    id: 'h-sem-1',
    horizon: 'semanal',
    horizonLabel: 'Semanal · 29 dic – 2 ene',
    focusTitle: 'EUR/USD, US 10Y y Bolsas',
    focusAssetIds: ['eurusd', 'us10y', 'sp500', 'ibex'],
    bias: 'volatilidad',
    biasLabel: 'Riesgo whipsaw',
    vector: 'Alta probabilidad de barrido bidireccional ([[whipsaw]]).',
    catalystShort: 'Actas FOMC (mié 20:00) + cierre corto UE',
    catalyst: '[[Actas del FOMC]] mañana miércoles 30 dic (20:00 CET) + cierre europeo jueves 31 (14:00 CET).',
    invalidationBullets: [
      'US 10Y: cierre diario bajo 5,00% activa [[short squeeze]] en EUR/USD y oro.',
      'IBEX 35: perder 19.500 / 19.464 anula la extensión alcista navideña.',
    ],
    invalidationText:
      '[[US 10Y]]: cierre diario bajo 5,00% activa [[short squeeze]] en EUR/USD y oro. IBEX 35: perder 19.500 / 19.464 anula extensión navideña.',
    gauge: {
      minLabel: '4,95%',
      maxLabel: '5,18%',
      currentLabel: 'US 10Y 5,10%',
      currentPct: 65,
      triggerLabel: 'Giro < 5,00%',
      triggerPct: 22,
      dangerSide: 'left',
      statusNote: 'Colchón de 10 pb sobre el nivel de giro',
    },
  },
  {
    id: 'h-sem-2',
    horizon: 'semanal',
    horizonLabel: 'Semanal · 29 dic – 2 ene',
    focusTitle: 'Crudo Brent',
    focusAssetIds: ['brent', 'wti'],
    bias: 'rango',
    biasLabel: 'Rango 89–92',
    vector: 'Compresión lateral en 89–92 USD esperando dato de inventario.',
    catalystShort: 'Inventarios API esta noche + EE. UU.–Irán',
    catalyst: 'Informe semanal de inventarios API esta noche + evolución diplomática EE. UU.–Irán.',
    invalidationBullets: [
      'Cierre diario del Brent por debajo de 88,50 USD/bbl invalida el rango actual.',
    ],
    invalidationText: 'Cierre diario del Brent por debajo de 88,50 USD/bbl.',
    gauge: {
      minLabel: '87,50',
      maxLabel: '92,50',
      currentLabel: 'Brent 90,67',
      currentPct: 63,
      triggerLabel: 'Invalida < 88,50',
      triggerPct: 20,
      dangerSide: 'left',
      statusNote: 'A 2,17 USD sobre el nivel de invalidación',
    },
  },
  {
    id: 'h-1y-1',
    horizon: '1y',
    horizonLabel: '1 año · 2027 (Q1–H1)',
    focusTitle: 'Gas TTF Europeo',
    focusAssetIds: ['ttf'],
    bias: 'alcista',
    biasLabel: 'Asimetría alcista',
    vector: 'Asimetría alcista estructural extrema desde 64,28\u00A0EUR/MWh.',
    catalystShort: 'Veto GNL ruso (1 ene) + reservas al 54,8%',
    catalyst: 'Veto ampliado de la UE al [[GNL]] ruso (1 ene 2027) + reservas en 54,8% (vs. 73% media) + reposición de primavera 2027.',
    invalidationBullets: [
      'Cierre semanal sostenido bajo 60,00\u00A0EUR/MWh con normalización acelerada de reservas.',
    ],
    invalidationText: 'Cierre semanal sostenido bajo 60,00\u00A0EUR/MWh con normalización acelerada de inventarios.',
    gauge: {
      minLabel: '56\u00A0€',
      maxLabel: '76\u00A0€',
      currentLabel: 'TTF 64,28\u00A0€',
      currentPct: 41,
      triggerLabel: 'Invalida < 60\u00A0€',
      triggerPct: 20,
      dangerSide: 'left',
      statusNote: 'Margen de 4,28\u00A0€ sobre soporte estructural',
    },
  },
  {
    id: 'h-1y-2',
    horizon: '1y',
    horizonLabel: '1 año · 2027 (Q1–H1)',
    focusTitle: 'Banca UE, Defensa y Carry Corto',
    focusAssetIds: ['ibex', 'hy-oas', 'ig-oas', 'us10y'],
    bias: 'rotacion',
    biasLabel: 'Fortaleza relativa',
    vector: 'Ventaja de [[carry corto]] y defensa frente a crédito largo sensible a la [[prima de plazo]].',
    catalystShort: 'Subastas débiles + ~220.000 M oferta IG enero',
    catalyst: '[[US 10Y]] sobre 5,10%, subastas débiles, ~220.000 M USD de [[oferta IG]] en enero y BCE en 2,75%.',
    invalidationBullets: [
      'Ampliación del [[HY OAS]] por encima de 400 pb (señal de estrés en crédito).',
      'Giro [[dovish]] inesperado de la Fed o del BCE.',
    ],
    invalidationText: 'Ampliación del [[HY OAS]] por encima de 400 pb o giro [[dovish]] inesperado de Fed/BCE.',
    gauge: {
      minLabel: '280 pb',
      maxLabel: '440 pb',
      currentLabel: 'HY OAS 345',
      currentPct: 41,
      triggerLabel: 'Alerta > 400 pb',
      triggerPct: 75,
      dangerSide: 'right',
      statusNote: 'A 55 pb de distancia del umbral de estrés',
    },
  },
  {
    id: 'h-2y-1',
    horizon: '2y',
    horizonLabel: '2 años · 2027–2028',
    isLongTermModel: true,
    focusTitle: 'Bonos Medios y Tech con Caja Neta',
    focusAssetIds: ['us10y', 'ndx', 'sp500'],
    bias: 'rotacion',
    biasLabel: 'Ciclo de tipos',
    vector: 'Normalización gradual desde tipos exigentes (mediana [[dot plot]] 4,625%) favorece deuda media y empresas con baja deuda.',
    catalystShort: 'Moderación inflacionaria + refinanciación 2027–28',
    catalyst: 'A medida que las [[condiciones financieras]] altas enfrían la demanda, los emisores con caja neta absorben cuota de mercado frente a rivales apalancados.',
    invalidationBullets: [
      'US 10Y sostenido por encima de 5,50% por inflación estructural o crisis fiscal.',
      'Recesión profunda con desplome prolongado de beneficios empresariales.',
    ],
    invalidationText: 'US 10Y sostenido sobre 5,50% o recesión severa prolongada.',
    gauge: {
      minLabel: '3,80%',
      maxLabel: '5,80%',
      currentLabel: 'US 10Y 5,10%',
      currentPct: 65,
      triggerLabel: 'Riesgo > 5,50%',
      triggerPct: 85,
      dangerSide: 'right',
      statusNote: 'A 40 pb del escenario adverso de inflación persistente',
    },
  },
  {
    id: 'h-5y-1',
    horizon: '5y',
    horizonLabel: '5 años · 2026–2031',
    isLongTermModel: true,
    focusTitle: 'Energía Firme, Redes y Defensa UE',
    focusAssetIds: ['ttf', 'brent', 'ibex'],
    bias: 'alcista',
    biasLabel: 'Superciclo Capex',
    vector: 'Veto al [[GNL]] ruso, electrificación y centros de datos IA impulsan una década de inversión física en redes, energía firme y defensa.',
    catalystShort: 'Infraestructura eléctrica + rearme estratégico UE',
    catalyst: 'Sustitución definitiva del suministro ruso en Europa + demanda eléctrica creciente de IA, industria y transición energética realista.',
    invalidationBullets: [
      'Desplome drástico y sostenido de costes energéticos globales por exceso de oferta nueva.',
      'Recortes presupuestarios profundos en defensa e interconexión de redes europeas.',
    ],
    invalidationText: 'Colapso estructural de demanda energética o cancelación masiva de presupuestos de defensa.',
    gauge: {
      minLabel: '0',
      maxLabel: '100',
      currentLabel: 'Convicción 82/100',
      currentPct: 82,
      triggerLabel: 'Reevaluar < 45',
      triggerPct: 45,
      dangerSide: 'left',
      statusNote: 'Tendencia estructural respaldada por inversión plurianual',
    },
  },
  {
    id: 'h-10y-1',
    horizon: '10y',
    horizonLabel: '10 años · 2026–2036',
    isLongTermModel: true,
    focusTitle: 'Acciones Globales + Cobertura Escasa',
    focusAssetIds: ['sp500', 'xau', 'btc'],
    bias: 'alcista',
    biasLabel: 'Preservación real',
    vector: 'Con déficits fiscales crónicos, la combinación de activos productivos (S&P 500) y escasos (Oro / BTC) supera históricamente al efectivo.',
    catalystShort: 'Interés compuesto + cobertura ante erosión monetaria',
    catalyst: 'Crecimiento de productividad (IA/automatización) reflejado en beneficios empresariales, combinado con la protección de oro y Bitcoin frente a emisión de deuda pública.',
    invalidationBullets: [
      'Cambio de paradigma fiscal global con superávits sostenidos y tipos reales muy altos durante años.',
      'Riesgos regulatorios extremos o pérdida de adopción institucional en activos escasos digitales.',
    ],
    invalidationText: 'Superávits fiscales prolongados con tipos reales muy altos o freno regulatorio severo.',
    gauge: {
      minLabel: '0',
      maxLabel: '100',
      currentLabel: 'Resiliencia 85/100',
      currentPct: 85,
      triggerLabel: 'Reevaluar < 50',
      triggerPct: 50,
      dangerSide: 'left',
      statusNote: 'Horizonte diseñado para mitigar ruido diario y proteger poder adquisitivo',
    },
  },
]

export function getAssetById(id: string): AssetItem | undefined {
  return ASSETS.find((a) => a.id === id)
}

export interface DossierMeta {
  brand: string
  dateShort: string
  dateFull: string
  cutoff: string
  sessionTag: string
  statusLabel: string
  tensionScore: number
  headline: string
  subheadline: string
  catalystAssetId: string
  causalChain: { label: string; assetId: string; tone: 'alert' | 'down' | 'up' }[]
  countdowns: CountdownEvent[]
}

export interface IbexMover {
  name: string
  delta: string
  sector: string
  up: boolean
  change24h?: number
}

export interface DossierSnapshot {
  id: string
  source: 'live' | 'gemini' | 'sample'
  importedAt: string
  liveCount?: number
  totalTracked?: number
  meta: DossierMeta
  assets: AssetItem[]
  ibexMovers: IbexMover[]
  btcPredictionBands: { label: string; pct: number; note: string }[]
  euGasReserves: {
    current: number
    average5y: number
    deficitPoints: number
    dateLabel: string
    eventLabel: string
  }
  anomalyStories: AnomalyStory[]
  newsItems: NewsItem[]
  sectorImpacts: SectorImpactCard[]
  horizonScenarios: HorizonScenario[]
}

export const BASE_SNAPSHOT: DossierSnapshot = {
  id: 'sample-2026-12-29',
  source: 'sample',
  importedAt: '2026-12-29T13:34:00.000Z',
  meta: {
    ...DOSSIER_META,
    tensionScore: 78,
    catalystAssetId: 'us10y',
  },
  assets: ASSETS,
  ibexMovers: IBEX_MOVERS,
  btcPredictionBands: BTC_PREDICTION_BANDS,
  euGasReserves: EU_GAS_RESERVES,
  anomalyStories: ANOMALY_STORIES,
  newsItems: NEWS_ITEMS,
  sectorImpacts: SECTOR_IMPACTS,
  horizonScenarios: HORIZON_SCENARIOS,
}

function esNum(n: number, decimals = 2): string {
  return new Intl.NumberFormat('es-ES', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(n)
}

function esSignedPct(n: number): string {
  const sign = n > 0 ? '+' : n < 0 ? '−' : ''
  return `${sign}${esNum(Math.abs(n), 2)}%`
}

function parseDeltaNumber(delta?: string): number {
  if (!delta) return 0
  const m = delta.match(/([+\-−]?)\s*(\d+(?:,\d+)?)\s*%/)
  if (!m) return 0
  const sign = m[1] === '-' || m[1] === '−' ? -1 : 1
  return sign * Number(m[2].replace(',', '.'))
}

function regimeFromPos(pos: number): LevelRegime {
  if (pos <= 15) return 'muy_bajo'
  if (pos <= 32) return 'bajo'
  if (pos <= 55) return 'medio'
  if (pos <= 72) return 'medio_alto'
  if (pos <= 88) return 'alto'
  return 'extremo'
}

export function computeDerivedSnapshotFields(snapshot: DossierSnapshot): DossierSnapshot {
  const assets = snapshot.assets
  const us10y = assets.find((a) => a.id === 'us10y')
  const downCount = assets.filter((a) => a.deltaDirection === 'down').length
  const anomalyCount = assets.filter((a) => a.isAnomaly).length

  let stress = 38 + downCount * 2.2 + anomalyCount * 3.1
  if (us10y) {
    const yVal = Number((us10y.price || '0').replace(/[^\d,]/g, '').replace(',', '.'))
    if (yVal >= 5.0) stress += 12
    else if (yVal >= 4.5) stress += 6
  }
  const tensionScore = Math.max(18, Math.min(96, Math.round(stress)))
  const statusLabel =
    tensionScore >= 72
      ? 'Tensión alta'
      : tensionScore >= 52
        ? 'Cautela activa'
        : 'Calma relativa'

  // Pick strongest anomaly as catalyst
  const sortedAnomalies = [...assets]
    .filter((a) => a.isAnomaly && a.telemetryStatus === 'live')
    .sort((a, b) => Math.abs(parseDeltaNumber(b.delta)) - Math.abs(parseDeltaNumber(a.delta)))

  const catalyst = sortedAnomalies[0] || us10y || assets[0]
  const causalChain = [
    {
      label: `${catalyst.ticker} ${catalyst.delta || catalyst.price}`,
      assetId: catalyst.id,
      tone: (catalyst.id === 'us10y' ? 'alert' : catalyst.deltaDirection === 'up' ? 'up' : 'down') as
        | 'alert'
        | 'down'
        | 'up',
    },
    ...sortedAnomalies
      .filter((a) => a.id !== catalyst.id)
      .slice(0, 4)
      .map((a) => ({
        label: `${a.ticker.split('/')[0]} ${a.delta || a.price}`,
        assetId: a.id,
        tone: (a.deltaDirection === 'up' ? 'up' : 'down') as 'down' | 'up',
      })),
  ]

  return {
    ...snapshot,
    meta: {
      ...snapshot.meta,
      tensionScore,
      statusLabel,
      catalystAssetId: catalyst.id,
      causalChain,
    },
  }
}

interface RawLiveAsset {
  price: number
  prevClose?: number
  change24h: number
  change30d?: number
  low52?: number
  high52?: number
  levelPosition?: number
  sparkline?: number[]
  source?: string
  asOf?: string
  stale?: boolean
}

interface RawLiveSnapshot {
  generatedAt: string
  isoDate: string
  dateShort: string
  dateFull: string
  cutoff: string
  sessionTag: string
  liveCount: number
  totalTracked: number
  assets: Record<string, RawLiveAsset>
  ibexMovers?: IbexMover[]
  newsItems?: (NewsItem & { url?: string; source?: string })[]
}

function formatPriceById(id: string, price: number): string {
  switch (id) {
    case 'us10y':
      return `${esNum(price, 2)}%`
    case 'brent':
    case 'wti':
      return `${esNum(price, 2)} USD`
    case 'ttf':
      return `${esNum(price, 2)}\u00A0€`
    case 'xau':
    case 'sp500':
    case 'ibex':
    case 'dax':
    case 'cac':
    case 'ftse100':
    case 'ftsemib':
    case 'ndx':
    case 'dow':
      return esNum(price, price >= 1000 ? 0 : 2)
    case 'stoxx50':
      return esNum(price, 1)
    case 'xag':
    case 'ionq':
    case 'sol':
    case 'bnb':
      return esNum(price, 2)
    case 'xrp':
      return esNum(price, 3)
    case 'eurusd':
    case 'btceth':
      return esNum(price, 4)
    case 'dxy':
    case 'usdjpy':
      return esNum(price, 2)
    case 'btc':
    case 'eth':
      return esNum(price, 0)
    default:
      return esNum(price, 2)
  }
}

export function buildLiveSnapshot(): DossierSnapshot {
  const raw = liveSnapshotRaw as RawLiveSnapshot
  if (!raw || !raw.assets || Object.keys(raw.assets).length === 0) {
    return BASE_SNAPSHOT
  }

  const assets: AssetItem[] = BASE_SNAPSHOT.assets.map((base) => {
    const live = raw.assets[base.id]
    if (!live) return base

    const chg = live.change24h ?? 0
    const chg30 = live.change30d ?? 0
    const pos = typeof live.levelPosition === 'number' ? live.levelPosition : base.levelPosition ?? 50
    const regime = regimeFromPos(pos)
    const dir: 'up' | 'down' | 'flat' =
      Math.abs(chg) < 0.08 ? 'flat' : chg > 0 ? 'up' : 'down'

    // Per-asset volatility thresholds for true anomaly detection
    const threshold =
      base.category === 'cripto'
        ? 3.2
        : base.id === 'us10y'
          ? 0.9
          : base.category === 'fx'
            ? 0.65
            : base.category === 'energia'
              ? 1.9
              : 1.5

    const isBigMove = Math.abs(chg) >= threshold
    const isExtremeRange = pos <= 10 || pos >= 92
    const isAnomaly = isBigMove || isExtremeRange

    let anomalyType: AnomalyType | undefined
    let anomalyLabel: string | undefined
    let anomalyReason: string | undefined
    let movementRegime: MovementRegime = 'estable'
    let movementTag = 'Estable'

    if (chg <= -threshold * 1.4) {
      movementRegime = 'desplome'
      movementTag = 'Desplome hoy ↓'
      anomalyType = 'caida'
      anomalyLabel = 'Caída brusca ↓'
      anomalyReason = `Retroceso fuerte del ${esSignedPct(chg)} en la sesión (${chg30 ? `${esSignedPct(chg30)} en 30d` : 'alta volatilidad'}). Toca para ver qué implica en sectores y economía real.`
    } else if (chg <= -threshold) {
      movementRegime = 'caida_fuerte'
      movementTag = 'Caída fuerte ↓'
      anomalyType = 'caida'
      anomalyLabel = 'Caída notable ↓'
      anomalyReason = `Movimiento a la baja del ${esSignedPct(chg)}, por encima de su variación habitual.`
    } else if (chg >= threshold && base.id === 'us10y') {
      movementRegime = 'ruptura_alza'
      movementTag = 'Repunte de tipos ↑'
      anomalyType = 'ruptura'
      anomalyLabel = 'Tensión tipos ↑'
      anomalyReason = `Sube ${esSignedPct(chg)} hasta ${esNum(live.price, 2)}%: encarece financiación y presiona valoraciones.`
    } else if (chg >= threshold) {
      movementRegime = 'repunte'
      movementTag = 'Subida fuerte ↑'
      anomalyType = 'subida'
      anomalyLabel = 'Subida inesperada ↑'
      anomalyReason = `Salto al alza del ${esSignedPct(chg)}: destaca frente a la media del mercado.`
    } else if (isExtremeRange) {
      movementRegime = dir === 'down' ? 'presion_bajista' : dir === 'up' ? 'repunte' : 'en_rango'
      movementTag = pos <= 10 ? 'Mínimos de 52s' : 'Máximos de 52s'
      anomalyType = 'divergencia'
      anomalyLabel = pos <= 10 ? 'Zona extrema baja' : 'Zona extrema alta'
      anomalyReason = `Cotiza en el percentil ${pos} de su rango anual (${live.low52 ? esNum(live.low52, 2) : 'mín'} – ${live.high52 ? esNum(live.high52, 2) : 'máx'}).`
    } else if (Math.abs(chg) >= 0.4) {
      movementRegime = chg < 0 ? 'presion_bajista' : 'repunte'
      movementTag = chg < 0 ? 'Presión moderada' : 'Avance moderado'
    } else {
      movementRegime = 'en_rango'
      movementTag = 'En rango'
    }

    // Dynamic TTF trap callout if gas falls heavily while EU reserves remain depressed
    if (base.id === 'ttf' && chg <= -2) {
      anomalyType = 'divergencia'
      anomalyLabel = 'Caída · Ojo reservas'
      movementTag = 'Caída brusca ↓'
      anomalyReason = `Cae ${esSignedPct(chg)} (${esSignedPct(chg30)} 30d) pese a que Europa afronta un invierno con reservas ajustadas.`
    }

    const levelLabelMap: Record<LevelRegime, string> = {
      muy_bajo: 'Muy bajo · Mínimos 52s',
      bajo: 'Bajo · Zona defensiva',
      medio: 'Medio · Equilibrio',
      medio_alto: 'Medio-alto · Exigente',
      alto: 'Alto · Zona elevada',
      extremo: 'Extremo · Máximos 52s',
    }

    const liveNote = `Dato real de ${live.source || 'mercado'} (${raw.dateShort} · ${raw.cutoff})${live.low52 && live.high52 ? ` · Rango 52s: ${esNum(live.low52, 2)} – ${esNum(live.high52, 2)}` : ''}.`

    const todayNuance =
      base.id === 'brent' && chg <= -2
        ? `Caída fuerte hoy (${esSignedPct(chg)} hasta ${esNum(live.price, 2)} USD): si obedece a mayor oferta alivia inflación, consumo y aerolíneas; si es miedo a recesión, avisa de frenazo en cíclicas.`
        : `${liveNote} ${base.causal.todayNuance}`

    return {
      ...base,
      price: formatPriceById(base.id, live.price),
      secondaryPrice:
        live.low52 && live.high52
          ? `Rango 52s: ${esNum(live.low52, live.low52 >= 1000 ? 0 : 2)} – ${esNum(live.high52, live.high52 >= 1000 ? 0 : 2)} · ${live.source}`
          : `${live.source || 'Mercado live'}${live.stale ? ' (caché)' : ''}`,
      delta: esSignedPct(chg),
      delta30d: Math.abs(chg30) >= 0.05 ? `${esSignedPct(chg30)} (30d)` : undefined,
      deltaDirection: dir,
      telemetryStatus: live.stale ? 'stale' : 'live',
      telemetryNote: live.stale ? 'Último valor en caché' : undefined,
      levelPosition: pos,
      levelRegime: regime,
      levelContext: `Percentil ${pos} de 52 semanas`,
      movementRegime,
      movementTag,
      isAnomaly,
      anomalyType,
      anomalyLabel,
      anomalyReason,
      isPrototypeExtra: false,
      sparkline: live.sparkline && live.sparkline.length >= 2 ? live.sparkline : base.sparkline,
      causal: {
        ...base.causal,
        levelLabel: levelLabelMap[regime],
        movementLabel: `${movementTag} (${esSignedPct(chg)})`,
        todayNuance,
      },
    }
  })

  // Dynamic anomaly stories from top 3 live movers
  const liveAnoms = assets
    .filter((a) => a.isAnomaly && a.telemetryStatus === 'live')
    .sort((a, b) => Math.abs(parseDeltaNumber(b.delta)) - Math.abs(parseDeltaNumber(a.delta)))

  const storySlots: { visual: AnomalyStory['visualType']; fallback: AnomalyStory }[] = [
    { visual: 'rates-vs-stocks', fallback: ANOMALY_STORIES[0] },
    { visual: 'eur-oversold', fallback: ANOMALY_STORIES[1] },
    { visual: 'gas-divergence', fallback: ANOMALY_STORIES[2] },
  ]

  const anomalyStories: AnomalyStory[] = storySlots.map((slot, i) => {
    const pick = liveAnoms[i]
    if (!pick) return slot.fallback
    return {
      id: `live-story-${pick.id}`,
      number: `0${i + 1}`,
      tag: pick.anomalyLabel || 'Movimiento destacado',
      title: `${pick.name}: ${pick.delta} hasta ${pick.price}${pick.unit ? ` ${pick.unit}` : ''}`,
      summary: pick.anomalyReason || pick.teaser,
      visualType: slot.visual,
      question: `¿Qué implica el movimiento de ${pick.ticker} (${pick.delta}) para la economía y los sectores?`,
      answer: `${pick.causal.movementSummary} ${pick.causal.impacts.gobiernos.text} En sectores: favorecidos (${pick.causal.impacts.sectoresFavor.text}) frente a presionados (${pick.causal.impacts.sectoresPresion.text}).`,
      relatedAssetIds: [pick.id, ...pick.causal.relatedAssetIds.slice(0, 3)],
    }
  })

  // Dynamic headline
  const us10y = assets.find((a) => a.id === 'us10y')
  const ttf = assets.find((a) => a.id === 'ttf')
  const brent = assets.find((a) => a.id === 'brent')
  const headline = `${us10y ? `US 10Y en ${us10y.price}` : 'Mercado en movimiento'}${
    brent ? ` · Brent ${brent.delta}` : ''
  }${ttf ? ` · Gas TTF ${ttf.delta}` : ''}`

  // Merge live RSS news with fallback
  const newsItems: NewsItem[] =
    raw.newsItems && raw.newsItems.length >= 3
      ? raw.newsItems.map((n) => ({
          id: n.id,
          tier: n.tier,
          tierLabel: n.tierLabel,
          title: n.title,
          detail: n.detail,
          impactAssets: n.impactAssets,
        }))
      : NEWS_ITEMS

  const draft: DossierSnapshot = {
    id: `live-${raw.isoDate}`,
    source: 'live',
    importedAt: raw.generatedAt,
    liveCount: raw.liveCount,
    totalTracked: raw.totalTracked,
    meta: {
      brand: 'Pulso',
      dateShort: raw.dateShort,
      dateFull: raw.dateFull,
      cutoff: raw.cutoff,
      sessionTag: raw.sessionTag,
      statusLabel: 'Telemetría en vivo',
      tensionScore: 68,
      headline,
      subheadline: `Actualizado automáticamente con ${raw.liveCount}/${raw.totalTracked} activos en vivo (Yahoo Finance, CoinGecko, BCE).`,
      catalystAssetId: liveAnoms[0]?.id || 'us10y',
      causalChain: [],
      countdowns: DOSSIER_META.countdowns,
    },
    assets,
    ibexMovers: raw.ibexMovers && raw.ibexMovers.length >= 3 ? raw.ibexMovers : IBEX_MOVERS,
    btcPredictionBands: BTC_PREDICTION_BANDS,
    euGasReserves: EU_GAS_RESERVES,
    anomalyStories,
    newsItems,
    sectorImpacts: SECTOR_IMPACTS,
    horizonScenarios: HORIZON_SCENARIOS,
  }

  return computeDerivedSnapshotFields(draft)
}

export const LIVE_SNAPSHOT: DossierSnapshot = buildLiveSnapshot()
