export interface GlossaryEntry {
  id: string
  term: string
  aliases?: string[]
  shortDef: string
  inPractice: string
}

export const JARGON_GLOSSARY: GlossaryEntry[] = [
  {
    id: 'us-10y',
    term: 'US 10Y',
    aliases: ['US 10Y', 'bono EE. UU. a 10 años'],
    shortDef:
      'Es la rentabilidad anual que paga el Gobierno de EE. UU. por prestarle dinero a 10 años. Funciona como el «precio base del dinero» en todo el planeta.',
    inPractice:
      'Cuando sube al 5,10%, encarece hipotecas y préstamos y resta atractivo a activos que no pagan cupón (oro, Bitcoin) o que prometen beneficios lejanos (tecnológicas).',
  },
  {
    id: 'actas-fomc',
    term: 'Actas del FOMC',
    aliases: ['Actas del FOMC', 'Actas de la Fed', 'Actas'],
    shortDef:
      'Resumen detallado de lo que discutieron los miembros de la Reserva Federal (FOMC) en su última reunión sobre tipos de interés e inflación.',
    inPractice:
      'Aunque el voto ya se conoce, el tono exacto (qué preocupó más, si hubo dudas o consenso) suele mover fuerte al dólar, bonos y bolsas.',
  },
  {
    id: 'dot-plot',
    term: 'dot plot',
    aliases: ['dot plot', 'mediana dot plot'],
    shortDef:
      'Gráfico de puntos donde cada miembro de la Fed marca de forma anónima dónde cree que estarán los tipos de interés en los próximos años.',
    inPractice:
      'Una mediana de 4,625% para 2027 indica que el mercado debe prepararse para tipos altos durante más tiempo del que muchos deseaban.',
  },
  {
    id: 'hy-oas',
    term: 'HY OAS',
    aliases: ['HY OAS'],
    shortDef:
      'Prima extra (en puntos básicos) que pagan las empresas más arriesgadas («High Yield» o bono basura) por encima de un bono seguro del Tesoro.',
    inPractice:
      'A 345 pb el estrés es contenido. Si supera los 400 pb, significa que los inversores exigen más interés por miedo a impagos.',
  },
  {
    id: 'ig-oas',
    term: 'IG OAS',
    aliases: ['IG OAS', 'oferta IG'],
    shortDef:
      'Diferencial extra que pagan las empresas solventes («Investment Grade») frente a la deuda pública del mismo plazo.',
    inPractice:
      'Con 86 pb la deuda corporativa de calidad está tranquila, aunque una avalancha de emisiones en enero (~220.000 M USD) puede presionar este nivel al alza.',
  },
  {
    id: 'pb',
    term: 'pb',
    aliases: ['pb'],
    shortDef:
      'Puntos básicos: 1 pb equivale a 0,01%. Así, 100 pb son exactamente 1 punto porcentual (1,00%).',
    inPractice:
      'Se usa en bonos y tipos porque los cambios pequeños importan mucho (por ejemplo, pasar de 345 pb a 400 pb es un salto del +0,55%).',
  },
  {
    id: 'short-squeeze',
    term: 'short squeeze',
    aliases: ['short squeeze'],
    shortDef:
      'Rebote violento al alza provocado cuando demasiados inversores están apostando a la baja («en corto») y tienen que recomprar de golpe para frenar pérdidas.',
    inPractice:
      'Si el EUR/USD gira al alza sobre 1,0720, quienes apostaron contra el euro se ven forzados a comprar euros, acelerando la subida.',
  },
  {
    id: 'hawkish',
    term: 'hawkish',
    aliases: ['hawkish'],
    shortDef:
      'Tono «halcón» o restrictivo de un banco central: prioridad absoluta a frenar la inflación, manteniendo o subiendo tipos de interés.',
    inPractice:
      'Suele fortalecer al dólar y empujar al alza los rendimientos de bonos, presionando a bolsas de crecimiento, oro y cripto.',
  },
  {
    id: 'dovish',
    term: 'dovish',
    aliases: ['dovish'],
    shortDef:
      'Tono «paloma» o flexible de un banco central: más dispuesto a pausar o bajar tipos para proteger el empleo y la economía.',
    inPractice:
      'Actúa como viento de cola para bolsas, tecnológicas, oro y divisas distintas del dólar (como el euro).',
  },
  {
    id: 'window-dressing',
    term: 'window dressing',
    aliases: ['window dressing'],
    shortDef:
      '«Maquillaje de cartera» de fin de año: los gestores venden perdedores y compran valores ganadores para que su foto final del ejercicio luzca mejor.',
    inPractice:
      'Puede sostener artificialmente a los índices en los últimos días de diciembre aunque el contexto de tipos esté tenso.',
  },
  {
    id: 'whipsaw',
    term: 'whipsaw',
    aliases: ['whipsaw'],
    shortDef:
      'Movimiento brusco de ida y vuelta en el precio que primero rompe en una dirección y luego revierte con la misma violencia.',
    inPractice:
      'Muy típico con poco volumen navideño justo antes y después de eventos clave como las Actas de la Fed.',
  },
  {
    id: 'carry-corto',
    term: 'carry corto',
    aliases: ['carry corto'],
    shortDef:
      'Estrategia de cobrar intereses atractivos prestando dinero a corto plazo (letras o bonos de vencimiento cercano) con bajo riesgo de precio.',
    inPractice:
      'Con tipos elevados, la renta fija corta paga bien sin exponerse tanto a las sacudidas de los bonos a 10–30 años.',
  },
  {
    id: 'prima-de-plazo',
    term: 'prima de plazo',
    aliases: ['prima de plazo'],
    shortDef:
      'Interés adicional que exigen los inversores por inmovilizar su dinero muchos años (por riesgo de inflación, déficit o incertidumbre futura).',
    inPractice:
      'Si el Tesoro coloca mal sus subastas y el déficit preocupa, la prima de plazo sube y empuja al US 10Y al alza.',
  },
  {
    id: 'gnl',
    term: 'GNL',
    aliases: ['GNL'],
    shortDef:
      'Gas Natural Licuado: gas enfriado a estado líquido para transportarlo en grandes buques metaneros sin depender de gasoductos.',
    inPractice:
      'Es la vía clave de Europa para sustituir gas ruso, pero compite en precio a nivel global con Asia.',
  },
  {
    id: 'cvd-order-flow',
    term: 'CVD / Order Flow',
    aliases: ['CVD', 'Order Flow', 'CVD, Order Flow'],
    shortDef:
      'Métricas de flujo de órdenes en derivados cripto: miden si entran más compras agresivas a mercado o ventas, junto con apalancamiento (Open Interest) y liquidaciones.',
    inPractice:
      'Ayudan a distinguir si una caída se debe a ventas reales o a un barrido temporal de posiciones apalancadas.',
  },
  {
    id: 'sobreventa',
    term: 'sobreventa',
    aliases: ['sobreventa', 'sobreventa semanal', 'sobreventa en gráfico semanal'],
    shortDef:
      'Situación técnica en la que un activo ha caído tanto y tan rápido que empieza a quedar «estirado» respecto a su media reciente.',
    inPractice:
      'No impide que siga bajando un poco más, pero multiplica la probabilidad de un rebote brusco en cuanto aparezca una buena noticia.',
  },
  {
    id: 'invalidacion-estructural',
    term: 'invalidación estructural',
    aliases: ['invalidación estructural', 'invalidación'],
    shortDef:
      'Nivel de precio concreto que, si se cruza y consolida, demuestra que la hipótesis de mercado ya no se cumple.',
    inPractice:
      'Evita engañarse con opiniones: pone una línea numérica clara que obliga a replantear la lectura si el mercado la cruza.',
  },
  {
    id: 'tipo-libre-de-riesgo',
    term: 'tipo libre de riesgo',
    aliases: ['tipo libre de riesgo'],
    shortDef:
      'Rentabilidad que se obtiene prácticamente sin riesgo de impago (normalmente el bono del Tesoro estadounidense).',
    inPractice:
      'Sirve de listón para todo lo demás: si ganar un 5,10% «sin riesgo» es posible, las acciones o el oro tienen que ofrecer mucho más para compensar.',
  },
  {
    id: 'utilities',
    term: 'utilities',
    aliases: ['utilities'],
    shortDef:
      'Empresas de servicios básicos (electricidad, gas, agua) como Iberdrola. Suelen tener mucha deuda y pagar dividendos estables.',
    inPractice:
      'Cuando suben los tipos de los bonos (US 10Y al 5,10%), sus costes financieros pesan más y su dividendo compite peor contra la deuda segura.',
  },
  {
    id: 'condiciones-financieras',
    term: 'condiciones financieras',
    aliases: ['condiciones financieras'],
    shortDef:
      'Mide lo fácil o difícil que resulta financiarse en la economía real teniendo en cuenta tipos, bonos, bolsa y fortaleza del dólar.',
    inPractice:
      'Si se endurecen solas porque los bonos suben, frenan la economía de forma similar a una subida oficial de tipos.',
  },
]

const termLookup = new Map<string, GlossaryEntry>()
for (const entry of JARGON_GLOSSARY) {
  termLookup.set(entry.term.toLowerCase(), entry)
  if (entry.aliases) {
    for (const alias of entry.aliases) {
      termLookup.set(alias.toLowerCase(), entry)
    }
  }
}

export function findGlossaryEntry(rawToken: string): GlossaryEntry | undefined {
  return termLookup.get(rawToken.trim().toLowerCase())
}
