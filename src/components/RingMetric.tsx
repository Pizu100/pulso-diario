import React from 'react'

export type RingColor = 'rose' | 'emerald' | 'amber' | 'cyan' | 'indigo'

interface RingMetricProps {
  value: number // 0 to 100
  targetValue?: number // optional target tick marker (0 to 100)
  size?: number
  strokeWidth?: number
  color?: RingColor
  centerText?: string
  label?: string
  sublabel?: string
}

const COLOR_MAP: Record<RingColor, { stroke: string; glow: string; text: string }> = {
  rose: {
    stroke: '#FB7185',
    glow: 'rgba(251, 113, 133, 0.45)',
    text: 'text-rose-600 dark:text-rose-300',
  },
  emerald: {
    stroke: '#34D399',
    glow: 'rgba(52, 211, 153, 0.42)',
    text: 'text-emerald-700 dark:text-emerald-300',
  },
  amber: {
    stroke: '#FBBF24',
    glow: 'rgba(251, 191, 36, 0.42)',
    text: 'text-amber-700 dark:text-amber-300',
  },
  cyan: {
    stroke: '#38BDF8',
    glow: 'rgba(56, 189, 248, 0.45)',
    text: 'text-sky-700 dark:text-sky-300',
  },
  indigo: {
    stroke: '#818CF8',
    glow: 'rgba(129, 140, 248, 0.45)',
    text: 'text-indigo-700 dark:text-indigo-300',
  },
}

export const RingMetric: React.FC<RingMetricProps> = ({
  value,
  targetValue,
  size = 56,
  strokeWidth = 5.5,
  color = 'cyan',
  centerText,
  label,
  sublabel,
}) => {
  const clamped = Math.max(0, Math.min(100, value))
  const r = (size - strokeWidth * 2) / 2
  const cx = size / 2
  const cy = size / 2
  const circumference = 2 * Math.PI * r
  const offset = circumference * (1 - clamped / 100)
  const palette = COLOR_MAP[color]

  // Optional target marker position starting at -90 deg (top)
  let targetLine: { x1: number; y1: number; x2: number; y2: number } | null = null
  if (typeof targetValue === 'number') {
    const rad = ((targetValue / 100) * 360 - 90) * (Math.PI / 180)
    targetLine = {
      x1: cx + (r - strokeWidth * 0.72) * Math.cos(rad),
      y1: cy + (r - strokeWidth * 0.72) * Math.sin(rad),
      x2: cx + (r + strokeWidth * 0.72) * Math.cos(rad),
      y2: cy + (r + strokeWidth * 0.72) * Math.sin(rad),
    }
  }

  return (
    <div className="inline-flex flex-col items-center">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg
          width={size}
          height={size}
          viewBox={`0 0 ${size} ${size}`}
          className="overflow-visible"
          aria-hidden="true"
        >
          {/* Base track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            strokeWidth={strokeWidth}
            className="stroke-slate-300/60 dark:stroke-white/[0.1]"
          />

          {/* Progress ring */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={palette.stroke}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            transform={`rotate(-90 ${cx} ${cy})`}
            style={{ filter: `drop-shadow(0 0 5px ${palette.glow})` }}
          />

          {/* Target marker */}
          {targetLine && (
            <line
              x1={targetLine.x1}
              y1={targetLine.y1}
              x2={targetLine.x2}
              y2={targetLine.y2}
              strokeWidth="2.2"
              strokeLinecap="round"
              className="stroke-slate-900 dark:stroke-white"
            />
          )}
        </svg>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <span
            className={`font-display font-bold leading-none ${
              size <= 46 ? 'text-[10.5px]' : size <= 58 ? 'text-[12.5px]' : 'text-[14.5px]'
            } text-[#0F172A] dark:text-white`}
          >
            {centerText ?? `${Math.round(clamped)}%`}
          </span>
        </div>
      </div>

      {label && (
        <span className={`mt-1 text-[10.5px] font-semibold leading-tight ${palette.text}`}>
          {label}
        </span>
      )}
      {sublabel && (
        <span className="font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
          {sublabel}
        </span>
      )}
    </div>
  )
}
