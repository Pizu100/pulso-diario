import React, { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Flame,
  Landmark,
  Send,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Wallet,
  X,
} from 'lucide-react'
import type {
  AssetItem,
  DossierSnapshot,
  MovementRegime,
  Sentiment,
} from '../data/dossierData'
import { answerAssetQuestion, getSuggestedQuestions } from '../utils/causalQa'
import { JargonText } from './JargonText'
import { RadialGauge } from './RadialGauge'
import { Sparkline } from './Sparkline'

interface CausalSheetProps {
  asset: AssetItem | null
  snapshot: DossierSnapshot
  onClose: () => void
  onSelectAsset: (assetId: string) => void
  showNotes: boolean
  isDesktopWide: boolean
}

function getMovementBars(regime: MovementRegime): {
  active: number
  color: string
  badge: string
  short: string
} {
  switch (regime) {
    case 'ruptura_alza':
      return { active: 5, color: 'bg-rose-500 shadow-[0_0_8px_#FB7185]', badge: 'text-rose-600 dark:text-rose-300', short: 'RUPTURA ↑' }
    case 'desplome':
    case 'caida_fuerte':
      return { active: 5, color: 'bg-rose-500 shadow-[0_0_8px_#FB7185]', badge: 'text-rose-600 dark:text-rose-300', short: 'BRUSCA ↓' }
    case 'presion_bajista':
      return { active: 4, color: 'bg-amber-500 shadow-[0_0_8px_#FBBF24]', badge: 'text-amber-700 dark:text-amber-300', short: 'PRESIÓN ↓' }
    case 'repunte':
      return { active: 3, color: 'bg-emerald-500 shadow-[0_0_8px_#34D399]', badge: 'text-emerald-700 dark:text-emerald-300', short: 'AVANCE ↑' }
    case 'en_rango':
      return { active: 2, color: 'bg-sky-500 shadow-[0_0_6px_#38BDF8]', badge: 'text-sky-700 dark:text-sky-300', short: 'EN RANGO' }
    default:
      return { active: 1, color: 'bg-slate-400', badge: 'text-slate-600 dark:text-slate-300', short: 'CALMA' }
  }
}

function sentimentMeta(s: Sentiment): {
  pill: string
  pillText: string
  card: string
  iconWrap: string
} {
  switch (s) {
    case 'positivo':
      return {
        pill: 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-200',
        pillText: '↑ FAVOR',
        card: 'border-emerald-500/25 bg-emerald-500/[0.06] dark:bg-emerald-500/[0.07]',
        iconWrap: 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-300',
      }
    case 'negativo':
      return {
        pill: 'bg-rose-500/18 text-rose-700 dark:text-rose-200',
        pillText: '↓ PRESIÓN',
        card: 'border-rose-500/25 bg-rose-500/[0.06] dark:bg-rose-500/[0.07]',
        iconWrap: 'bg-rose-500/18 text-rose-700 dark:text-rose-300',
      }
    case 'alerta':
      return {
        pill: 'bg-amber-500/20 text-amber-800 dark:text-amber-200',
        pillText: '⚠ ALERTA',
        card: 'border-amber-500/28 bg-amber-500/[0.07] dark:bg-amber-500/[0.07]',
        iconWrap: 'bg-amber-500/20 text-amber-700 dark:text-amber-300',
      }
    default:
      return {
        pill: 'bg-sky-500/15 text-sky-800 dark:text-sky-200',
        pillText: '↔ MIXTO',
        card: 'border-slate-300/60 bg-white/60 dark:border-white/[0.09] dark:bg-white/[0.04]',
        iconWrap: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
      }
  }
}

interface QaItem {
  q: string
  a: string
}

