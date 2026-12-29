import React from 'react'
import { Activity, ChevronDown, Info, Monitor, Moon, Plus, Smartphone, Sun } from 'lucide-react'
import type { DossierSnapshot } from '../data/dossierData'

interface TopBarProps {
  snapshot: DossierSnapshot
  darkMode: boolean
  onToggleDark: () => void
  showNotes: boolean
  onToggleNotes: () => void
  onOpenImport: () => void
  onOpenHistory: () => void
  showPreviewToggle?: boolean
  previewMode?: 'mobile' | 'desktop'
  onTogglePreview?: () => void
}

export const TopBar: React.FC<TopBarProps> = ({
  snapshot,
  darkMode,
  onToggleDark,
  showNotes,
  onToggleNotes,
  onOpenImport,
  onOpenHistory,
  showPreviewToggle = false,
  previewMode = 'desktop',
  onTogglePreview,
}) => {
  const sourceDot =
    snapshot.source === 'live'
      ? 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.75)]'
      : snapshot.source === 'gemini'
        ? 'bg-sky-500 shadow-[0_0_6px_rgba(56,189,248,0.75)]'
        : 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]'

  const sourceTitle =
    snapshot.source === 'live'
      ? `Datos en vivo (${snapshot.liveCount ?? 24}/${snapshot.totalTracked ?? 25})`
      : snapshot.source === 'gemini'
        ? 'Dossier importado de Gemini'
        : 'Dossier de referencia (29 dic)'

  return (
    <header className="shrink-0 z-20 flex items-center justify-between gap-2 border-b border-slate-200/70 bg-white/65 px-3.5 py-2.5 backdrop-blur-xl dark:border-white/[0.08] dark:bg-[#080C18]/75">
      {/* Brand mark + Date / History pill */}
      <div className="flex min-w-0 items-center gap-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_4px_14px_rgba(56,189,248,0.4)]">
            <Activity className="h-3.5 w-3.5 stroke-[2.5]" />
          </span>
          <span className="font-display text-[15.5px] font-bold tracking-tight text-[#0F172A] dark:text-white">
            {snapshot.meta.brand}
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex items-center gap-1.5 rounded-full border border-slate-300/60 bg-white/75 px-2.5 py-1 font-mono-num text-[10px] font-semibold text-slate-600 transition-colors hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-white cursor-pointer whitespace-nowrap"
          title={`${sourceTitle} · Abrir histórico`}
        >
          <span className={`h-1.5 w-1.5 shrink-0 rounded-full ${sourceDot}`} />
          <span>{snapshot.meta.dateShort}</span>
          <ChevronDown className="h-3 w-3 opacity-70" />
        </button>
      </div>

      {/* Controls */}
      <div className="flex shrink-0 items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleNotes}
          aria-pressed={showNotes}
          title={
            showNotes
              ? 'Ocultar notas de jerga institucional'
              : 'Mostrar notas de jerga institucional'
          }
          className={`inline-flex h-8 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
            showNotes
              ? 'border-sky-500/40 bg-sky-500/15 text-sky-800 shadow-[0_0_12px_rgba(56,189,248,0.2)] dark:border-sky-400/40 dark:bg-sky-400/16 dark:text-sky-200'
              : 'border-slate-300/60 bg-white/70 text-slate-500 dark:border-white/[0.09] dark:bg-white/[0.04] dark:text-slate-400'
          }`}
        >
          <Info className="h-3.5 w-3.5 shrink-0" />
          <span>Notas</span>
        </button>

        {showPreviewToggle && onTogglePreview && (
          <button
            type="button"
            onClick={onTogglePreview}
            aria-label={
              previewMode === 'mobile' ? 'Expandir a vista escritorio' : 'Probar vista móvil 390px'
            }
            title={
              previewMode === 'mobile' ? 'Vista escritorio' : 'Vista móvil (390px)'
            }
            className="hidden md:inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300/60 bg-white/75 text-slate-600 transition-colors hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-white cursor-pointer"
          >
            {previewMode === 'mobile' ? (
              <Monitor className="h-3.5 w-3.5" />
            ) : (
              <Smartphone className="h-3.5 w-3.5" />
            )}
          </button>
        )}

        <button
          type="button"
          onClick={onToggleDark}
          aria-label={darkMode ? 'Cambiar a modo claro espacial' : 'Cambiar a modo oscuro'}
          title={darkMode ? 'Modo claro espacial' : 'Modo oscuro glass'}
          className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-slate-300/60 bg-white/75 text-slate-600 transition-colors hover:text-slate-900 dark:border-white/[0.1] dark:bg-white/[0.05] dark:text-slate-300 dark:hover:text-white cursor-pointer"
        >
          {darkMode ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
        </button>

        <button
          type="button"
          onClick={onOpenImport}
          aria-label="Importar dossier de Gemini"
          title="Importar dossier de Gemini"
          className="inline-flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_4px_14px_rgba(56,189,248,0.38)] transition-transform active:scale-95 cursor-pointer"
        >
          <Plus className="h-4 w-4" />
        </button>
      </div>
    </header>
  )
}
