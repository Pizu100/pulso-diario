import React, { useState } from 'react'
import {
  ArrowDownRight,
  ArrowLeftRight,
  ArrowRight,
  ArrowUpDown,
  ArrowUpRight,
  Calendar,
  ChevronDown,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  Zap,
} from 'lucide-react'
import type { DossierSnapshot, HorizonKey, HorizonScenario } from '../data/dossierData'
import { JargonText } from './JargonText'
import { RingMetric } from './RingMetric'

interface HorizontesViewProps {
  snapshot: DossierSnapshot
  showNotes: boolean
  onSelectAsset: (assetId: string) => void
  isDesktopWide: boolean
}

type HorizonFilter = 'todos' | HorizonKey

const BIAS_CONFIG: Record<
  HorizonScenario['bias'],
  {
    badge: string
    glow: string
    iconBg: string
    icon: React.ComponentType<{ className?: string }>
  }
> = {
  bajista: {
    badge: 'bg-rose-500/14 text-rose-700 dark:text-rose-200 border-rose-500/28',
    glow: 'glow-rose',
    iconBg: 'from-rose-500 to-orange-400',
    icon: ArrowDownRight,
  },
  alcista: {
    badge: 'bg-emerald-500/14 text-emerald-800 dark:text-emerald-200 border-emerald-500/28',
    glow: 'glow-emerald',
    iconBg: 'from-emerald-500 to-teal-400',
    icon: ArrowUpRight,
  },
  volatilidad: {
    badge: 'bg-amber-500/14 text-amber-800 dark:text-amber-200 border-amber-500/28',
    glow: 'glow-amber',
    iconBg: 'from-amber-500 to-rose-400',
    icon: ArrowUpDown,
  },
  rango: {
    badge: 'bg-slate-500/12 text-slate-700 dark:text-slate-200 border-slate-400/28',
    glow: '',
    iconBg: 'from-slate-500 to-slate-400',
    icon: ArrowLeftRight,
  },
  rotacion: {
    badge: 'bg-indigo-500/14 text-indigo-700 dark:text-indigo-200 border-indigo-500/28',
    glow: 'glow-cyan',
    iconBg: 'from-sky-500 to-indigo-500',
    icon: RefreshCw,
  },
}

const SHORT_TERM_FILTERS: { id: HorizonFilter; label: string }[] = [
  { id: 'todos', label: 'Todos' },
  { id: 'hoy', label: 'Hoy' },
  { id: 'semanal', label: 'Semanal' },
  { id: '1y', label: '1 año' },
]

const LONG_TERM_FILTERS: { id: HorizonKey; label: string }[] = [
  { id: '2y', label: '2 años' },
  { id: '5y', label: '5 años' },
  { id: '10y', label: '10 años' },
]

