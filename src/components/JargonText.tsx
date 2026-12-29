import React, { useMemo, useState } from 'react'
import { Info, X } from 'lucide-react'
import { findGlossaryEntry, type GlossaryEntry } from '../data/jargonGlossary'

interface JargonTextProps {
  text: string
  showNotes: boolean
  className?: string
  as?: 'p' | 'span' | 'div'
}

type Segment =
  | { type: 'text'; value: string }
  | { type: 'term'; value: string; entry: GlossaryEntry }

function parseSegments(input: string): Segment[] {
  const regex = /\[\[([^\]]+)\]\]/g
  const parts: Segment[] = []
  let lastIndex = 0
  let match: RegExpExecArray | null

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', value: input.slice(lastIndex, match.index) })
    }
    const raw = match[1]
    const entry = findGlossaryEntry(raw)
    if (entry) {
      parts.push({ type: 'term', value: raw, entry })
    } else {
      parts.push({ type: 'text', value: raw })
    }
    lastIndex = regex.lastIndex
  }

  if (lastIndex < input.length) {
    parts.push({ type: 'text', value: input.slice(lastIndex) })
  }

  return parts
}

export const JargonText: React.FC<JargonTextProps> = ({
  text,
  showNotes,
  className = '',
  as = 'div',
}) => {
  const [activeEntry, setActiveEntry] = useState<GlossaryEntry | null>(null)
  const segments = useMemo(() => parseSegments(text), [text])

  const Container = as

  const handleToggle = (entry: GlossaryEntry, e: React.MouseEvent) => {
    e.stopPropagation()
    setActiveEntry((prev) => (prev?.id === entry.id ? null : entry))
  }

  return (
    <Container className={className}>
      {segments.map((seg, i) => {
        if (seg.type === 'text' || !showNotes) {
          return <React.Fragment key={i}>{seg.value}</React.Fragment>
        }

        const isActive = activeEntry?.id === seg.entry.id

        return (
          <button
            key={i}
            type="button"
            onClick={(e) => handleToggle(seg.entry, e)}
            aria-expanded={isActive}
            title={`Ver nota sobre ${seg.entry.term}`}
            className={`inline-flex items-baseline gap-[2px] rounded-[4px] px-[2px] -mx-[1px] align-baseline font-medium transition-colors cursor-pointer underline decoration-dotted decoration-[1.25px] underline-offset-[3px] ${
              isActive
                ? 'bg-sky-500/20 text-sky-900 decoration-sky-600 dark:bg-sky-400/20 dark:text-sky-100 dark:decoration-sky-300'
                : 'text-sky-700 decoration-sky-500/65 hover:bg-sky-500/10 dark:text-sky-300 dark:decoration-sky-400/60 dark:hover:bg-sky-400/15'
            }`}
          >
            <span>{seg.value}</span>
            <sup
              className="inline-flex h-[11px] w-[11px] items-center justify-center rounded-full bg-sky-500/18 text-[8px] font-bold leading-none text-sky-700 dark:bg-sky-400/22 dark:text-sky-200 -top-[0.35em] shrink-0"
              aria-hidden="true"
            >
              i
            </sup>
          </button>
        )
      })}

      {showNotes && activeEntry && (
        <span
          role="note"
          onClick={(e) => e.stopPropagation()}
          className="animate-note-reveal mt-2 block w-full rounded-xl border border-sky-500/30 bg-sky-50/92 p-2.5 text-left text-[11.5px] leading-[1.42] text-slate-800 shadow-md backdrop-blur-md dark:border-sky-400/30 dark:bg-[#0E1A2E]/95 dark:text-sky-50"
        >
          <span className="mb-1 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono-num text-[10px] font-bold uppercase tracking-wide text-sky-700 dark:text-sky-300">
              <Info className="h-3.5 w-3.5 shrink-0" />
              Nota · {activeEntry.term}
            </span>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation()
                setActiveEntry(null)
              }}
              aria-label="Cerrar nota"
              className="rounded-md p-0.5 text-sky-700/80 hover:bg-sky-500/15 dark:text-sky-300/80 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
          <span className="block text-slate-700 dark:text-slate-200">{activeEntry.shortDef}</span>
          <span className="mt-1.5 block border-t border-sky-500/20 pt-1.5 text-[11px] text-sky-900 dark:border-sky-400/20 dark:text-sky-200/90">
            <strong className="font-semibold">Hoy: </strong>
            {activeEntry.inPractice}
          </span>
        </span>
      )}
    </Container>
  )
}
