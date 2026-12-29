import React, { useState } from 'react'
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  Flame,
  HelpCircle,
  Radio,
  Sparkles,
  TrendingDown,
  TrendingUp,
} from 'lucide-react'
import type { AnomalyStory, DossierSnapshot, NewsItem } from '../data/dossierData'
import { JargonText } from './JargonText'
import { RadialGauge } from './RadialGauge'
import { RingMetric } from './RingMetric'
import { Sparkline } from './Sparkline'

interface PulsoViewProps {
  snapshot: DossierSnapshot
  showNotes: boolean
  onSelectAsset: (assetId: string) => void
  onGoToMarkets: (mode?: 'activos' | 'sectores') => void
  isDesktopWide: boolean
}

type NewsFilter = 'todas' | NewsItem['tier']

const AnomalyMiniBars: React.FC<{
  visualType: AnomalyStory['visualType']
  snapshot: DossierSnapshot
}> = ({ visualType, snapshot }) => {
  if (visualType === 'rates-vs-stocks') {
    const pickIds = ['us10y', 'xag', 'xau', 'ibex']
    const rows = pickIds
      .map((id) => snapshot.assets.find((a) => a.id === id))
      .filter(Boolean)
      .map((a) => ({
        label: a!.ticker.split('/')[0],
        val: a!.id === 'us10y' ? a!.price : a!.delta || a!.price,
        pct: Math.max(18, Math.min(92, a!.levelPosition ?? 50)),
        grad:
          a!.id === 'us10y'
            ? 'from-rose-500 to-orange-400'
            : a!.deltaDirection === 'up'
              ? 'from-emerald-500 to-teal-300'
              : 'from-rose-500 to-pink-400',
        text:
          a!.id === 'us10y' || a!.deltaDirection === 'down'
            ? 'text-rose-600 dark:text-rose-300'
            : 'text-emerald-700 dark:text-emerald-300',
      }))
    return (
      <div className="mt-2.5 space-y-1.5 rounded-xl bg-slate-100/80 p-2.5 dark:bg-black/25">
        {rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[60px_1fr_56px] items-center gap-2">
            <span className="font-mono-num text-[10px] font-medium text-slate-600 dark:text-slate-300">
              {r.label}
            </span>
            <div className="h-[5px] overflow-hidden rounded-full bg-slate-200 dark:bg-white/[0.08]">
              <div
                className={`h-full rounded-full bg-gradient-to-r ${r.grad}`}
                style={{ width: `${r.pct}%` }}
              />
            </div>
            <span className={`text-right font-mono-num text-[10px] font-semibold ${r.text}`}>
              {r.val}
            </span>
          </div>
        ))}
      </div>
    )
  }

  if (visualType === 'eur-oversold') {
    const eur = snapshot.assets.find((a) => a.id === 'eurusd')
    const pos = Math.max(6, Math.min(94, eur?.levelPosition ?? 10))
    return (
      <div className="mt-2.5 rounded-xl bg-slate-100/80 p-2.5 dark:bg-black/25">
        <div className="mb-1.5 flex items-center justify-between font-mono-num text-[9.5px] uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <span>Rango anual EUR/USD</span>
          <span className="font-semibold text-rose-600 dark:text-rose-300">{pos} / 100</span>
        </div>
        <div className="relative h-2 w-full rounded-full bg-slate-200 dark:bg-white/[0.08]">
          <div
            className="absolute inset-0 rounded-full opacity-90"
            style={{
              background: 'linear-gradient(90deg, #F43F5E 0%, #F59E0B 30%, #64748B 55%, #10B981 100%)',
            }}
          />
          <span
            className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 dark:border-[#0B1020]"
            style={{ left: `${pos}%`, boxShadow: '0 0 10px #FB7185' }}
          />
        </div>
        <div className="mt-1.5 flex justify-between font-mono-num text-[10px] text-slate-500 dark:text-slate-400">
          <span>
            Hoy <strong className="text-slate-900 dark:text-white">{eur?.price ?? '1,0665'}</strong>
          </span>
          <span>
            Squeeze <strong className="text-sky-600 dark:text-sky-300">&gt; 1,0720</strong>
          </span>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-2.5 flex items-center justify-between gap-3 rounded-xl bg-slate-100/80 p-2.5 dark:bg-black/25">
      <RingMetric
        value={snapshot.euGasReserves.current}
        targetValue={snapshot.euGasReserves.average5y}
        size={48}
        strokeWidth={5}
        color="rose"
        centerText={`${snapshot.euGasReserves.current.toString().replace('.', ',')}%`}
      />
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="text-slate-500 dark:text-slate-400">Media 5 años</span>
          <span className="font-mono-num font-semibold text-slate-900 dark:text-white">
            {snapshot.euGasReserves.average5y},0%
          </span>
        </div>
        <div className="flex items-center justify-between text-[10.5px]">
          <span className="text-slate-500 dark:text-slate-400">Déficit actual</span>
          <span className="font-mono-num font-semibold text-rose-600 dark:text-rose-300">
            −{snapshot.euGasReserves.deficitPoints.toString().replace('.', ',')} pp
          </span>
        </div>
        <div className="font-mono-num text-[9.5px] text-amber-700 dark:text-amber-300">
          Veto GNL ruso · 1 ene
        </div>
      </div>
    </div>
  )
}

export const PulsoView: React.FC<PulsoViewProps> = ({
  snapshot,
  showNotes,
  onSelectAsset,
  onGoToMarkets,
  isDesktopWide,
}) => {
  const [openStoryId, setOpenStoryId] = useState<string | null>(null)
  const [newsFilter, setNewsFilter] = useState<NewsFilter>('todas')
  const [expandedNewsId, setExpandedNewsId] = useState<string | null>(
    snapshot.newsItems[0]?.id ?? null,
  )

  const byId = (id: string) => snapshot.assets.find((a) => a.id === id)
  const catalyst = byId(snapshot.meta.catalystAssetId) || byId('us10y') || snapshot.assets[0]
  const xau = byId('xau')
  const xag = byId('xag')
  const btc = byId('btc')
  const ibex = byId('ibex')
  const ttf = byId('ttf')
  const eurusd = byId('eurusd')
  const brent = byId('brent')

  const filteredNews =
    newsFilter === 'todas'
      ? snapshot.newsItems
      : snapshot.newsItems.filter((n) => n.tier === newsFilter)

  const countMuy = snapshot.newsItems.filter((n) => n.tier === 'muy_probable').length
  const countPoco = snapshot.newsItems.filter((n) => n.tier === 'poco_probable').length
  const countRuido = snapshot.newsItems.filter((n) => n.tier === 'ruido_retail').length

  const shortSectorNames: Record<string, string> = {
    'sec-gov': 'Gobiernos',
    'sec-tech': 'Tech',
    'sec-energy': 'Energía',
    'sec-banks': 'Banca',
    'sec-real': 'Bolsillo',
  }

  return (
    <div className="space-y-4 px-3 pb-4 pt-3">
      {/* 1. HERO TELEMETRY BENTO */}
      <section
        className={`glass-card glow-rose telemetry-grid relative overflow-hidden rounded-[24px] p-3.5 ${
          isDesktopWide ? 'grid grid-cols-[1.25fr_1fr] items-center gap-4' : ''
        }`}
      >
        <div
          className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full opacity-45 blur-3xl dark:opacity-35"
          style={{ background: 'radial-gradient(circle, #F43F5E 0%, transparent 72%)' }}
        />
        <div
          className="pointer-events-none absolute -bottom-10 -left-10 h-32 w-32 rounded-full opacity-35 blur-3xl dark:opacity-25"
          style={{ background: 'radial-gradient(circle, #38BDF8 0%, transparent 72%)' }}
        />

        <div className="relative">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-500/30 bg-rose-500/15 px-2.5 py-0.5 font-mono-num text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:border-rose-400/30 dark:bg-rose-400/15 dark:text-rose-200">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-glow absolute inline-flex h-full w-full rounded-full bg-rose-500 dark:bg-rose-400" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-rose-500 dark:bg-rose-400" />
              </span>
              {snapshot.meta.statusLabel}
            </span>
            <span className="font-mono-num text-[10px] text-slate-500 dark:text-slate-400">
              {snapshot.meta.cutoff}
            </span>
          </div>

          <div className="grid grid-cols-[128px_1fr] items-center gap-2.5">
            <div className="flex flex-col items-center justify-center rounded-2xl bg-white/55 px-1.5 pb-2 pt-1.5 dark:bg-black/25">
              <RadialGauge
                value={snapshot.meta.tensionScore}
                displayValue={`${snapshot.meta.tensionScore}`}
                sublabel="Estrés / 100"
                label={
                  snapshot.meta.tensionScore >= 72
                    ? 'Tensión alta'
                    : snapshot.meta.tensionScore >= 52
                      ? 'Cautela'
                      : 'Calma'
                }
                size="sm"
                zones="tension"
              />
            </div>

            {catalyst && (
              <button
                type="button"
                onClick={() => onSelectAsset(catalyst.id)}
                className="group flex h-full flex-col justify-between rounded-2xl border border-rose-500/25 bg-gradient-to-br from-rose-500/12 via-white/70 to-transparent p-3 text-left transition-transform active:scale-[0.98] dark:border-rose-400/25 dark:from-rose-500/15 dark:via-white/[0.03] dark:to-transparent cursor-pointer"
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-mono-num text-[10px] font-semibold uppercase tracking-wider text-rose-700 dark:text-rose-300">
                    Catalizador #1
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-rose-500 transition-transform group-hover:translate-x-0.5 dark:text-rose-300" />
                </div>

                <div className="mt-1">
                  <div className="font-display text-[28px] font-bold leading-none text-[#0F172A] dark:text-white">
                    {catalyst.price}
                  </div>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <span className="font-mono-num text-[10.5px] font-semibold text-slate-700 dark:text-slate-200">
                      {catalyst.ticker}
                    </span>
                    {catalyst.delta && (
                      <span className="inline-flex items-center rounded-md bg-rose-500/18 px-1.5 py-[1px] font-mono-num text-[9.5px] font-semibold text-rose-700 dark:text-rose-200">
                        {catalyst.delta}
                      </span>
                    )}
                  </div>
                </div>

                <div className="mt-2 flex items-end justify-between gap-2">
                  {catalyst.sparkline && (
                    <Sparkline
                      data={catalyst.sparkline}
                      direction={catalyst.deltaDirection}
                      alertTone={catalyst.id === 'us10y' || catalyst.id === 'ttf'}
                      width={96}
                      height={26}
                    />
                  )}
                </div>
              </button>
            )}
          </div>
        </div>

        {/* Connected Event Timeline */}
        <div
          className={`relative ${
            isDesktopWide
              ? 'border-l border-slate-200/80 pl-4 dark:border-white/[0.08]'
              : 'mt-3 border-t border-slate-200/75 pt-2.5 dark:border-white/[0.08]'
          }`}
        >
          <div className="mb-1.5 font-mono-num text-[9.5px] uppercase tracking-[0.09em] text-slate-500 dark:text-slate-400">
            Próximos detonantes
          </div>
          <div className="relative grid grid-cols-3 gap-1.5">
            <div
              className="pointer-events-none absolute left-[16%] right-[16%] top-[7px] h-[2px] rounded-full"
              style={{
                background: 'linear-gradient(90deg, #38BDF8 0%, #FB7185 50%, #FBBF24 100%)',
                opacity: 0.55,
              }}
            />
            {snapshot.meta.countdowns.map((ev) => {
              const dotClass =
                ev.tone === 'urgent'
                  ? 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.75)] dark:bg-rose-400'
                  : ev.tone === 'structural'
                    ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)] dark:bg-amber-400'
                    : 'bg-sky-500 shadow-[0_0_8px_rgba(56,189,248,0.7)] dark:bg-sky-400'
              const shortTitle =
                ev.id === 'c1' ? 'Tesoro + API' : ev.id === 'c2' ? 'Actas FOMC' : 'Veto GNL UE'
              return (
                <div key={ev.id} className="relative flex flex-col items-center text-center">
                  <span
                    className={`z-10 h-3.5 w-3.5 rounded-full border-2 border-white dark:border-[#101525] ${dotClass}`}
                  />
                  <span className="mt-1 font-mono-num text-[9px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {ev.when.replace(' · 48 h', '')}
                  </span>
                  <span className="text-[10.5px] font-semibold leading-tight text-slate-800 dark:text-slate-100">
                    {shortTitle}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* 2. VISUAL CONTAGION BENTO MOSAIC */}
      <section>
        <div className="mb-2 flex items-center justify-between px-0.5">
          <div className="flex items-center gap-1.5">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-sky-500 shadow-[0_0_6px_#38BDF8]" />
            <h2 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-white">
              Mapa de contagio
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onGoToMarkets('activos')}
            className="inline-flex items-center gap-0.5 font-mono-num text-[10.5px] font-medium text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
          >
            Ver {snapshot.assets.length}
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className={isDesktopWide ? 'grid grid-cols-4 gap-2.5' : 'grid grid-cols-2 gap-2.5'}>
          {/* ORO */}
          {xau && (
            <button
              type="button"
              onClick={() => onSelectAsset('xau')}
              className="glass-card flex flex-col justify-between rounded-2xl border-rose-500/20 bg-gradient-to-br from-rose-500/[0.08] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] dark:border-rose-400/20 dark:from-rose-500/[0.11] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Oro · XAU
                </span>
                {xau.deltaDirection === 'up' ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                )}
              </div>
              <div className="mt-1.5">
                <div className="font-display text-[22px] font-bold leading-none text-[#0F172A] dark:text-white">
                  {xau.price}
                </div>
                <span className="mt-1 inline-flex rounded-md bg-rose-500/15 px-1.5 py-[1px] font-mono-num text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                  {xau.delta || '—'}
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-1">
                <span className="font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                  P{xau.levelPosition ?? 50}
                </span>
                {xau.sparkline && (
                  <Sparkline data={xau.sparkline} direction={xau.deltaDirection} width={64} height={24} />
                )}
              </div>
            </button>
          )}

          {/* BRENT (replaces Plata? No, let's keep Plata or show Brent! Let's show Plata + Brent in row 2? Wait, keep Oro/Plata/BTC/IBEX + TTF + EUR/USD!) */}
          {xag && (
            <button
              type="button"
              onClick={() => onSelectAsset('xag')}
              className="glass-card flex flex-col justify-between rounded-2xl border-rose-500/25 bg-gradient-to-br from-rose-500/[0.12] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] dark:border-rose-400/25 dark:from-rose-500/[0.16] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Plata · XAG
                </span>
                {xag.deltaDirection === 'up' ? (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5 text-rose-500 dark:text-rose-400" />
                )}
              </div>
              <div className="mt-1.5">
                <div className="font-display text-[22px] font-bold leading-none text-[#0F172A] dark:text-white">
                  {xag.price}
                </div>
                <span className="mt-1 inline-flex rounded-md bg-rose-500/18 px-1.5 py-[1px] font-mono-num text-[10px] font-semibold text-rose-700 dark:text-rose-300">
                  {xag.delta || '—'}
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-1">
                <span className="font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                  {xag.delta30d?.replace(' (30d)', ' 30d') || `P${xag.levelPosition ?? 50}`}
                </span>
                {xag.sparkline && (
                  <Sparkline data={xag.sparkline} direction={xag.deltaDirection} width={64} height={24} />
                )}
              </div>
            </button>
          )}

          {/* BITCOIN */}
          {btc && (
            <button
              type="button"
              onClick={() => onSelectAsset('btc')}
              className="glass-card flex flex-col justify-between rounded-2xl border-indigo-500/20 bg-gradient-to-br from-indigo-500/[0.08] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] dark:border-indigo-400/20 dark:from-indigo-500/[0.11] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  Bitcoin
                </span>
                <span className="font-mono-num text-[9px] text-indigo-600 dark:text-indigo-300">
                  {btc.delta || 'Live'}
                </span>
              </div>
              <div className="mt-1.5 flex items-center justify-between gap-1.5">
                <div>
                  <div className="font-display text-[19px] font-bold leading-none text-[#0F172A] dark:text-white">
                    {btc.price}
                  </div>
                  <div className="mt-1 font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                    USD · P{btc.levelPosition ?? 50}
                  </div>
                </div>
                <RingMetric
                  value={snapshot.btcPredictionBands[0]?.pct ?? 73}
                  size={42}
                  strokeWidth={4.5}
                  color="indigo"
                  centerText={`${snapshot.btcPredictionBands[0]?.pct ?? 73}%`}
                />
              </div>
              <div className="mt-1 font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                {brent ? `Brent ${brent.price}` : 'Prob. ref. 15:00'}
              </div>
            </button>
          )}

          {/* IBEX 35 */}
          {ibex && (
            <button
              type="button"
              onClick={() => onSelectAsset('ibex')}
              className="glass-card flex flex-col justify-between rounded-2xl border-emerald-500/22 bg-gradient-to-br from-emerald-500/[0.09] via-transparent to-transparent p-3 text-left transition-transform active:scale-[0.98] dark:border-emerald-400/22 dark:from-emerald-500/[0.11] cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                  IBEX 35
                </span>
                {ibex.deltaDirection === 'down' ? (
                  <TrendingDown className="h-3.5 w-3.5 text-rose-500" />
                ) : (
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                )}
              </div>
              <div className="mt-1.5">
                <div className="font-display text-[21px] font-bold leading-none text-[#0F172A] dark:text-white">
                  {ibex.price}
                </div>
                <span
                  className={`mt-1 inline-flex rounded-md px-1.5 py-[1px] font-mono-num text-[10px] font-semibold ${
                    ibex.deltaDirection === 'down'
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {ibex.delta || '—'}
                </span>
              </div>
              <div className="mt-2 flex items-end justify-between gap-1">
                <span className="font-mono-num text-[9px] text-slate-500 dark:text-slate-400">
                  P{ibex.levelPosition ?? 50}
                </span>
                {ibex.sparkline && (
                  <Sparkline data={ibex.sparkline} direction={ibex.deltaDirection} width={62} height={24} />
                )}
              </div>
            </button>
          )}

          {/* WIDE DIVERGENT TILE: GAS TTF */}
          {ttf && (
            <button
              type="button"
              onClick={() => onSelectAsset('ttf')}
              className="glass-card glow-amber col-span-2 flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-amber-500/[0.10] via-transparent to-rose-500/[0.08] p-3.5 text-left transition-transform active:scale-[0.99] dark:from-amber-500/[0.12] dark:to-rose-500/[0.10] cursor-pointer"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    Gas TTF UE
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-amber-500/18 px-1.5 py-[1px] font-mono-num text-[9px] font-semibold uppercase text-amber-800 dark:text-amber-300">
                    <AlertTriangle className="h-2.5 w-2.5" />
                    Trampa 1 ene
                  </span>
                </div>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="font-display text-[26px] font-bold leading-none text-[#0F172A] dark:text-white">
                    {ttf.price}
                  </span>
                  <span className="rounded-md bg-rose-500/18 px-1.5 py-[1px] font-mono-num text-[10.5px] font-semibold text-rose-700 dark:text-rose-300">
                    {ttf.delta || '—'}
                  </span>
                </div>
                <div className="mt-1.5 flex items-center gap-2 font-mono-num text-[10px] text-slate-500 dark:text-slate-400">
                  <span>{ttf.delta30d || 'Mes'}</span>
                  <span>·</span>
                  <span className="text-rose-600 dark:text-rose-300">
                    Déficit −{snapshot.euGasReserves.deficitPoints.toString().replace('.', ',')} pp
                  </span>
                </div>
              </div>

              <div className="shrink-0">
                <RingMetric
                  value={snapshot.euGasReserves.current}
                  targetValue={snapshot.euGasReserves.average5y}
                  size={62}
                  strokeWidth={6}
                  color="rose"
                  centerText={`${snapshot.euGasReserves.current.toString().replace('.', ',')}%`}
                  label="Reservas"
                  sublabel={`Meta ${snapshot.euGasReserves.average5y}%`}
                />
              </div>
            </button>
          )}

          {/* WIDE EXTREME TILE: EUR/USD */}
          {eurusd && (
            <button
              type="button"
              onClick={() => onSelectAsset('eurusd')}
              className="glass-card glow-cyan col-span-2 rounded-2xl bg-gradient-to-r from-sky-500/[0.08] via-transparent to-rose-500/[0.08] p-3.5 text-left transition-transform active:scale-[0.99] dark:from-sky-500/[0.11] dark:to-rose-500/[0.10] cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[10px] font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    EUR / USD
                  </span>
                  <span className="rounded-full bg-rose-500/15 px-1.5 py-[1px] font-mono-num text-[9px] font-semibold uppercase text-rose-700 dark:text-rose-300">
                    {eurusd.delta || 'FX'}
                  </span>
                </div>
                <span className="font-display text-[22px] font-bold leading-none text-[#0F172A] dark:text-white">
                  {eurusd.price}
                </span>
              </div>

              <div className="mt-2.5">
                <div className="relative h-2 w-full rounded-full bg-slate-200 dark:bg-white/[0.09]">
                  <div
                    className="absolute inset-0 rounded-full opacity-90"
                    style={{
                      background:
                        'linear-gradient(90deg, #F43F5E 0%, #F59E0B 32%, #38BDF8 68%, #10B981 100%)',
                    }}
                  />
                  <span
                    className="absolute top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-rose-500 dark:border-[#0B1020]"
                    style={{
                      left: `${Math.max(6, Math.min(94, eurusd.levelPosition ?? 10))}%`,
                      boxShadow: '0 0 10px #FB7185',
                    }}
                  />
                  <span
                    className="absolute -top-[3px] h-[14px] w-[2px] rounded-full bg-sky-600 dark:bg-sky-300"
                    style={{ left: '68%' }}
                  />
                </div>
                <div className="mt-1.5 flex items-center justify-between font-mono-num text-[9.5px] text-slate-500 dark:text-slate-400">
                  <span className="text-rose-600 dark:text-rose-300">
                    P{eurusd.levelPosition ?? 10} rango anual
                  </span>
                  <span className="text-sky-700 dark:text-sky-300">Squeeze &gt; 1,0720</span>
                </div>
              </div>
            </button>
          )}
        </div>
      </section>

      {/* VISUAL SECTOR PULSE STRIP */}
      <section className="glass-card rounded-2xl p-2.5">
        <div className="mb-2 flex items-center justify-between px-0.5">
          <span className="font-mono-num text-[9.5px] font-bold uppercase tracking-[0.08em] text-slate-500 dark:text-slate-400">
            Pulso por sector hoy
          </span>
          <button
            type="button"
            onClick={() => onGoToMarkets('sectores')}
            className="inline-flex items-center gap-0.5 font-mono-num text-[10px] font-semibold text-sky-700 hover:underline dark:text-sky-300 cursor-pointer"
          >
            Scoreboard
            <ChevronRight className="h-3 w-3" />
          </button>
        </div>
        <div className="grid grid-cols-5 gap-1.5">
          {snapshot.sectorImpacts.map((sec) => {
            const tone =
              sec.verdict === 'a_favor'
                ? 'border-emerald-500/30 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                : sec.verdict === 'presion'
                  ? 'border-rose-500/30 bg-rose-500/12 text-rose-700 dark:text-rose-200'
                  : 'border-amber-500/30 bg-amber-500/12 text-amber-800 dark:text-amber-200'
            const arrow = sec.verdict === 'a_favor' ? '↑' : sec.verdict === 'presion' ? '↓' : '↔'
            return (
              <button
                key={sec.id}
                type="button"
                onClick={() => onGoToMarkets('sectores')}
                className={`flex flex-col items-center justify-center rounded-xl border py-1.5 text-center transition-transform active:scale-95 cursor-pointer ${tone}`}
              >
                <span className="font-display text-[13px] font-bold leading-none">{arrow}</span>
                <span className="mt-0.5 text-[9.5px] font-semibold leading-tight">
                  {shortSectorNames[sec.id] || sec.title.split(' ')[0]}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {showNotes && (
        <div className="flex items-center gap-2 rounded-xl border border-sky-500/25 bg-sky-500/[0.07] px-3 py-1.5 text-[11px] text-sky-900 dark:border-sky-400/20 dark:bg-sky-400/[0.08] dark:text-sky-200">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-sky-600 dark:text-sky-300" />
          <span>
            Toca cualquier término <strong className="font-semibold">subrayado con ⁱ</strong> para ver su nota institucional.
          </span>
        </div>
      )}

      {/* 3. LAS 3 ANOMALÍAS */}
      <section>
        <div className="mb-2 flex items-center gap-1.5 px-0.5">
          <Flame className="h-3.5 w-3.5 text-amber-500 dark:text-amber-400" />
          <h2 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-white">
            Las 3 claves del día
          </h2>
        </div>

        <div className={isDesktopWide ? 'grid grid-cols-3 gap-2.5 items-start' : 'space-y-2.5'}>
          {snapshot.anomalyStories.map((story) => {
            const isOpen = openStoryId === story.id
            const badgeGrad =
              story.number === '01'
                ? 'from-rose-500 to-orange-400'
                : story.number === '02'
                  ? 'from-sky-500 to-indigo-400'
                  : 'from-amber-500 to-rose-400'
            return (
              <article key={story.id} className="glass-card rounded-2xl p-3">
                <div className="flex items-start gap-2.5">
                  <span
                    className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${badgeGrad} font-display text-[11px] font-bold text-white shadow-sm`}
                  >
                    {story.number}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="font-mono-num text-[9.5px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {story.tag}
                    </span>
                    <h3 className="mt-0.5 font-display text-[14.5px] font-semibold leading-[1.22] text-[#0F172A] dark:text-white">
                      {story.title}
                    </h3>
                  </div>
                </div>

                <AnomalyMiniBars visualType={story.visualType} snapshot={snapshot} />

                <button
                  type="button"
                  onClick={() => setOpenStoryId(isOpen ? null : story.id)}
                  aria-expanded={isOpen}
                  className="mt-2.5 inline-flex w-full items-center justify-between rounded-xl border border-slate-200/80 bg-white/60 px-2.5 py-1.5 text-[11.5px] font-medium text-slate-800 transition-colors hover:bg-white dark:border-white/[0.08] dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/[0.09] cursor-pointer"
                >
                  <span className="inline-flex items-center gap-1.5">
                    <HelpCircle className="h-3.5 w-3.5 text-sky-600 dark:text-sky-400" />
                    Leer análisis socrático
                  </span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-slate-400 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isOpen && (
                  <div className="animate-note-reveal mt-2.5 space-y-2 rounded-xl border border-sky-500/20 bg-white/75 p-2.5 text-[12px] leading-[1.48] dark:border-sky-400/20 dark:bg-black/35">
                    <JargonText
                      text={story.summary}
                      showNotes={showNotes}
                      as="p"
                      className="text-slate-600 dark:text-slate-300"
                    />
                    <div className="border-t border-slate-200/70 pt-2 dark:border-white/[0.07]">
                      <p className="font-medium italic text-slate-700 dark:text-slate-200">
                        “{story.question}”
                      </p>
                      <JargonText
                        text={story.answer}
                        showNotes={showNotes}
                        as="p"
                        className="mt-1.5 text-slate-600 dark:text-slate-300"
                      />
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>

      {/* 4. RADAR SEÑAL VS RUIDO */}
      <section>
        <div className="mb-2 flex items-center gap-1.5 px-0.5">
          <Radio className="h-3.5 w-3.5 text-emerald-500 dark:text-emerald-400" />
          <h2 className="font-display text-[15px] font-semibold text-[#0F172A] dark:text-white">
            Radar señal vs. ruido
          </h2>
        </div>

        <div className="mb-2.5 flex flex-wrap gap-1.5">
          {(
            [
              { id: 'todas', label: `Todas (${snapshot.newsItems.length})` },
              { id: 'muy_probable', label: `● Señal (${countMuy})` },
              { id: 'poco_probable', label: `● Baja (${countPoco})` },
              { id: 'ruido_retail', label: `● Ruido (${countRuido})` },
            ] as { id: NewsFilter; label: string }[]
          ).map((f) => {
            const active = newsFilter === f.id
            const tint =
              f.id === 'muy_probable'
                ? 'text-emerald-700 dark:text-emerald-300'
                : f.id === 'poco_probable'
                  ? 'text-amber-700 dark:text-amber-300'
                  : f.id === 'ruido_retail'
                    ? 'text-rose-700 dark:text-rose-300'
                    : 'text-slate-600 dark:text-slate-300'
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setNewsFilter(f.id)}
                className={`rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'border-sky-500/40 bg-sky-500/18 text-sky-900 dark:border-sky-400/45 dark:bg-sky-400/20 dark:text-white'
                    : `border-slate-200/80 bg-white/70 dark:border-white/[0.08] dark:bg-white/[0.04] ${tint}`
                }`}
              >
                {f.label}
              </button>
            )
          })}
        </div>

        <div className={isDesktopWide ? 'grid grid-cols-2 gap-2.5' : 'space-y-2'}>
          {filteredNews.map((n) => {
            const isExpanded = expandedNewsId === n.id
            const barColor =
              n.tier === 'muy_probable'
                ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.65)]'
                : n.tier === 'poco_probable'
                  ? 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.65)]'
                  : 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.65)]'
            const labelClass =
              n.tier === 'muy_probable'
                ? 'text-emerald-700 dark:text-emerald-300'
                : n.tier === 'poco_probable'
                  ? 'text-amber-700 dark:text-amber-300'
                  : 'text-rose-700 dark:text-rose-300'

            return (
              <article key={n.id} className="glass-card relative overflow-hidden rounded-2xl">
                <span className={`absolute bottom-2.5 left-0 top-2.5 w-[3.5px] rounded-r-full ${barColor}`} />
                <button
                  type="button"
                  onClick={() => setExpandedNewsId(isExpanded ? null : n.id)}
                  className="flex w-full items-start justify-between gap-2 py-2.5 pl-3.5 pr-3 text-left cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className={`font-mono-num text-[9.5px] font-semibold uppercase tracking-wider ${labelClass}`}>
                      {n.tierLabel}
                    </div>
                    <h3 className="mt-0.5 text-[12.5px] font-semibold leading-[1.32] text-[#0F172A] dark:text-white">
                      {n.title}
                    </h3>
                  </div>
                  <ChevronDown
                    className={`mt-1 h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
                      isExpanded ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {isExpanded && (
                  <div className="animate-note-reveal border-t border-slate-200/70 px-3.5 pb-3 pt-2 dark:border-white/[0.07]">
                    <JargonText
                      text={n.detail}
                      showNotes={showNotes}
                      as="p"
                      className="text-[12px] leading-[1.48] text-slate-600 dark:text-slate-300"
                    />
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {n.impactAssets.map((aid) => {
                        const asset = byId(aid)
                        if (!asset) return null
                        return (
                          <button
                            key={aid}
                            type="button"
                            onClick={() => onSelectAsset(aid)}
                            className="rounded-md bg-slate-100 px-2 py-0.5 font-mono-num text-[10px] font-medium text-slate-700 hover:bg-sky-500/15 hover:text-sky-700 dark:bg-white/[0.07] dark:text-slate-200 dark:hover:bg-sky-400/20 dark:hover:text-sky-200 cursor-pointer"
                          >
                            {asset.ticker}
                          </button>
                        )
                      })}
                    </div>
                  </div>
                )}
              </article>
            )
          })}
        </div>
      </section>
    </div>
  )
}
