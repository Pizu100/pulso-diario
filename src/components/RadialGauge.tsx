import React from 'react'

interface RadialGaugeProps {
  value: number // 0 to 100
  label: string
  sublabel?: string
  displayValue?: string
  size?: 'sm' | 'md' | 'lg'
  zones?: 'tension' | 'level' | 'oversold'
}

export const RadialGauge: React.FC<RadialGaugeProps> = ({
  value,
  label,
  sublabel,
  displayValue,
  size = 'md',
  zones = 'tension',
}) => {
  const clamped = Math.max(0, Math.min(100, value))

  const dims =
    size === 'sm'
      ? { w: 128, h: 80, r: 48, stroke: 9 }
      : size === 'lg'
        ? { w: 168, h: 102, r: 64, stroke: 11 }
        : { w: 146, h: 90, r: 56, stroke: 10 }

  const cx = dims.w / 2
  const cy = dims.h - 12
  const halfCircumference = Math.PI * dims.r
  const dashOffset = halfCircumference * (1 - clamped / 100)

  // Indicator dot coordinates along 180° -> 0° arc
  const angleRad = Math.PI - (clamped / 100) * Math.PI
  const dotX = cx + dims.r * Math.cos(angleRad)
  const dotY = cy - dims.r * Math.sin(angleRad)

  const arcPath = `M ${cx - dims.r} ${cy} A ${dims.r} ${dims.r} 0 0 1 ${cx + dims.r} ${cy}`
  const gradId = `rg-${zones}-${size}-${Math.round(clamped)}`

  const gradientStops =
    zones === 'oversold'
      ? [
          { off: '0%', col: '#F43F5E' },
          { off: '45%', col: '#F59E0B' },
          { off: '100%', col: '#10B981' },
        ]
      : zones === 'level'
        ? [
            { off: '0%', col: '#38BDF8' },
            { off: '42%', col: '#10B981' },
            { off: '72%', col: '#F59E0B' },
            { off: '100%', col: '#F43F5E' },
          ]
        : [
            { off: '0%', col: '#10B981' },
            { off: '50%', col: '#F59E0B' },
            { off: '100%', col: '#F43F5E' },
          ]

  const dotColor =
    zones === 'oversold'
      ? clamped <= 25
        ? '#FB7185'
        : clamped <= 60
          ? '#FBBF24'
          : '#34D399'
      : clamped >= 75
        ? '#FB7185'
        : clamped >= 50
          ? '#FBBF24'
          : clamped <= 25
            ? '#38BDF8'
            : '#34D399'

  const pillClasses =
    zones === 'oversold'
      ? clamped <= 25
        ? 'border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300'
        : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
      : clamped >= 75
        ? 'border-rose-500/30 bg-rose-500/15 text-rose-700 dark:text-rose-300'
        : clamped >= 50
          ? 'border-amber-500/30 bg-amber-500/15 text-amber-800 dark:text-amber-300'
          : clamped <= 25
            ? 'border-sky-500/30 bg-sky-500/15 text-sky-700 dark:text-sky-300'
            : 'border-emerald-500/30 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'

  return (
    <div className="flex flex-col items-center">
      <div className="relative" style={{ width: dims.w, height: dims.h }}>
        <svg
          width={dims.w}
          height={dims.h}
          viewBox={`0 0 ${dims.w} ${dims.h}`}
          className="overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
              {gradientStops.map((s) => (
                <stop key={s.off} offset={s.off} stopColor={s.col} />
              ))}
            </linearGradient>
            <filter id={`${gradId}-glow`} x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="3.2" result="coloredBlur" />
              <feMerge>
                <feMergeNode in="coloredBlur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Background track */}
          <path
            d={arcPath}
            fill="none"
            strokeWidth={dims.stroke}
            strokeLinecap="round"
            className="stroke-slate-300/60 dark:stroke-white/[0.09]"
          />

          {/* Subtle tick marks */}
          {[0, 25, 50, 75, 100].map((t) => {
            const rad = Math.PI - (t / 100) * Math.PI
            const x1 = cx + (dims.r - dims.stroke * 0.95) * Math.cos(rad)
            const y1 = cy - (dims.r - dims.stroke * 0.95) * Math.sin(rad)
            const x2 = cx + (dims.r - dims.stroke * 1.35) * Math.cos(rad)
            const y2 = cy - (dims.r - dims.stroke * 1.35) * Math.sin(rad)
            return (
              <line
                key={t}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                strokeWidth="1.2"
                strokeLinecap="round"
                className="stroke-slate-400/50 dark:stroke-white/20"
              />
            )
          })}

          {/* Luminous progress arc */}
          <path
            d={arcPath}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={dims.stroke}
            strokeLinecap="round"
            strokeDasharray={halfCircumference}
            strokeDashoffset={dashOffset}
            filter={`url(#${gradId}-glow)`}
          />

          {/* Glowing head orb */}
          <circle
            cx={dotX}
            cy={dotY}
            r={size === 'sm' ? 6.5 : 7.5}
            fill={dotColor}
            fillOpacity="0.32"
          />
          <circle
            cx={dotX}
            cy={dotY}
            r={size === 'sm' ? 4 : 4.6}
            fill="#FFFFFF"
            stroke={dotColor}
            strokeWidth="2.4"
          />
        </svg>

        {/* Center Metric */}
        <div className="pointer-events-none absolute inset-x-0 bottom-[8px] flex flex-col items-center leading-none">
          <span
            className={`font-display font-bold text-[#0F172A] dark:text-white ${
              size === 'sm' ? 'text-[22px]' : size === 'lg' ? 'text-[30px]' : 'text-[25px]'
            }`}
          >
            {displayValue ?? `${Math.round(clamped)}`}
          </span>
          {sublabel && (
            <span className="mt-0.5 font-mono-num text-[9px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
              {sublabel}
            </span>
          )}
        </div>
      </div>

      <span
        className={`mt-1 inline-flex items-center rounded-full border px-2 py-0.5 font-mono-num text-[9.5px] font-semibold uppercase tracking-wide whitespace-nowrap ${pillClasses}`}
      >
        {label}
      </span>
    </div>
  )
}
