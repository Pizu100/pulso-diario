import React from 'react'
import type { LevelRegime } from '../data/dossierData'

interface RangeGaugeProps {
  position: number // 0 to 100
  regime?: LevelRegime
  compact?: boolean
  showLabels?: boolean
  leftLabel?: string
  rightLabel?: string
}

const REGIME_LABELS: Record<LevelRegime, string> = {
  muy_bajo: 'Muy bajo',
  bajo: 'Bajo',
  medio: 'Medio',
  medio_alto: 'Medio-alto',
  alto: 'Alto',
  extremo: 'Extremo',
}

function getOrbColor(regime?: LevelRegime, position = 50): string {
  if (regime === 'extremo' || regime === 'muy_bajo') return '#FB7185'
  if (regime === 'alto' || position >= 78) return '#FBBF24'
  if (regime === 'bajo' || position <= 25) return '#38BDF8'
  return '#34D399'
}

function getBadgeClasses(regime?: LevelRegime): string {
  if (regime === 'extremo' || regime === 'muy_bajo') {
    return 'text-rose-700 bg-rose-500/12 border-rose-500/28 dark:text-rose-300 dark:bg-rose-400/12 dark:border-rose-400/30'
  }
  if (regime === 'alto' || regime === 'medio_alto') {
    return 'text-amber-800 bg-amber-500/12 border-amber-500/28 dark:text-amber-300 dark:bg-amber-400/12 dark:border-amber-400/30'
  }
  if (regime === 'bajo') {
    return 'text-sky-700 bg-sky-500/12 border-sky-500/28 dark:text-sky-300 dark:bg-sky-400/12 dark:border-sky-400/30'
  }
  return 'text-emerald-700 bg-emerald-500/12 border-emerald-500/28 dark:text-emerald-300 dark:bg-emerald-400/12 dark:border-emerald-400/30'
}

export const RangeGauge: React.FC<RangeGaugeProps> = ({
  position,
  regime = 'medio',
  compact = false,
  showLabels = false,
  leftLabel = 'Bajo',
  rightLabel = 'Alto',
}) => {
  const clamped = Math.max(5, Math.min(95, position))
  const orb = getOrbColor(regime, clamped)

  return (
    <div className="w-full">
      <div className="mb-1 flex items-center justify-between gap-2">
        <span className="font-mono-num text-[9.5px] uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
          Rango
        </span>
        <span
          className={`inline-flex items-center rounded-full border px-1.5 py-[1px] font-mono-num text-[9px] font-semibold uppercase tracking-wide ${getBadgeClasses(
            regime,
          )}`}
        >
          {REGIME_LABELS[regime]}
        </span>
      </div>
      <div
        className={`relative w-full rounded-full bg-slate-200/80 dark:bg-white/[0.09] ${
          compact ? 'h-[5px]' : 'h-[6px]'
        }`}
        aria-label={`Nivel ${REGIME_LABELS[regime]} (${position}%)`}
      >
        <div
          className="absolute inset-0 rounded-full opacity-80"
          style={{
            background:
              'linear-gradient(90deg, #38BDF8 0%, #34D399 42%, #FBBF24 72%, #FB7185 100%)',
          }}
        />
        {/* Segmented dividers */}
        <span className="absolute left-1/3 top-0 bottom-0 w-[1.5px] bg-white/80 dark:bg-[#0B1020]/90" />
        <span className="absolute left-2/3 top-0 bottom-0 w-[1.5px] bg-white/80 dark:bg-[#0B1020]/90" />
        {/* Luminous orb */}
        <span
          className={`absolute top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white dark:border-[#0B1020] ${
            compact ? 'h-[11px] w-[11px]' : 'h-[13px] w-[13px]'
          }`}
          style={{
            left: `${clamped}%`,
            backgroundColor: orb,
            boxShadow: `0 0 10px ${orb}`,
          }}
        />
      </div>
      {showLabels && (
        <div className="mt-1 flex justify-between font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
          <span>{leftLabel}</span>
          <span>Medio</span>
          <span>{rightLabel}</span>
        </div>
      )}
    </div>
  )
}
