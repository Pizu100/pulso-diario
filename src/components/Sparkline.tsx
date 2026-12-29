import React from 'react'

interface SparklineProps {
  data: number[]
  direction: 'up' | 'down' | 'flat'
  alertTone?: boolean
  width?: number
  height?: number
  className?: string
}

export const Sparkline: React.FC<SparklineProps> = ({
  data,
  direction,
  alertTone = false,
  width = 64,
  height = 28,
  className = '',
}) => {
  if (!data || data.length < 2) return null

  const min = Math.min(...data)
  const max = Math.max(...data)
  const range = max - min || 1
  const padY = 4
  const padX = 3

  const points = data.map((val, idx) => {
    const x = padX + (idx / (data.length - 1)) * (width - padX * 2)
    const y = padY + (1 - (val - min) / range) * (height - padY * 2)
    return { x, y }
  })

  const d = points
    .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(' ')

  const areaD = `${d} L ${points[points.length - 1].x.toFixed(1)} ${height} L ${points[0].x.toFixed(
    1,
  )} ${height} Z`

  const last = points[points.length - 1]

  const colorHex = alertTone
    ? '#FB7185'
    : direction === 'up'
      ? '#34D399'
      : direction === 'down'
        ? '#FB7185'
        : '#94A3B8'

  const gradId = `spv2-${width}-${height}-${data.length}-${Math.round(min * 10)}-${Math.round(
    max * 10,
  )}-${alertTone ? 'a' : direction}`

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={`overflow-visible shrink-0 ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={colorHex} stopOpacity="0.38" />
          <stop offset="100%" stopColor={colorHex} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={areaD} fill={`url(#${gradId})`} />
      <path
        d={d}
        fill="none"
        stroke={colorHex}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 4px ${colorHex}80)` }}
      />
      {/* End pulse halo */}
      <circle cx={last.x} cy={last.y} r="4.5" fill={colorHex} fillOpacity="0.26" />
      <circle cx={last.x} cy={last.y} r="2.3" fill="#FFFFFF" stroke={colorHex} strokeWidth="1.6" />
    </svg>
  )
}
