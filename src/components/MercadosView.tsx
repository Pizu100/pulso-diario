import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Building2,
  CloudOff,
  Cpu,
  Flame,
  Landmark,
  TrendingDown,
  TrendingUp,
  Wallet,
  Zap,
} from 'lucide-react'
import {
  ASSET_CATEGORIES,
  type AnomalyType,
  type AssetCategoryId,
  type AssetItem,
  type DossierSnapshot,
} from '../data/dossierData'
import { JargonText } from './JargonText'
import { RangeGauge } from './RangeGauge'
import { RingMetric } from './RingMetric'
import { Sparkline } from './Sparkline'

interface MercadosViewProps {
  snapshot: DossierSnapshot
  showNotes: boolean
  onSelectAsset: (assetId: string) => void
  selectedAssetId: string | null
  isDesktopWide: boolean
  initialViewMode?: 'activos' | 'sectores'
}

type ViewMode = 'activos' | 'sectores'
type FilterKey = 'todas' | 'anomalias' | AssetCategoryId
type AnomalySubFilter = 'todas' | AnomalyType

const SECTOR_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'sec-gov': Landmark,
  'sec-tech': Cpu,
  'sec-energy': Flame,
  'sec-banks': Building2,
  'sec-real': Wallet,
}

const TrustUnavailableRow: React.FC<{ title: string; subtitle: string }> = ({
  title,
  subtitle,
}) => (
  <div className="flex items-start gap-2.5 rounded-2xl border border-dashed border-slate-400/45 bg-slate-200/35 px-3 py-2.5 text-[11px] text-slate-600 dark:border-white/[0.14] dark:bg-white/[0.025] dark:text-slate-400">
    <CloudOff className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-75" />
    <div className="min-w-0 leading-snug">
      <div className="font-semibold text-slate-700 dark:text-slate-300">{title}</div>
      <div className="mt-0.5 text-[10.5px] opacity-85">{subtitle}</div>
    </div>
  </div>
)

function anomalyBadgeStyle(type?: AnomalyType): string {
  switch (type) {
    case 'subida':
      return 'border-emerald-500/35 bg-emerald-500/18 text-emerald-800 dark:border-emerald-400/35 dark:bg-emerald-400/18 dark:text-emerald-200'
    case 'divergencia':
      return 'border-amber-500/35 bg-amber-500/18 text-amber-900 dark:border-amber-400/35 dark:bg-amber-400/18 dark:text-amber-200'
    case 'ruptura':
      return 'border-rose-500/40 bg-rose-500/20 text-rose-800 dark:border-rose-400/40 dark:bg-rose-400/20 dark:text-rose-100'
    default:
      return 'border-rose-500/30 bg-rose-500/16 text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/16 dark:text-rose-200'
  }
}