export const HorizontesView: React.FC<HorizontesViewProps> = ({
  snapshot,
  showNotes,
  onSelectAsset,
  isDesktopWide,
}) => {
  const [filter, setFilter] = useState<HorizonFilter>('todos')
  const [expandedId, setExpandedId] = useState<string | null>(null)

  const scenarios = snapshot.horizonScenarios
  const visible =
    filter === 'todos' ? scenarios : scenarios.filter((s) => s.horizon === filter)

  return (
    <div className="space-y-4 px-3 pb-4 pt-3">
      {/* Header + Multi-horizon Selector */}
      <section className="space-y-3">
        <div className="px-0.5">
          <span className="font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.09em] text-sky-600 dark:text-sky-400">
            Corto → Largo plazo · {scenarios.length} tesis
          </span>
          <h1 className="font-display text-[21px] font-bold leading-tight text-[#0F172A] dark:text-white">
            Horizontes de inversión
          </h1>
        </div>

        <div className="glass-card space-y-2 rounded-2xl p-2.5">
          <div className="grid grid-cols-4 gap-1.5">
            {SHORT_TERM_FILTERS.map((t) => {
              const active = filter === t.id
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setFilter(t.id)}
                  className={`h-8 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'border-sky-500/40 bg-white text-slate-900 shadow-sm dark:border-white/[0.2] dark:bg-white/[0.15] dark:text-white'
                      : 'border-transparent bg-slate-200/45 text-slate-600 hover:bg-slate-200/80 dark:bg-white/[0.04] dark:text-slate-300 dark:hover:bg-white/[0.08]'
                  }`}
                >
                  {t.label}
                </button>
              )
            })}
          </div>

          <div className="flex items-center gap-1.5 border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
            <span className="shrink-0 px-1 font-mono-num text-[9px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              Inversión
            </span>
            <div className="grid flex-1 grid-cols-3 gap-1.5">
              {LONG_TERM_FILTERS.map((t) => {
                const active = filter === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilter(t.id)}
                    className={`h-8 rounded-xl border text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'border-emerald-500/45 bg-emerald-500/20 text-emerald-900 shadow-sm dark:border-emerald-400/45 dark:bg-emerald-400/22 dark:text-white'
                        : 'border-emerald-500/18 bg-emerald-500/[0.06] text-emerald-800 hover:bg-emerald-500/[0.12] dark:border-emerald-400/18 dark:bg-emerald-500/[0.06] dark:text-emerald-200'
                    }`}
                  >
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>
        </div>
      </section>

      {/* Airy Scenario Cards */}
      <div className={isDesktopWide ? 'grid grid-cols-2 gap-3.5 items-start' : 'space-y-3.5'}>
        {visible.map((sc) => {
          const cfg = BIAS_CONFIG[sc.bias]
          const BiasIcon = cfg.icon
          const isOpen = expandedId === sc.id

          return (
            <article key={sc.id} className={`glass-card ${cfg.glow} rounded-2xl p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <span
                    className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cfg.iconBg} text-white shadow-sm`}
                  >
                    <BiasIcon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="inline-flex items-center gap-1 font-mono-num text-[9.5px] font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        <Calendar className="h-2.5 w-2.5 shrink-0" />
                        {sc.horizonLabel}
                      </span>
                      {sc.isLongTermModel && (
                        <span className="inline-flex items-center gap-0.5 rounded-full border border-emerald-500/28 bg-emerald-500/12 px-1.5 py-[1px] font-mono-num text-[8px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                          <Sparkles className="h-2 w-2" />
                          Largo plazo
                        </span>
                      )}
                    </div>
                    <h2 className="mt-0.5 font-display text-[16.5px] font-bold leading-snug text-[#0F172A] dark:text-white">
                      {sc.focusTitle}
                    </h2>
                  </div>
                </div>
                {sc.isLongTermModel && sc.gauge ? (
                  <RingMetric
                    value={sc.gauge.currentPct}
                    size={44}
                    strokeWidth={4.5}
                    color={sc.bias === 'rotacion' ? 'cyan' : 'emerald'}
                    centerText={`${sc.gauge.currentPct}`}
                  />
                ) : (
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 font-mono-num text-[9px] font-semibold uppercase tracking-wide ${cfg.badge}`}
                  >
                    {sc.biasLabel}
                  </span>
                )}
              </div>

              <JargonText
                text={sc.vector}
                showNotes={showNotes}
                as="p"
                className="mt-3 text-[13px] leading-[1.52] text-slate-700 dark:text-slate-200"
              />

              {sc.gauge && (
                <div className="mt-3.5 rounded-2xl bg-slate-100/80 p-3.5 dark:bg-black/30">
                  <div className="mb-2.5 flex items-center justify-between gap-2 font-mono-num text-[10.5px]">
                    <span className="font-bold text-[#0F172A] dark:text-white">
                      {sc.gauge.currentLabel}
                    </span>
                    <span className="rounded-md bg-rose-500/16 px-2 py-[2px] font-semibold text-rose-700 dark:text-rose-200">
                      {sc.gauge.triggerLabel}
                    </span>
                  </div>

                  <div className="relative h-3 w-full rounded-full bg-slate-200 dark:bg-white/[0.09]">
                    <div
                      className="absolute bottom-0 top-0 rounded-full bg-rose-500/30 dark:bg-rose-500/35"
                      style={
                        sc.gauge.dangerSide === 'right'
                          ? { left: `${sc.gauge.triggerPct}%`, right: 0 }
                          : { left: 0, width: `${sc.gauge.triggerPct}%` }
                      }
                    />
                    <div
                      className="absolute bottom-0 top-0 bg-gradient-to-r from-sky-400/55 to-indigo-500/55"
                      style={{
                        left: `${Math.min(sc.gauge.currentPct, sc.gauge.triggerPct)}%`,
                        width: `${Math.abs(sc.gauge.triggerPct - sc.gauge.currentPct)}%`,
                      }}
                    />
                    <span
                      className="absolute -top-[3px] h-[18px] w-[2.5px] -translate-x-1/2 rounded-full bg-rose-500"
                      style={{
                        left: `${sc.gauge.triggerPct}%`,
                        boxShadow: '0 0 8px #FB7185',
                      }}
                    />
                    <span
                      className="absolute top-1/2 h-[14px] w-[14px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-sky-500 dark:border-[#0B1020] dark:bg-sky-400"
                      style={{
                        left: `${sc.gauge.currentPct}%`,
                        boxShadow: '0 0 10px #38BDF8',
                      }}
                    />
                  </div>

                  <div className="mt-2 flex items-center justify-between font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
                    <span>{sc.gauge.minLabel}</span>
                    <span>{sc.gauge.maxLabel}</span>
                  </div>
                  <div className="mt-1.5 text-center font-mono-num text-[10.5px] font-medium text-sky-700 dark:text-sky-300">
                    {sc.gauge.statusNote}
                  </div>
                </div>
              )}

              <div className="mt-3.5 space-y-2.5">
                <div className="flex items-center gap-2 rounded-xl bg-amber-500/[0.08] px-3 py-2 text-[11.5px] text-slate-700 dark:bg-amber-500/[0.07] dark:text-slate-200">
                  <Zap className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-300" />
                  <span className="truncate font-medium">{sc.catalystShort}</span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1.5">
                    {sc.focusAssetIds.map((aid) => {
                      const asset = snapshot.assets.find((a) => a.id === aid)
                      if (!asset) return null
                      return (
                        <button
                          key={aid}
                          type="button"
                          onClick={() => onSelectAsset(aid)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-300/60 bg-white/60 px-2 py-0.5 font-mono-num text-[10px] font-semibold text-slate-700 hover:border-sky-400/50 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-200 cursor-pointer"
                        >
                          {asset.ticker}
                          <ArrowRight className="h-2.5 w-2.5 opacity-60" />
                        </button>
                      )
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => setExpandedId(isOpen ? null : sc.id)}
                    aria-expanded={isOpen}
                    className="inline-flex shrink-0 items-center gap-1 rounded-xl border border-slate-300/65 bg-white/70 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition-colors hover:bg-white dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.1] cursor-pointer whitespace-nowrap"
                  >
                    <span>{isOpen ? 'Ocultar' : 'Detalles'}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </div>

                {isOpen && (
                  <div className="animate-note-reveal space-y-3 rounded-2xl border border-slate-200/80 bg-white/70 p-3.5 text-[12px] leading-[1.5] dark:border-white/[0.08] dark:bg-black/30">
                    <div>
                      <div className="mb-1 flex items-center gap-1.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                        <Zap className="h-3.5 w-3.5" />
                        Catalizador completo
                      </div>
                      <JargonText
                        text={sc.catalyst}
                        showNotes={showNotes}
                        as="p"
                        className="text-slate-700 dark:text-slate-200"
                      />
                    </div>

                    <div className="border-t border-slate-200/70 pt-3 dark:border-white/[0.07]">
                      <div className="mb-1.5 flex items-center gap-1.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                        <ShieldAlert className="h-3.5 w-3.5" />
                        Qué invalidaría esta tesis
                      </div>
                      <ul className="space-y-1.5 text-slate-700 dark:text-slate-200">
                        {sc.invalidationBullets.map((b, idx) => (
                          <li key={idx} className="flex gap-2">
                            <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-rose-500 dark:bg-rose-400" />
                            <JargonText text={b} showNotes={showNotes} as="span" />
                          </li>
                        ))}
                      </ul>
                    </div>

                    {sc.isLongTermModel && (
                      <p className="border-t border-slate-200/70 pt-2.5 text-[10.5px] italic text-slate-500 dark:border-white/[0.07] dark:text-slate-400">
                        Escenario estructural de largo plazo orientado a inversión (separado del ruido diario).
                      </p>
                    )}
                  </div>
                )}
              </div>
            </article>
          )
        })}
      </div>

      <p className="px-2 text-center text-[10.5px] text-slate-500 dark:text-slate-400">
        Análisis informativo de estructura de mercado. No constituye asesoramiento financiero.
      </p>
    </div>
  )
}