export const CausalSheet: React.FC<CausalSheetProps> = ({
  asset,
  snapshot,
  onClose,
  onSelectAsset,
  showNotes,
  isDesktopWide,
}) => {
  const bodyRef = useRef<HTMLDivElement>(null)
  const [qaInput, setQaInput] = useState('')
  const [qaHistory, setQaHistory] = useState<QaItem[]>([])

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0
    }
    setQaHistory([])
    setQaInput('')
  }, [asset?.id])

  if (!asset) return null

  const { causal } = asset
  const pulse = getMovementBars(asset.movementRegime)
  const levelPos = typeof asset.levelPosition === 'number' ? asset.levelPosition : 50
  const suggestions = getSuggestedQuestions(asset)

  const handleAsk = (question: string) => {
    const trimmed = question.trim()
    if (!trimmed) return
    const answer = answerAssetQuestion(asset, trimmed, snapshot)
    setQaHistory((prev) => [{ q: trimmed, a: answer }, ...prev.slice(0, 3)])
    setQaInput('')
  }

  const impactTiles = [
    { key: 'gov', title: 'Gobiernos / BC', icon: Landmark, data: causal.impacts.gobiernos },
    { key: 'fav', title: 'A favor', icon: TrendingUp, data: causal.impacts.sectoresFavor },
    { key: 'pres', title: 'En contra', icon: TrendingDown, data: causal.impacts.sectoresPresion },
    { key: 'real', title: 'Tu bolsillo', icon: Wallet, data: causal.impacts.bolsillo },
  ]

  return (
    <div
      className="absolute inset-0 z-40 flex flex-col justify-end md:items-end"
      role="dialog"
      aria-modal="true"
      aria-label={`Implicaciones de ${asset.name}`}
    >
      <button
        type="button"
        aria-label="Cerrar ficha"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-[#03050C]/65 backdrop-blur-[5px] cursor-pointer"
      />

      <div
        className={
          isDesktopWide
            ? 'animate-drawer-left glass-card-elevated relative z-10 flex h-full w-full max-w-[470px] flex-col rounded-l-[24px] border-r-0'
            : 'animate-sheet-up glass-card-elevated relative z-10 flex max-h-[91%] w-full flex-col rounded-t-[28px] border-b-0 border-x-0'
        }
      >
        <div
          className="pointer-events-none absolute inset-x-10 top-0 h-[1.5px] rounded-full opacity-75"
          style={{
            background:
              'linear-gradient(90deg, transparent 0%, #38BDF8 35%, #818CF8 65%, transparent 100%)',
          }}
        />

        {!isDesktopWide && (
          <div className="flex shrink-0 justify-center pb-1 pt-2.5">
            <span className="h-1 w-11 rounded-full bg-slate-300 dark:bg-white/[0.22]" />
          </div>
        )}

        {/* Header */}
        <div className="flex shrink-0 items-start justify-between gap-3 border-b border-slate-200/80 px-4 pb-3 pt-2 dark:border-white/[0.08]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="rounded-md bg-gradient-to-r from-sky-500 to-indigo-600 px-2 py-0.5 font-mono-num text-[10px] font-bold uppercase tracking-wide text-white shadow-sm">
                {asset.ticker}
              </span>
              {causal.isTrapOrDivergence && (
                <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/18 px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">
                  <AlertTriangle className="h-2.5 w-2.5" />
                  Trampa / Divergencia
                </span>
              )}
              {asset.isAnomaly && !causal.isTrapOrDivergence && (
                <span className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/16 px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase tracking-wide text-rose-700 dark:text-rose-200">
                  <Flame className="h-2.5 w-2.5" />
                  {asset.anomalyLabel || 'Anomalía'}
                </span>
              )}
            </div>
            <h2 className="mt-1 font-display text-[19px] font-bold leading-tight text-[#0F172A] dark:text-white">
              {asset.name}
            </h2>
            {asset.secondaryPrice && (
              <p className="mt-0.5 font-mono-num text-[10px] text-slate-500 dark:text-slate-400">
                {asset.secondaryPrice}
              </p>
            )}
          </div>

          <div className="flex shrink-0 items-start gap-2">
            <div className="text-right">
              <div className="font-display text-[22px] font-bold leading-none text-[#0F172A] dark:text-white">
                {asset.price}
              </div>
              {asset.unit && (
                <div className="mt-0.5 font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
                  {asset.unit}
                </div>
              )}
              {asset.delta && (
                <div className="mt-1 inline-flex rounded-md bg-sky-500/15 px-1.5 py-[1px] font-mono-num text-[10px] font-semibold text-sky-700 dark:text-sky-300">
                  {asset.delta}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel causal"
              className="rounded-full border border-slate-300/70 bg-white/80 p-1.5 text-slate-600 hover:text-slate-900 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-300 dark:hover:text-white cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Scrollable Body */}
        <div
          ref={bodyRef}
          className="custom-scroll flex-1 space-y-3.5 overflow-y-auto px-4 py-3.5"
        >
          {/* DUAL INSTRUMENT PANEL */}
          <section className="grid grid-cols-2 gap-2.5">
            <div className="glass-card flex flex-col items-center justify-between rounded-2xl p-2.5 text-center">
              <span className="font-mono-num text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                1. Nivel actual
              </span>
              <div className="mt-1">
                <RadialGauge
                  value={levelPos}
                  displayValue={`${Math.round(levelPos)}`}
                  sublabel="percentil"
                  label={causal.levelLabel.split('·')[0].trim()}
                  size="sm"
                  zones={asset.id === 'eurusd' ? 'oversold' : 'level'}
                />
              </div>
              <JargonText
                text={causal.levelSummary}
                showNotes={showNotes}
                as="p"
                className="mt-2 text-left text-[10.5px] leading-[1.38] text-slate-600 dark:text-slate-300"
              />
            </div>

            <div className="glass-card flex flex-col justify-between rounded-2xl p-2.5">
              <div className="text-center">
                <span className="font-mono-num text-[9px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  2. Fuerza hoy
                </span>
                <div className="mt-3 flex h-10 items-end justify-center gap-1.5">
                  {[1, 2, 3, 4, 5].map((bar) => (
                    <span
                      key={bar}
                      className={`w-2.5 rounded-full transition-all ${
                        bar <= pulse.active
                          ? pulse.color
                          : 'bg-slate-200 dark:bg-white/[0.09]'
                      }`}
                      style={{ height: `${28 + bar * 14}%` }}
                    />
                  ))}
                </div>
                <div className={`mt-2 font-display text-[14px] font-bold ${pulse.badge}`}>
                  {pulse.short}
                </div>
                {asset.sparkline && (
                  <div className="mt-1.5 flex justify-center">
                    <Sparkline
                      data={asset.sparkline}
                      direction={asset.deltaDirection}
                      alertTone={asset.id === 'us10y' || asset.id === 'ttf'}
                      width={96}
                      height={22}
                    />
                  </div>
                )}
              </div>
              <JargonText
                text={causal.movementSummary}
                showNotes={showNotes}
                as="p"
                className="mt-2 text-[10.5px] leading-[1.38] text-slate-600 dark:text-slate-300"
              />
            </div>
          </section>

          {/* 2x2 IMPACT BENTO GRID */}
          <section>
            <div className="mb-2 px-0.5 font-mono-num text-[10px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
              Efecto dominó · ¿qué implica?
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {impactTiles.map(({ key, title, icon: Icon, data }) => {
                const meta = sentimentMeta(data.sentiment)
                return (
                  <div key={key} className={`rounded-2xl border p-3 ${meta.card}`}>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex h-7 w-7 items-center justify-center rounded-lg ${meta.iconWrap}`}>
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <span className="font-display text-[13px] font-bold text-[#0F172A] dark:text-white">
                          {title}
                        </span>
                      </div>
                      <span className={`rounded-full px-1.5 py-[1px] font-mono-num text-[8.5px] font-bold ${meta.pill}`}>
                        {meta.pillText}
                      </span>
                    </div>
                    <JargonText
                      text={data.text}
                      showNotes={showNotes}
                      as="p"
                      className="text-[11.5px] leading-[1.42] text-slate-700 dark:text-slate-200"
                    />
                  </div>
                )
              })}
            </div>
          </section>

          {/* REGLA DE LIBRO vs MATIZ HOY */}
          <section
            className={`glass-card overflow-hidden rounded-2xl ${
              causal.isTrapOrDivergence ? 'glow-amber' : 'glow-cyan'
            }`}
          >
            <div className="flex items-center gap-1.5 border-b border-slate-200/70 bg-sky-500/[0.08] px-3.5 py-2 font-mono-num text-[9.5px] font-bold uppercase tracking-wider text-sky-800 dark:border-white/[0.07] dark:bg-sky-400/[0.08] dark:text-sky-200">
              <BookOpen className="h-3.5 w-3.5" />
              Regla de libro vs. qué cambia hoy
            </div>
            <div className="grid grid-cols-1 gap-2.5 p-3">
              <div className="rounded-xl bg-slate-100/80 p-2.5 dark:bg-black/25">
                <div className="font-mono-num text-[9px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Mecánica general
                </div>
                <JargonText
                  text={causal.generalRule}
                  showNotes={showNotes}
                  as="p"
                  className="mt-1 text-[11.5px] leading-[1.45] text-slate-700 dark:text-slate-300"
                />
              </div>

              <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.08] p-2.5 dark:border-amber-400/25 dark:bg-amber-400/[0.08]">
                <div className="flex items-center gap-1 font-mono-num text-[9px] font-bold uppercase tracking-wider text-amber-800 dark:text-amber-300">
                  {causal.isTrapOrDivergence && <AlertTriangle className="h-3 w-3" />}
                  Contexto hoy ({snapshot.meta.dateShort})
                </div>
                <JargonText
                  text={causal.todayNuance}
                  showNotes={showNotes}
                  as="p"
                  className="mt-1 text-[11.5px] leading-[1.45] text-[#0F172A] dark:text-white"
                />
              </div>
            </div>
          </section>

          {/* FUNCTIONAL CONTEXTUAL Q&A */}
          <section className="glass-card rounded-2xl p-3">
            <div className="mb-2 flex items-center gap-1.5 font-mono-num text-[9.5px] font-bold uppercase tracking-[0.08em] text-sky-700 dark:text-sky-300">
              <Sparkles className="h-3.5 w-3.5" />
              Consulta rápida sobre {asset.ticker}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {suggestions.map((s) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => handleAsk(s.question)}
                  className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2.5 py-1 text-[10.5px] font-semibold text-sky-800 transition-colors hover:bg-sky-500/18 dark:border-sky-400/28 dark:bg-sky-400/12 dark:text-sky-200 cursor-pointer"
                >
                  {s.label}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault()
                handleAsk(qaInput)
              }}
              className="mt-2.5 flex items-center gap-1.5"
            >
              <input
                type="text"
                value={qaInput}
                onChange={(e) => setQaInput(e.target.value)}
                placeholder="Pregunta sobre tipos, sectores, bolsillo…"
                className="min-w-0 flex-1 rounded-xl border border-slate-300/70 bg-white/80 px-3 py-2 text-[12px] text-slate-800 outline-none focus:border-sky-500 dark:border-white/[0.1] dark:bg-black/35 dark:text-white"
              />
              <button
                type="submit"
                aria-label="Enviar pregunta"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-sm cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>

            {qaHistory.length > 0 && (
              <div className="mt-2.5 space-y-2">
                {qaHistory.map((item, idx) => (
                  <div
                    key={idx}
                    className="animate-note-reveal rounded-xl border border-sky-500/20 bg-white/75 p-2.5 text-[11.5px] leading-[1.45] dark:border-sky-400/20 dark:bg-black/35"
                  >
                    <div className="font-semibold text-sky-800 dark:text-sky-200">
                      {item.q}
                    </div>
                    <p className="mt-1 whitespace-pre-line text-slate-700 dark:text-slate-200">
                      {item.a}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Connected Assets */}
          {causal.relatedAssetIds.length > 0 && (
            <section>
              <div className="mb-1.5 font-mono-num text-[9.5px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                Cadena conectada (saltar)
              </div>
              <div className="flex flex-wrap gap-1.5">
                {causal.relatedAssetIds.map((rid) => {
                  const rel = snapshot.assets.find((a) => a.id === rid)
                  if (!rel) return null
                  return (
                    <button
                      key={rid}
                      type="button"
                      onClick={() => onSelectAsset(rid)}
                      className="glass-card inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#0F172A] transition-colors hover:border-sky-400/50 dark:text-white cursor-pointer"
                    >
                      <span className="font-mono-num text-[10.5px]">{rel.ticker}</span>
                      <span className="font-mono-num text-[10px] font-normal text-slate-500 dark:text-slate-400">
                        {rel.price}
                      </span>
                      <ArrowRight className="h-3 w-3 text-sky-500 dark:text-sky-300" />
                    </button>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  )
}