const AssetCard: React.FC<{
  asset: AssetItem
  isSelected: boolean
  showAnomalyDetail?: boolean
  onClick: () => void
}> = ({ asset, isSelected, showAnomalyDetail = false, onClick }) => {
  const isStale = asset.telemetryStatus === 'stale'

  const edgeBar = isStale
    ? 'bg-slate-400/50 dark:bg-slate-500/50'
    : asset.anomalyType === 'subida'
      ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]'
      : asset.anomalyType === 'divergencia'
        ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)]'
        : asset.id === 'us10y'
          ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.75)]'
          : asset.deltaDirection === 'up'
            ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]'
            : asset.deltaDirection === 'down'
              ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]'
              : 'bg-sky-400/60'

  const deltaClass = isStale
    ? 'border-dashed border-slate-400/45 bg-slate-500/10 text-slate-600 dark:border-white/[0.16] dark:text-slate-400'
    : asset.deltaDirection === 'up'
      ? asset.id === 'us10y'
        ? 'border-rose-500/35 bg-rose-500/15 text-rose-700 dark:text-rose-200'
        : 'border-emerald-500/30 bg-emerald-500/14 text-emerald-700 dark:text-emerald-300'
      : asset.deltaDirection === 'down'
        ? 'border-rose-500/30 bg-rose-500/14 text-rose-700 dark:text-rose-300'
        : 'border-slate-300/60 bg-slate-100 text-slate-600 dark:border-white/[0.1] dark:bg-white/[0.06] dark:text-slate-300'

  const glowClass =
    isSelected
      ? 'glass-card glow-cyan'
      : isStale
        ? 'rounded-2xl border border-dashed border-slate-400/45 bg-white/45 dark:border-white/[0.12] dark:bg-white/[0.02]'
        : asset.anomalyType === 'subida'
          ? 'glass-card glow-emerald'
          : asset.anomalyType === 'divergencia'
            ? 'glass-card glow-amber'
            : asset.isAnomaly
              ? 'glass-card glow-rose'
              : 'glass-card hover:border-sky-400/40'

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative w-full overflow-hidden rounded-2xl p-3.5 pl-4 text-left transition-all active:scale-[0.99] cursor-pointer ${glowClass}`}
    >
      <span className={`absolute bottom-3 left-0 top-3 w-[3px] rounded-r-full ${edgeBar}`} />

      <div className="flex items-start justify-between gap-2.5">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="font-mono-num text-[11px] font-bold tracking-wide text-[#0F172A] dark:text-white">
              {asset.ticker}
            </span>
            {asset.isAnomaly && (
              <span
                className={`inline-flex items-center gap-0.5 rounded-full border px-1.5 py-[1px] font-mono-num text-[8.5px] font-bold uppercase tracking-wide ${anomalyBadgeStyle(
                  asset.anomalyType,
                )}`}
              >
                {asset.anomalyType === 'divergencia' ? (
                  <AlertTriangle className="h-2.5 w-2.5" />
                ) : asset.anomalyType === 'subida' ? (
                  <TrendingUp className="h-2.5 w-2.5" />
                ) : (
                  <Zap className="h-2.5 w-2.5" />
                )}
                {showAnomalyDetail ? asset.anomalyLabel ?? 'Anomalía' : 'Foco'}
              </span>
            )}
            {isStale && (
              <span className="rounded-full border border-dashed border-slate-400/50 px-1.5 py-[1px] font-mono-num text-[8.5px] uppercase text-slate-500 dark:text-slate-400">
                Ref.
              </span>
            )}
          </div>
          <div className="mt-0.5 truncate text-[11.5px] text-slate-500 dark:text-slate-400">
            {asset.name}
          </div>
        </div>

        <div className="flex shrink-0 flex-col items-end gap-1">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-[19px] font-bold leading-none text-[#0F172A] dark:text-white">
              {asset.price}
            </span>
            {asset.unit && (
              <span className="font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
                {asset.unit}
              </span>
            )}
          </div>
          {asset.delta ? (
            <span
              className={`inline-flex rounded-md border px-1.5 py-[1px] font-mono-num text-[10px] font-semibold ${deltaClass}`}
            >
              {asset.delta}
            </span>
          ) : isStale ? (
            <span className="font-mono-num text-[9.5px] text-slate-400">Sin live</span>
          ) : null}
        </div>
      </div>

      {showAnomalyDetail && asset.anomalyReason && (
        <div className="mt-2.5 rounded-xl border border-slate-200/70 bg-white/55 px-2.5 py-2 text-[11.5px] leading-[1.42] text-slate-700 dark:border-white/[0.08] dark:bg-black/25 dark:text-slate-200">
          {asset.anomalyReason}
        </div>
      )}

      <div className="mt-3 flex items-end gap-3">
        <div className="min-w-0 flex-1">
          {typeof asset.levelPosition === 'number' && (
            <RangeGauge position={asset.levelPosition} regime={asset.levelRegime} compact />
          )}
          <div className="mt-1 flex items-center justify-between gap-2 font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
            <span className="truncate">{asset.movementTag}</span>
            {asset.delta30d && <span className="shrink-0">{asset.delta30d}</span>}
          </div>
        </div>
        {asset.sparkline && (
          <Sparkline
            data={asset.sparkline}
            direction={asset.deltaDirection}
            alertTone={asset.id === 'us10y' || asset.id === 'ttf'}
            width={62}
            height={26}
          />
        )}
      </div>

      <div className="mt-2.5 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
        <span className="line-clamp-1 text-[11px] text-slate-600 dark:text-slate-300">
          {asset.teaser}
        </span>
        <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-sky-500/30 bg-sky-500/12 px-2 py-0.5 font-mono-num text-[9.5px] font-semibold text-sky-700 transition-colors group-hover:bg-sky-500/20 dark:border-sky-400/30 dark:bg-sky-400/15 dark:text-sky-200">
          Implica
          <ArrowRight className="h-2.5 w-2.5" />
        </span>
      </div>
    </button>
  )
}

export const MercadosView: React.FC<MercadosViewProps> = ({
  snapshot,
  showNotes,
  onSelectAsset,
  selectedAssetId,
  isDesktopWide,
  initialViewMode = 'activos',
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>(initialViewMode)
  const [activeFilter, setActiveFilter] = useState<FilterKey>('todas')
  const [anomalySubFilter, setAnomalySubFilter] = useState<AnomalySubFilter>('todas')

  useEffect(() => {
    setViewMode(initialViewMode)
  }, [initialViewMode])

  const allAssets = snapshot.assets
  const byId = (id: string) => allAssets.find((a) => a.id === id)
  const anomalyAssets = useMemo(() => allAssets.filter((a) => a.isAnomaly), [allAssets])
  const cryptoCount = useMemo(
    () => allAssets.filter((a) => a.category === 'cripto').length,
    [allAssets],
  )

  const breadth = useMemo(() => {
    let down = 0
    let up = 0
    let flat = 0
    for (const a of allAssets) {
      if (a.id === 'us10y' || a.deltaDirection === 'down') down++
      else if (a.deltaDirection === 'up') up++
      else flat++
    }
    const total = allAssets.length || 1
    return {
      down,
      up,
      flat,
      downPct: (down / total) * 100,
      flatPct: (flat / total) * 100,
      upPct: (up / total) * 100,
    }
  }, [allAssets])

  const filteredAnomalies = useMemo(() => {
    if (anomalySubFilter === 'todas') return anomalyAssets
    if (anomalySubFilter === 'caida') {
      return anomalyAssets.filter(
        (a) => a.anomalyType === 'caida' || a.anomalyType === 'ruptura',
      )
    }
    return anomalyAssets.filter((a) => a.anomalyType === anomalySubFilter)
  }, [anomalyAssets, anomalySubFilter])

  const groupedCategories = useMemo(() => {
    if (activeFilter === 'anomalias') return []
    return ASSET_CATEGORIES.filter(
      (c) => activeFilter === 'todas' || c.id === activeFilter,
    ).map((cat) => ({
      ...cat,
      items: allAssets.filter((a) => a.category === cat.id),
    }))
  }, [activeFilter, allAssets])

  const us10y = byId('us10y')
  const ttf = byId('ttf')
  const xag = byId('xag')
  const xau = byId('xau')
  const sol = byId('sol')
  const xrp = byId('xrp')
  const brent = byId('brent')
  const ibex = byId('ibex')

  const filterGridItems: {
    id: FilterKey
    label: string
    badge?: number
    isHot?: boolean
  }[] = [
    { id: 'todas', label: 'Todos' },
    { id: 'anomalias', label: 'Anomalías', badge: anomalyAssets.length, isHot: true },
    { id: 'bonos', label: 'Bonos' },
    { id: 'energia', label: 'Energía' },
    { id: 'usa', label: 'EE. UU.' },
    { id: 'europa', label: 'Europa' },
    { id: 'fx', label: 'FX' },
    { id: 'cripto', label: 'Cripto', badge: cryptoCount },
  ]

  return (
    <div className="space-y-4 px-3 pb-4 pt-3">
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2 px-0.5">
          <div className="min-w-0">
            <span className="font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.09em] text-sky-600 dark:text-sky-400">
              {viewMode === 'activos' ? `${allAssets.length} activos` : `${snapshot.sectorImpacts.length} sectores`}
            </span>
            <h1 className="font-display text-[21px] font-bold leading-tight text-[#0F172A] dark:text-white">
              {viewMode === 'activos' ? 'Mercados' : 'Sectores'}
            </h1>
          </div>

          <div
            role="tablist"
            aria-label="Modo de visualización"
            className="inline-flex shrink-0 items-center rounded-full border border-slate-300/65 bg-slate-200/55 p-0.5 backdrop-blur-xl dark:border-white/[0.1] dark:bg-white/[0.045]"
          >
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'activos'}
              onClick={() => setViewMode('activos')}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                viewMode === 'activos'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-white/[0.15] dark:text-white dark:ring-1 dark:ring-white/[0.16]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Activos
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={viewMode === 'sectores'}
              onClick={() => setViewMode('sectores')}
              className={`rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
                viewMode === 'sectores'
                  ? 'bg-white text-slate-900 shadow-sm dark:bg-white/[0.15] dark:text-white dark:ring-1 dark:ring-white/[0.16]'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              Sectores
            </button>
          </div>
        </div>

        {viewMode === 'activos' && (
          <div className="grid grid-cols-4 gap-1.5">
            {filterGridItems.map((item) => {
              const active = activeFilter === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveFilter(item.id)}
                  aria-pressed={active}
                  className={`relative flex h-9 items-center justify-center gap-1 rounded-xl border px-1.5 text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? item.isHot
                        ? 'border-rose-500/45 bg-rose-500/18 text-rose-800 shadow-[0_0_12px_rgba(244,63,94,0.2)] dark:border-rose-400/45 dark:bg-rose-400/20 dark:text-white'
                        : 'border-sky-500/40 bg-white text-slate-900 shadow-sm dark:border-white/[0.2] dark:bg-white/[0.13] dark:text-white'
                      : item.isHot
                        ? 'border-rose-500/22 bg-rose-500/[0.06] text-rose-700 hover:bg-rose-500/[0.12] dark:border-rose-400/22 dark:bg-rose-500/[0.07] dark:text-rose-200'
                        : 'border-slate-300/55 bg-white/55 text-slate-600 hover:bg-white/85 dark:border-white/[0.08] dark:bg-white/[0.035] dark:text-slate-300 dark:hover:bg-white/[0.07]'
                  }`}
                >
                  {item.isHot && <Flame className="h-3 w-3 shrink-0" />}
                  <span className="truncate">{item.label}</span>
                  {typeof item.badge === 'number' && (
                    <span
                      className={`font-mono-num text-[9px] font-bold ${
                        item.isHot
                          ? 'text-rose-600 dark:text-rose-300'
                          : 'text-slate-400 dark:text-slate-400'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        )}
      </section>

      {viewMode === 'activos' ? (
        <>
          {activeFilter === 'todas' && (
            <section className="space-y-2.5">
              <div className="glass-card rounded-2xl p-3">
                <div className="mb-2 flex items-center justify-between gap-2 text-[10px]">
                  <span className="font-mono-num font-bold uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
                    Tablero visual del día
                  </span>
                  <div className="flex items-center gap-2.5 font-mono-num font-semibold">
                    <span className="inline-flex items-center gap-1 text-rose-600 dark:text-rose-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                      {breadth.down}
                    </span>
                    <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                      {breadth.flat}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      {breadth.up}
                    </span>
                  </div>
                </div>
                <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-pink-400"
                    style={{ width: `${breadth.downPct}%` }}
                  />
                  <div className="h-full bg-amber-400/85" style={{ width: `${breadth.flatPct}%` }} />
                  <div
                    className="h-full bg-gradient-to-r from-teal-400 to-emerald-500"
                    style={{ width: `${breadth.upPct}%` }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                  <span>Presión / tensión</span>
                  <span>Rango / ref.</span>
                  <span>Alza / resiste</span>
                </div>
              </div>

              <div className={isDesktopWide ? 'grid grid-cols-4 gap-2.5' : 'grid grid-cols-2 gap-2.5'}>
                {us10y && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('us10y')}
                    className="glass-card glow-rose flex flex-col justify-between rounded-2xl bg-gradient-to-br from-rose-500/[0.14] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-rose-700 dark:text-rose-200">
                        US 10Y
                      </span>
                      <span className="rounded-md bg-rose-500/20 px-1.5 py-[1px] font-mono-num text-[8.5px] font-bold uppercase text-rose-700 dark:text-rose-200">
                        {us10y.delta || 'Tipos'}
                      </span>
                    </div>
                    <div className="mt-1.5 font-display text-[23px] font-bold leading-none text-[#0F172A] dark:text-white">
                      {us10y.price}
                    </div>
                    <div className="mt-2 flex items-end justify-between">
                      <span className="font-mono-num text-[9px] text-rose-600 dark:text-rose-300">
                        P{us10y.levelPosition ?? 80}
                      </span>
                      {us10y.sparkline && (
                        <Sparkline data={us10y.sparkline} direction="up" alertTone width={64} height={24} />
                      )}
                    </div>
                  </button>
                )}

                {ttf && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('ttf')}
                    className="glass-card glow-amber flex flex-col justify-between rounded-2xl bg-gradient-to-br from-amber-500/[0.13] via-transparent to-rose-500/[0.06] p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-amber-800 dark:text-amber-200">
                        Gas TTF
                      </span>
                      <span className="rounded-md bg-amber-500/20 px-1.5 py-[1px] font-mono-num text-[8.5px] font-bold uppercase text-amber-800 dark:text-amber-200">
                        Trampa
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center justify-between gap-1">
                      <div>
                        <div className="font-display text-[18px] font-bold leading-none text-[#0F172A] dark:text-white">
                          {ttf.price}
                        </div>
                        <span className="mt-1 inline-flex font-mono-num text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                          {ttf.delta}
                        </span>
                      </div>
                      <RingMetric
                        value={snapshot.euGasReserves.current}
                        targetValue={snapshot.euGasReserves.average5y}
                        size={42}
                        strokeWidth={4.5}
                        color="rose"
                        centerText="55%"
                      />
                    </div>
                  </button>
                )}

                {xag && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('xag')}
                    className="glass-card flex flex-col justify-between rounded-2xl border-rose-500/20 bg-gradient-to-br from-rose-500/[0.1] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        Plata
                      </span>
                      {xag.deltaDirection === 'up' ? (
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                      )}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-1">
                      <span className="font-display text-[20px] font-bold leading-none text-[#0F172A] dark:text-white">
                        {xag.price}
                      </span>
                      <span className="font-mono-num text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                        {xag.delta}
                      </span>
                    </div>
                    <div className="mt-2 flex items-end justify-end">
                      {xag.sparkline && (
                        <Sparkline data={xag.sparkline} direction={xag.deltaDirection} width={112} height={22} />
                      )}
                    </div>
                  </button>
                )}

                {xau && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('xau')}
                    className="glass-card flex flex-col justify-between rounded-2xl border-rose-500/18 bg-gradient-to-br from-rose-500/[0.08] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        Oro
                      </span>
                      {xau.deltaDirection === 'up' ? (
                        <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                      )}
                    </div>
                    <div className="mt-1 flex items-baseline justify-between gap-1">
                      <span className="font-display text-[20px] font-bold leading-none text-[#0F172A] dark:text-white">
                        {xau.price}
                      </span>
                      <span className="font-mono-num text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                        {xau.delta}
                      </span>
                    </div>
                    <div className="mt-2 flex items-end justify-end">
                      {xau.sparkline && (
                        <Sparkline data={xau.sparkline} direction={xau.deltaDirection} width={112} height={22} />
                      )}
                    </div>
                  </button>
                )}

                {sol && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('sol')}
                    className="glass-card flex flex-col justify-between rounded-2xl border-rose-500/24 bg-gradient-to-br from-rose-500/[0.12] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        SOL
                      </span>
                      <span className="font-mono-num text-[10px] font-semibold text-rose-600 dark:text-rose-300">
                        {sol.delta}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-[20px] font-bold leading-none text-[#0F172A] dark:text-white">
                      {sol.price}
                    </div>
                    <div className="mt-2 flex items-end justify-end">
                      {sol.sparkline && (
                        <Sparkline data={sol.sparkline} direction={sol.deltaDirection} width={112} height={22} />
                      )}
                    </div>
                  </button>
                )}

                {xrp && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('xrp')}
                    className={`glass-card flex flex-col justify-between rounded-2xl p-3 text-left transition-transform active:scale-[0.98] cursor-pointer ${
                      xrp.deltaDirection === 'up'
                        ? 'glow-emerald bg-gradient-to-br from-emerald-500/[0.12] via-transparent to-transparent'
                        : 'border-rose-500/20 bg-gradient-to-br from-rose-500/[0.08] via-transparent to-transparent'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-700 dark:text-slate-200">
                        XRP
                      </span>
                      <span
                        className={`font-mono-num text-[10px] font-semibold ${
                          xrp.deltaDirection === 'up'
                            ? 'text-emerald-700 dark:text-emerald-300'
                            : 'text-rose-600 dark:text-rose-300'
                        }`}
                      >
                        {xrp.delta}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-[20px] font-bold leading-none text-[#0F172A] dark:text-white">
                      {xrp.price}
                    </div>
                    <div className="mt-2 flex items-end justify-end">
                      {xrp.sparkline && (
                        <Sparkline data={xrp.sparkline} direction={xrp.deltaDirection} width={112} height={22} />
                      )}
                    </div>
                  </button>
                )}

                {brent && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('brent')}
                    className="glass-card flex flex-col justify-between rounded-2xl border-amber-500/22 bg-gradient-to-br from-amber-500/[0.08] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        Brent
                      </span>
                      <span
                        className={`font-mono-num text-[10px] font-semibold ${
                          brent.deltaDirection === 'down'
                            ? 'text-rose-600 dark:text-rose-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {brent.delta}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-[19px] font-bold leading-none text-[#0F172A] dark:text-white">
                      {brent.price.replace(' USD', '')}
                    </div>
                    <div className="mt-2">
                      <RangeGauge position={brent.levelPosition ?? 50} regime={brent.levelRegime} compact />
                    </div>
                  </button>
                )}

                {ibex && (
                  <button
                    type="button"
                    onClick={() => onSelectAsset('ibex')}
                    className="glass-card flex flex-col justify-between rounded-2xl border-emerald-500/22 bg-gradient-to-br from-emerald-500/[0.08] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-num text-[10px] font-bold uppercase text-slate-600 dark:text-slate-300">
                        IBEX 35
                      </span>
                      <span
                        className={`font-mono-num text-[10px] font-semibold ${
                          ibex.deltaDirection === 'down'
                            ? 'text-rose-600 dark:text-rose-300'
                            : 'text-emerald-700 dark:text-emerald-300'
                        }`}
                      >
                        {ibex.delta}
                      </span>
                    </div>
                    <div className="mt-1 font-display text-[19px] font-bold leading-none text-[#0F172A] dark:text-white">
                      {ibex.price}
                    </div>
                    <div className="mt-2 flex items-end justify-end">
                      {ibex.sparkline && (
                        <Sparkline data={ibex.sparkline} direction={ibex.deltaDirection} width={112} height={22} />
                      )}
                    </div>
                  </button>
                )}
              </div>
            </section>
          )}

          {activeFilter === 'anomalias' && (
            <section className="space-y-3">
              <div className="glass-card glow-rose rounded-2xl p-3.5">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-amber-500 text-white shadow-sm">
                    <Flame className="h-4 w-4" />
                  </span>
                  <div>
                    <h2 className="font-display text-[15.5px] font-bold text-[#0F172A] dark:text-white">
                      Radar de anomalías ({anomalyAssets.length})
                    </h2>
                    <p className="text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                      Movimientos bruscos, subidas inesperadas, rupturas y extremos — toca cualquiera para ver qué implica.
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {(
                    [
                      { id: 'todas', label: `Todas (${anomalyAssets.length})` },
                      { id: 'caida', label: '↓ Caídas / rupturas' },
                      { id: 'subida', label: '↑ Subidas inesperadas' },
                      { id: 'divergencia', label: '⚠ Divergencias' },
                    ] as { id: AnomalySubFilter; label: string }[]
                  ).map((sf) => (
                    <button
                      key={sf.id}
                      type="button"
                      onClick={() => setAnomalySubFilter(sf.id)}
                      className={`rounded-full border px-2.5 py-1 text-[10px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        anomalySubFilter === sf.id
                          ? 'border-white/25 bg-slate-900 text-white dark:bg-white/[0.16] dark:text-white'
                          : 'border-slate-300/60 bg-white/60 text-slate-600 dark:border-white/[0.08] dark:bg-white/[0.04] dark:text-slate-300'
                      }`}
                    >
                      {sf.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredAnomalies.length === 0 ? (
                <div className="glass-card rounded-2xl p-6 text-center text-[12px] text-slate-500 dark:text-slate-400">
                  No hay anomalías de este tipo en la sesión actual.
                </div>
              ) : (
                <div className={isDesktopWide ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
                  {filteredAnomalies.map((asset) => (
                    <AssetCard
                      key={asset.id}
                      asset={asset}
                      isSelected={selectedAssetId === asset.id}
                      showAnomalyDetail
                      onClick={() => onSelectAsset(asset.id)}
                    />
                  ))}
                </div>
              )}
            </section>
          )}

          {activeFilter !== 'anomalias' && (
            <div className="space-y-4">
              {groupedCategories.map((group) => (
                <section key={group.id} className="space-y-2.5">
                  <div className="flex items-center justify-between px-0.5">
                    <h2 className="font-mono-num text-[10.5px] font-bold uppercase tracking-[0.08em] text-slate-600 dark:text-slate-300">
                      {group.label}
                    </h2>
                    <span className="font-mono-num text-[9.5px] text-slate-400">
                      {group.items.length}
                    </span>
                  </div>

                  <div className={isDesktopWide ? 'grid grid-cols-2 gap-2.5' : 'space-y-2.5'}>
                    {group.items.map((asset) => (
                      <AssetCard
                        key={asset.id}
                        asset={asset}
                        isSelected={selectedAssetId === asset.id}
                        onClick={() => onSelectAsset(asset.id)}
                      />
                    ))}
                  </div>

                  {group.id === 'bonos' && (
                    <TrustUnavailableRow
                      title="Diferenciales HY / IG (referencia)"
                      subtitle="HY OAS 345 pb e IG OAS 86 pb se muestran como referencia macro (sin feed gratuito intradía)."
                    />
                  )}

                  {group.id === 'energia' && (
                    <div className="glass-card glow-amber flex items-center gap-3.5 rounded-2xl p-3.5">
                      <RingMetric
                        value={snapshot.euGasReserves.current}
                        targetValue={snapshot.euGasReserves.average5y}
                        size={66}
                        strokeWidth={6.5}
                        color="rose"
                        centerText={`${snapshot.euGasReserves.current.toString().replace('.', ',')}%`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 font-mono-num text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          Reservas Gas UE · {snapshot.euGasReserves.dateLabel}
                        </div>
                        <div className="mt-1 flex items-baseline gap-2">
                          <span className="font-display text-[17px] font-bold text-rose-600 dark:text-rose-300">
                            −{snapshot.euGasReserves.deficitPoints.toString().replace('.', ',')} pp
                          </span>
                          <span className="font-mono-num text-[10px] text-slate-500 dark:text-slate-400">
                            vs. media 5a ({snapshot.euGasReserves.average5y}%)
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] leading-snug text-slate-600 dark:text-slate-300">
                          {snapshot.euGasReserves.eventLabel}
                        </p>
                      </div>
                    </div>
                  )}

                  {group.id === 'europa' && (
                    <div className="glass-card rounded-2xl p-3">
                      <div className="mb-2 flex items-center justify-between font-mono-num text-[9.5px] font-semibold uppercase tracking-[0.07em] text-slate-500 dark:text-slate-400">
                        <span>IBEX 35 · Valores motores</span>
                        <span>Defensa / Banca vs. Utilities</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {snapshot.ibexMovers.map((m) => (
                          <span
                            key={m.name}
                            className={`inline-flex items-center gap-1 rounded-xl border px-2 py-1 text-[11px] font-medium ${
                              m.up
                                ? 'border-emerald-500/28 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                                : 'border-rose-500/28 bg-rose-500/12 text-rose-800 dark:text-rose-200'
                            }`}
                          >
                            <span>{m.name}</span>
                            <span className="font-mono-num text-[10px] font-bold">{m.delta}</span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {group.id === 'cripto' && (
                    <div className="space-y-2.5">
                      <div className="glass-card rounded-2xl p-3.5">
                        <div className="mb-3 flex items-center justify-between">
                          <span className="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
                            Predicción BTC · ref. 15:00 CET
                          </span>
                          <span className="font-mono-num text-[9.5px] text-slate-400">Polymarket</span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-center">
                          {snapshot.btcPredictionBands.map((band) => (
                            <div
                              key={band.label}
                              className="flex flex-col items-center rounded-xl bg-slate-100/80 py-2.5 dark:bg-black/25"
                            >
                              <RingMetric
                                value={band.pct}
                                size={52}
                                strokeWidth={5}
                                color={band.pct >= 65 ? 'cyan' : band.pct >= 55 ? 'indigo' : 'rose'}
                                centerText={`${band.pct}%`}
                              />
                              <span className="mt-1.5 font-mono-num text-[9.5px] font-semibold text-slate-700 dark:text-slate-200">
                                {band.label.replace(' USD', '')}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>

                      <TrustUnavailableRow
                        title="Microestructura cripto (CVD, Order Flow, OI, Liquidaciones)"
                        subtitle="Los precios de BTC, ETH, SOL, BNB y XRP se actualizan en vivo vía CoinGecko; las métricas de ordenes requieren APIs de derivados de pago."
                      />
                    </div>
                  )}
                </section>
              ))}
            </div>
          )}
        </>
      ) : (
        <div className={isDesktopWide ? 'grid grid-cols-2 gap-3 items-start' : 'space-y-3'}>
          {snapshot.sectorImpacts.map((sec) => {
            const Icon = SECTOR_ICONS[sec.id] ?? Building2
            const favorPct =
              sec.verdict === 'a_favor' ? 76 : sec.verdict === 'presion' ? 26 : 50
            const ringColor =
              sec.verdict === 'a_favor'
                ? 'emerald'
                : sec.verdict === 'presion'
                  ? 'rose'
                  : 'amber'
            const glowClass =
              sec.verdict === 'a_favor'
                ? 'glow-emerald'
                : sec.verdict === 'presion'
                  ? 'glow-rose'
                  : 'glow-amber'
            const badgeClass =
              sec.verdict === 'a_favor'
                ? 'bg-emerald-500/18 text-emerald-800 dark:text-emerald-200'
                : sec.verdict === 'presion'
                  ? 'bg-rose-500/18 text-rose-700 dark:text-rose-200'
                  : 'bg-amber-500/18 text-amber-800 dark:text-amber-200'

            return (
              <article key={sec.id} className={`glass-card ${glowClass} rounded-2xl p-3.5`}>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-800 dark:bg-white/[0.08] dark:text-white">
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <div className="min-w-0">
                      <h2 className="truncate font-display text-[15.5px] font-bold leading-tight text-[#0F172A] dark:text-white">
                        {sec.title}
                      </h2>
                      <p className="truncate font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
                        {sec.subtitle}
                      </p>
                    </div>
                  </div>
                  <RingMetric
                    value={favorPct}
                    size={46}
                    strokeWidth={4.5}
                    color={ringColor}
                    centerText={`${favorPct}`}
                  />
                </div>

                <div className="mt-3">
                  <div className="mb-1 flex items-center justify-between font-mono-num text-[9.5px] uppercase tracking-wider">
                    <span className="text-emerald-700 dark:text-emerald-300">
                      A favor ({sec.tailwinds.length})
                    </span>
                    <span className={`rounded-full px-1.5 py-[1px] font-semibold ${badgeClass}`}>
                      {sec.verdictLabel}
                    </span>
                    <span className="text-rose-600 dark:text-rose-300">
                      En contra ({sec.headwinds.length})
                    </span>
                  </div>
                  <div className="flex h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-400"
                      style={{ width: `${favorPct}%` }}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-orange-400 to-rose-500"
                      style={{ width: `${100 - favorPct}%` }}
                    />
                  </div>
                </div>

                <JargonText
                  text={sec.summary}
                  showNotes={showNotes}
                  as="p"
                  className="mt-2.5 text-[12px] leading-[1.45] text-slate-600 dark:text-slate-300"
                />

                <div className="mt-2.5 grid grid-cols-1 gap-1.5">
                  <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/[0.07] p-2.5 dark:bg-emerald-500/[0.06]">
                    <div className="mb-1 flex items-center gap-1 font-mono-num text-[9.5px] font-bold uppercase text-emerald-700 dark:text-emerald-300">
                      <TrendingUp className="h-3 w-3" />
                      Vientos a favor
                    </div>
                    <ul className="space-y-1 text-[11.5px] leading-[1.4] text-slate-700 dark:text-slate-200">
                      {sec.tailwinds.map((t, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                          <JargonText text={t} showNotes={showNotes} as="span" />
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-xl border border-rose-500/20 bg-rose-500/[0.07] p-2.5 dark:bg-rose-500/[0.06]">
                    <div className="mb-1 flex items-center gap-1 font-mono-num text-[9.5px] font-bold uppercase text-rose-700 dark:text-rose-300">
                      <TrendingDown className="h-3 w-3" />
                      Presión / Riesgos
                    </div>
                    <ul className="space-y-1 text-[11.5px] leading-[1.4] text-slate-700 dark:text-slate-200">
                      {sec.headwinds.map((h, idx) => (
                        <li key={idx} className="flex gap-1.5">
                          <span className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                          <JargonText text={h} showNotes={showNotes} as="span" />
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {sec.relatedAssetIds.map((aid) => {
                    const asset = byId(aid)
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
              </article>
            )
          })}
        </div>
      )}
    </div>
  )
}
