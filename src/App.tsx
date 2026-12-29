import { useEffect, useRef, useState } from 'react'
import { BASE_SNAPSHOT, LIVE_SNAPSHOT, type DossierSnapshot } from './data/dossierData'
import { deleteEdition, loadEditions, saveImportedEdition } from './utils/storage'
import { TopBar } from './components/TopBar'
import { BottomNav, type TabId } from './components/BottomNav'
import { PulsoView } from './components/PulsoView'
import { MercadosView } from './components/MercadosView'
import { HorizontesView } from './components/HorizontesView'
import { CausalSheet } from './components/CausalSheet'
import { AppModals, type AppModalType } from './components/AppModals'

function useIsDesktopViewport(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true,
  )

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)')
    const onChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches)
    setIsDesktop(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  return isDesktop
}

export default function App() {
  const isDesktopViewport = useIsDesktopViewport()
  const [previewMode, setPreviewMode] = useState<'mobile' | 'desktop'>('desktop')
  const [darkMode, setDarkMode] = useState(true)
  const [showNotes, setShowNotes] = useState(true)
  const [activeTab, setActiveTab] = useState<TabId>('pulso')
  const [marketsInitialMode, setMarketsInitialMode] = useState<'activos' | 'sectores'>('activos')
  const [selectedAssetId, setSelectedAssetId] = useState<string | null>(null)
  const [activeModal, setActiveModal] = useState<AppModalType>(null)
  const scrollRef = useRef<HTMLDivElement>(null)

  const [editions, setEditions] = useState<DossierSnapshot[]>(() =>
    loadEditions(LIVE_SNAPSHOT, BASE_SNAPSHOT),
  )
  const [activeEditionId, setActiveEditionId] = useState<string>(LIVE_SNAPSHOT.id)

  const activeSnapshot =
    editions.find((e) => e.id === activeEditionId) || editions[0] || LIVE_SNAPSHOT

  const isDesktopWide = isDesktopViewport && previewMode === 'desktop'
  const selectedAsset = selectedAssetId
    ? activeSnapshot.assets.find((a) => a.id === selectedAssetId) ?? null
    : null
  const anomalyCount = activeSnapshot.assets.filter((a) => a.isAnomaly).length

  useEffect(() => {
    const root = document.documentElement
    if (darkMode) root.classList.add('dark')
    else root.classList.remove('dark')
  }, [darkMode])

  const handleChangeTab = (tab: TabId) => {
    setActiveTab(tab)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const handleGoToMarkets = (mode: 'activos' | 'sectores' = 'activos') => {
    setMarketsInitialMode(mode)
    setActiveTab('mercados')
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const handleImportSnapshot = (snapshot: DossierSnapshot) => {
    saveImportedEdition(snapshot)
    setEditions(loadEditions(LIVE_SNAPSHOT, BASE_SNAPSHOT))
    setActiveEditionId(snapshot.id)
    setActiveTab('pulso')
    setSelectedAssetId(null)
    if (scrollRef.current) scrollRef.current.scrollTop = 0
  }

  const handleDeleteEdition = (id: string) => {
    deleteEdition(id)
    const next = loadEditions(LIVE_SNAPSHOT, BASE_SNAPSHOT)
    setEditions(next)
    if (activeEditionId === id) setActiveEditionId(LIVE_SNAPSHOT.id)
  }

  return (
    <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-[#DCE3F0] transition-colors dark:bg-[#04060D]">
      <div
        className={`flex flex-1 items-center justify-center overflow-hidden ${
          isDesktopViewport && previewMode === 'mobile' ? 'p-4' : ''
        }`}
      >
        <div
          className={`mesh-shell relative flex flex-col overflow-hidden transition-all duration-300 ${
            !isDesktopViewport
              ? 'h-full w-full'
              : previewMode === 'mobile'
                ? 'h-full max-h-[840px] w-[390px] rounded-[36px] border-[6px] border-slate-800 shadow-[0_32px_90px_rgba(0,0,0,0.55)] dark:border-[#1E2538] dark:shadow-[0_35px_100px_rgba(0,0,0,0.85)]'
                : 'h-full w-full max-w-[1200px] border-x border-slate-300/60 dark:border-white/[0.07]'
          }`}
        >
          <TopBar
            snapshot={activeSnapshot}
            darkMode={darkMode}
            onToggleDark={() => setDarkMode((d) => !d)}
            showNotes={showNotes}
            onToggleNotes={() => setShowNotes((n) => !n)}
            onOpenImport={() => setActiveModal('import')}
            onOpenHistory={() => setActiveModal('history')}
            showPreviewToggle={isDesktopViewport}
            previewMode={previewMode}
            onTogglePreview={() =>
              setPreviewMode((m) => (m === 'desktop' ? 'mobile' : 'desktop'))
            }
          />

          <main
            ref={scrollRef}
            className={`custom-scroll flex-1 overflow-y-auto overflow-x-hidden ${
              isDesktopWide ? 'px-4' : ''
            }`}
          >
            {activeTab === 'pulso' && (
              <PulsoView
                snapshot={activeSnapshot}
                showNotes={showNotes}
                onSelectAsset={(id) => setSelectedAssetId(id)}
                onGoToMarkets={handleGoToMarkets}
                isDesktopWide={isDesktopWide}
              />
            )}
            {activeTab === 'mercados' && (
              <MercadosView
                snapshot={activeSnapshot}
                showNotes={showNotes}
                onSelectAsset={(id) => setSelectedAssetId(id)}
                selectedAssetId={selectedAssetId}
                isDesktopWide={isDesktopWide}
                initialViewMode={marketsInitialMode}
              />
            )}
            {activeTab === 'horizontes' && (
              <HorizontesView
                snapshot={activeSnapshot}
                showNotes={showNotes}
                onSelectAsset={(id) => setSelectedAssetId(id)}
                isDesktopWide={isDesktopWide}
              />
            )}
          </main>

          <BottomNav
            activeTab={activeTab}
            onChangeTab={handleChangeTab}
            anomalyCount={anomalyCount}
          />

          <CausalSheet
            asset={selectedAsset}
            snapshot={activeSnapshot}
            onClose={() => setSelectedAssetId(null)}
            onSelectAsset={(id) => setSelectedAssetId(id)}
            showNotes={showNotes}
            isDesktopWide={isDesktopWide}
          />

          <AppModals
            modal={activeModal}
            onClose={() => setActiveModal(null)}
            editions={editions}
            activeEditionId={activeEditionId}
            onSelectEdition={(id) => {
              setActiveEditionId(id)
              setSelectedAssetId(null)
              if (scrollRef.current) scrollRef.current.scrollTop = 0
            }}
            onImportSnapshot={handleImportSnapshot}
            onDeleteEdition={handleDeleteEdition}
          />
        </div>
      </div>
    </div>
  )
}
