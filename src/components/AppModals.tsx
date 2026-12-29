import React, { useMemo, useRef, useState } from 'react'
import {
  Calendar,
  CheckCircle2,
  Download,
  FileText,
  Lock,
  Sparkles,
  Trash2,
  UploadCloud,
  X,
} from 'lucide-react'
import type { DossierSnapshot } from '../data/dossierData'
import { parseGeminiDossier } from '../utils/dossierParser'
import { clearRememberedPassword, exportEditionJson } from '../utils/storage'

export type AppModalType = 'import' | 'history' | null

interface AppModalsProps {
  modal: AppModalType
  onClose: () => void
  editions: DossierSnapshot[]
  activeEditionId: string
  onSelectEdition: (id: string) => void
  onImportSnapshot: (snapshot: DossierSnapshot) => void
  onDeleteEdition: (id: string) => void
}

export const AppModals: React.FC<AppModalsProps> = ({
  modal,
  onClose,
  editions,
  activeEditionId,
  onSelectEdition,
  onImportSnapshot,
  onDeleteEdition,
}) => {
  const [rawText, setRawText] = useState('')
  const [importError, setImportError] = useState('')
  const [dragActive, setDragActive] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const previewStats = useMemo(() => {
    if (rawText.trim().length < 40) return null
    try {
      return parseGeminiDossier(rawText).stats
    } catch {
      return null
    }
  }, [rawText])

  if (!modal) return null

  const handleFileRead = async (file: File) => {
    try {
      const content = await file.text()
      setRawText(content)
      setImportError('')
    } catch {
      setImportError('No se pudo leer el archivo. Prueba con .txt o .md.')
    }
  }

  const handleProcess = () => {
    if (rawText.trim().length < 40) {
      setImportError('Pega un texto de dossier más completo (mínimo ~40 caracteres).')
      return
    }
    try {
      const { snapshot } = parseGeminiDossier(rawText)
      onImportSnapshot(snapshot)
      setRawText('')
      setImportError('')
      onClose()
    } catch {
      setImportError('Error procesando el dossier. Comprueba el formato.')
    }
  }

  const hasSavedPassword =
    typeof window !== 'undefined' && Boolean(localStorage.getItem('pulso_pw'))

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <button
        type="button"
        aria-label="Cerrar ventana"
        onClick={onClose}
        className="animate-fade-in absolute inset-0 bg-[#03050C]/70 backdrop-blur-[5px] cursor-pointer"
      />

      <div className="animate-modal-pop glass-card-elevated relative z-10 flex max-h-[88%] w-full max-w-[390px] flex-col overflow-hidden rounded-[24px]">
        <div className="flex shrink-0 items-start justify-between gap-2 border-b border-slate-200/75 px-4 py-3 dark:border-white/[0.08]">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full border border-sky-500/30 bg-sky-500/14 px-2 py-0.5 font-mono-num text-[9px] font-bold uppercase tracking-wide text-sky-800 dark:text-sky-200">
              {modal === 'import' ? 'Procesado local · 100% en navegador' : `${editions.length} ediciones`}
            </span>
            <h3 className="mt-1.5 font-display text-[17px] font-bold text-[#0F172A] dark:text-white">
              {modal === 'import' ? 'Importar dossier de Gemini' : 'Histórico de dossiers'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded-full border border-slate-300/70 bg-white/80 p-1.5 text-slate-600 dark:border-white/[0.12] dark:bg-white/[0.06] dark:text-slate-300 cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="custom-scroll flex-1 space-y-3 overflow-y-auto p-4 text-[12px] text-slate-600 dark:text-slate-300">
          {modal === 'import' ? (
            <>
              <p className="leading-snug">
                Pega tu última respuesta de Gemini o sube un archivo <code className="font-mono-num">.md</code> / <code className="font-mono-num">.txt</code>. Pulso extrae precios, variaciones, noticias (<span className="text-emerald-500">●</span>/<span className="text-amber-400">●</span>/<span className="text-rose-500">●</span>), preguntas socráticas y escenarios de forma local.
              </p>

              {/* Drop zone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragActive(true)
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragActive(false)
                  const f = e.dataTransfer.files?.[0]
                  if (f) void handleFileRead(f)
                }}
                onClick={() => fileInputRef.current?.click()}
                className={`rounded-2xl border border-dashed p-3.5 text-center transition-colors cursor-pointer ${
                  dragActive
                    ? 'border-sky-500 bg-sky-500/15'
                    : 'border-sky-500/35 bg-sky-500/[0.05] hover:bg-sky-500/[0.09] dark:bg-sky-400/[0.05]'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".md,.txt,text/plain,text/markdown"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) void handleFileRead(f)
                  }}
                />
                <UploadCloud className="mx-auto h-6 w-6 text-sky-500 dark:text-sky-300" />
                <div className="mt-1 text-[12px] font-semibold text-[#0F172A] dark:text-white">
                  Subir archivo .md / .txt
                </div>
                <div className="text-[10.5px] text-slate-500 dark:text-slate-400">
                  o pega el texto de Gemini debajo
                </div>
              </div>

              <textarea
                value={rawText}
                onChange={(e) => {
                  setRawText(e.target.value)
                  if (importError) setImportError('')
                }}
                rows={5}
                placeholder="[INICIANDO PROTOCOLO COT MULTI-AGENTE...] o cualquier resumen diario de mercado..."
                className="w-full resize-none rounded-xl border border-slate-300/70 bg-white/80 p-2.5 font-mono-num text-[11px] text-slate-800 outline-none focus:border-sky-500 dark:border-white/[0.1] dark:bg-black/35 dark:text-slate-100"
              />

              {previewStats && (
                <div className="flex flex-wrap gap-1.5 rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-2 font-mono-num text-[10px] font-semibold text-emerald-800 dark:text-emerald-200">
                  <Sparkles className="h-3.5 w-3.5 shrink-0" />
                  <span>{previewStats.matchedAssets} activos</span>
                  <span>·</span>
                  <span>{previewStats.parsedNews} noticias</span>
                  <span>·</span>
                  <span>{previewStats.parsedQuestions} preg.</span>
                  <span>·</span>
                  <span>{previewStats.parsedHorizons} horiz.</span>
                </div>
              )}

              {importError && (
                <div className="rounded-lg bg-rose-500/15 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 dark:text-rose-200">
                  {importError}
                </div>
              )}

              <button
                type="button"
                onClick={handleProcess}
                className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-600 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_6px_18px_rgba(14,165,233,0.35)] transition-transform active:scale-[0.99] cursor-pointer"
              >
                <FileText className="h-4 w-4" />
                Procesar y activar dossier
              </button>

              <button
                type="button"
                onClick={() => {
                  onSelectEdition('sample-2026-12-29')
                  onClose()
                }}
                className="w-full rounded-xl border border-slate-300/60 bg-white/60 py-2 text-[11.5px] font-semibold text-slate-700 hover:bg-white dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-200 cursor-pointer"
              >
                Cargar dossier de ejemplo (29 dic Gemini)
              </button>
            </>
          ) : (
            <>
              <div className="space-y-2">
                {editions.map((ed) => {
                  const isActive = ed.id === activeEditionId
                  const canDelete = ed.source === 'gemini'
                  const sourceBadge =
                    ed.source === 'live'
                      ? 'bg-emerald-500/18 text-emerald-700 dark:text-emerald-200'
                      : ed.source === 'gemini'
                        ? 'bg-sky-500/18 text-sky-700 dark:text-sky-200'
                        : 'bg-amber-500/18 text-amber-800 dark:text-amber-200'
                  const sourceLabel =
                    ed.source === 'live' ? 'Auto-Live' : ed.source === 'gemini' ? 'Gemini' : 'Ejemplo'

                  return (
                    <div
                      key={ed.id}
                      className={`rounded-2xl border p-3 transition-colors ${
                        isActive
                          ? 'border-sky-500/45 bg-sky-500/12 dark:border-sky-400/40 dark:bg-sky-400/12'
                          : 'border-slate-200/80 bg-white/65 dark:border-white/[0.08] dark:bg-white/[0.03]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          onSelectEdition(ed.id)
                          onClose()
                        }}
                        className="w-full text-left cursor-pointer"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono-num text-[9.5px]">
                          <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                            <Calendar className="h-3 w-3" />
                            {ed.meta.dateShort} · {ed.meta.cutoff}
                          </span>
                          <span className={`rounded-full px-1.5 py-[1px] font-bold uppercase ${sourceBadge}`}>
                            {sourceLabel}
                          </span>
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-2">
                          <span className="line-clamp-2 text-[12px] font-semibold text-[#0F172A] dark:text-white">
                            {ed.meta.headline}
                          </span>
                          {isActive && (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-sky-600 dark:text-sky-300" />
                          )}
                        </div>
                      </button>

                      <div className="mt-2 flex items-center justify-end gap-1.5 border-t border-slate-200/60 pt-1.5 dark:border-white/[0.07]">
                        <button
                          type="button"
                          onClick={() => exportEditionJson(ed)}
                          className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-slate-600 hover:bg-slate-200/60 dark:text-slate-300 dark:hover:bg-white/[0.08] cursor-pointer"
                        >
                          <Download className="h-3 w-3" />
                          JSON
                        </button>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteEdition(ed.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-rose-600 hover:bg-rose-500/15 dark:text-rose-300 cursor-pointer"
                          >
                            <Trash2 className="h-3 w-3" />
                            Borrar
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>

              {hasSavedPassword && (
                <button
                  type="button"
                  onClick={clearRememberedPassword}
                  className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300/60 bg-white/60 py-2 text-[11px] font-semibold text-slate-600 hover:text-rose-600 dark:border-white/[0.1] dark:bg-white/[0.04] dark:text-slate-300 dark:hover:text-rose-300 cursor-pointer"
                >
                  <Lock className="h-3.5 w-3.5" />
                  Bloquear y olvidar contraseña en este dispositivo
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
