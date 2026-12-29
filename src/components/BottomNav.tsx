import React from 'react'
import { Activity, Compass, LayoutGrid } from 'lucide-react'

export type TabId = 'pulso' | 'mercados' | 'horizontes'

interface BottomNavProps {
  activeTab: TabId
  onChangeTab: (tab: TabId) => void
  anomalyCount?: number
}

const ITEMS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'pulso', label: 'Pulso', icon: Activity },
  { id: 'mercados', label: 'Mercados', icon: LayoutGrid },
  { id: 'horizontes', label: 'Horizontes', icon: Compass },
]

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  anomalyCount = 6,
}) => {
  return (
    <div className="shrink-0 z-20 px-3 pb-2.5 pt-1.5">
      <nav
        aria-label="Navegación principal"
        className="mx-auto grid max-w-md grid-cols-3 gap-1 rounded-2xl border border-slate-300/60 bg-white/80 p-1 shadow-[0_10px_30px_rgba(15,23,42,0.12)] backdrop-blur-2xl dark:border-white/[0.12] dark:bg-[#101628]/88 dark:shadow-[0_12px_36px_rgba(0,0,0,0.65)]"
      >
        {ITEMS.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChangeTab(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex min-h-[44px] flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1 text-[10.5px] font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-gradient-to-b from-sky-500/20 to-indigo-500/15 text-sky-900 ring-1 ring-sky-500/30 dark:from-white/[0.14] dark:to-white/[0.06] dark:text-white dark:ring-white/[0.14]'
                  : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              <span className="relative inline-flex">
                <Icon className="h-[17px] w-[17px]" />
                {id === 'mercados' && anomalyCount > 0 && (
                  <span className="absolute -right-2.5 -top-1 inline-flex h-[14px] min-w-[14px] items-center justify-center rounded-full bg-rose-500 px-1 font-mono-num text-[8.5px] font-bold leading-none text-white shadow-[0_0_8px_rgba(244,63,94,0.65)]">
                    {anomalyCount}
                  </span>
                )}
              </span>
              <span>{label}</span>
            </button>
          )
        })}
      </nav>
    </div>
  )
}
