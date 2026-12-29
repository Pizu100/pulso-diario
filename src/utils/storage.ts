import type { DossierSnapshot } from '../data/dossierData'

const STORAGE_KEY = 'pulso_editions_v1'
const MAX_SAVED_EDITIONS = 25

function safeRead(): DossierSnapshot[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function safeWrite(list: DossierSnapshot[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_SAVED_EDITIONS)))
  } catch {
    // Ignore quota errors gracefully
  }
}

export function loadEditions(
  liveDefault: DossierSnapshot,
  sampleDec29: DossierSnapshot,
): DossierSnapshot[] {
  const saved = safeRead().filter((e) => e && typeof e.id === 'string' && Array.isArray(e.assets))
  const byId = new Map<string, DossierSnapshot>()

  // Always include current live edition first
  byId.set(liveDefault.id, liveDefault)

  // Archive any previously saved editions (skip stale duplicate of today's live id)
  for (const item of saved) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item)
    }
  }

  // Always keep the user's rich Dec 29 Gemini dossier accessible as reference
  if (!byId.has(sampleDec29.id)) {
    byId.set(sampleDec29.id, sampleDec29)
  }

  // Auto-persist the live snapshot so tomorrow it becomes part of local history
  const storedArchive = saved.filter((e) => e.id !== liveDefault.id && e.id !== sampleDec29.id)
  safeWrite([liveDefault, ...storedArchive])

  return Array.from(byId.values())
}

export function saveImportedEdition(snapshot: DossierSnapshot): DossierSnapshot[] {
  const current = safeRead()
  const next = [snapshot, ...current.filter((e) => e.id !== snapshot.id)]
  safeWrite(next)
  return next
}

export function deleteEdition(id: string): DossierSnapshot[] {
  const current = safeRead()
  const next = current.filter((e) => e.id !== id)
  safeWrite(next)
  return next
}

export function exportEditionJson(snapshot: DossierSnapshot) {
  const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `pulso_${snapshot.id.replace(/[^a-zA-Z0-9_-]/g, '_')}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  URL.revokeObjectURL(url)
}

export function clearRememberedPassword() {
  try {
    localStorage.removeItem('pulso_pw')
  } catch {
    // ignore
  }
  window.location.reload()
}
