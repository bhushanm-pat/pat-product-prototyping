/**
 * EditorLayout Component - Ported from mdimension
 * The main layout wrapper for the demo UI.
 * Complete CSS isolation: Demo UI uses [data-demo-ui], App uses [data-app], BO uses [data-bo]
 */

import React, { lazy, Suspense, useEffect } from 'react'
import { AnimatePresence, m } from 'motion/react'
import { useShallow } from 'zustand/react/shallow'
import { DEFAULT_BO_CATEGORY, isBOCategory } from '@/backoffice/config/boCategories'
import { useLayoutStore, type BOCategory, type LayoutStore } from '@/stores/layoutStore'
import { EditorTopBar } from './EditorTopBar'
import { EditorLeftPanel } from './EditorLeftPanel'
import { EditorRightPanel } from './EditorRightPanel'
import { DemoUiStateMirror } from '../diagnostics/DemoUiStateMirror'
import { useMediaQuery } from '@/demo-ui/hooks/useMediaQuery'
import { COMPACT_PANEL_MEDIA_QUERY } from '@/demo-ui/lib/compactPanelState'
import { sx } from '@/shared/utils/sx'

const BackofficeContainer = lazy(() =>
  import('@/backoffice/components/layout/BackofficeContainer').then(({ BackofficeContainer }) => ({
    default: BackofficeContainer,
  })),
)

const AccountContainer = lazy(() =>
  import('@/backoffice/components/layout/AccountContainer').then(({ AccountContainer }) => ({
    default: AccountContainer,
  })),
)

const PaymentContainer = lazy(() =>
  import('@/backoffice/components/layout/PaymentContainer').then(({ PaymentContainer }) => ({
    default: PaymentContainer,
  })),
)

function resolveBOCategory(category: string): BOCategory {
  return isBOCategory(category) ? category : DEFAULT_BO_CATEGORY
}

interface EditorLayoutProps {
  children?: React.ReactNode
}

/**
 * Renders the Editor Layout mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const EditorLayout: React.FC<EditorLayoutProps> = ({ children }) => {
  const {
    leftPanelVisible,
    rightPanelVisible,
    showLeftPanel,
    showRightPanel,
    setLeftPanel,
    theme,
    accent,
    activeMode,
    boCategory,
    setBOCategory,
  } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      leftPanelVisible: state.activeMode === 'fe' ? state.showLeftPanel : false,
      rightPanelVisible: state.activeMode === 'fe' ? state.showRightPanel : false,
      showLeftPanel: state.showLeftPanel,
      showRightPanel: state.showRightPanel,
      setLeftPanel: state.setLeftPanel,
      theme: state.theme,
      accent: state.accent,
      activeMode: state.activeMode,
      boCategory: state.boCategory,
      setBOCategory: state.setBOCategory,
    })),
  )
  const isCompactPanelLayout = useMediaQuery(COMPACT_PANEL_MEDIA_QUERY)
  const boCategoryKey: string = boCategory
  const resolvedBOCategory = resolveBOCategory(boCategoryKey)

  useEffect(() => {
    if (activeMode === 'fe' && isCompactPanelLayout && showLeftPanel && showRightPanel) {
      setLeftPanel(false)
    }
  }, [activeMode, isCompactPanelLayout, setLeftPanel, showLeftPanel, showRightPanel])

  useEffect(() => {
    if (boCategoryKey !== resolvedBOCategory) {
      setBOCategory(resolvedBOCategory)
    }
  }, [boCategoryKey, resolvedBOCategory, setBOCategory])

  const panelVariants = {
    hiddenLeft: { x: -340, opacity: 0, scale: 0.95 },
    visible: {
      x: 0,
      opacity: 1,
      scale: 1,
      transition: {
        type: 'spring' as const,
        damping: 25,
        stiffness: 300,
        mass: 0.8,
      },
    },
    hiddenRight: { x: 340, opacity: 0, scale: 0.95 },
  }

  return (
    <div className='relative h-screen supports-[height:100dvh]:h-[100dvh] w-screen overflow-hidden'>
      {/* 1. Content Layer - switches between PlayFame and Backoffice based on mode */}
      {activeMode === 'fe' ? (
        <div data-app className='absolute inset-0 z-0 overflow-hidden'>
          {children}
        </div>
      ) : (
        <div className='absolute inset-0 z-0 overflow-hidden pt-14'>
          <Suspense fallback={null}>
            {resolvedBOCategory === 'account' && <AccountContainer />}
            {resolvedBOCategory === 'payment' && <PaymentContainer />}
            {resolvedBOCategory === 'gaming-features' && <BackofficeContainer />}
          </Suspense>
        </div>
      )}

      {/* 2. UI Overlay Layer - Demo UI with isolated styling */}
      <m.div
        data-demo-ui
        data-mode={theme}
        data-accent={accent}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className='relative z-10 flex flex-col h-full w-full pointer-events-none'
        style={sx({ color: 'var(--text-primary)' })}
      >
        {/* Top Bar */}
        <div className='pointer-events-auto shrink-0 z-50'>
          <EditorTopBar />
        </div>

        <DemoUiStateMirror />

        {/* Main Area with Panels */}
        <div className='flex flex-1 min-h-0 overflow-hidden relative p-2 gap-2'>
          {/* Left Panel */}
          <AnimatePresence mode='popLayout'>
            {leftPanelVisible && (
              <m.div
                data-testid='left-panel'
                initial='hiddenLeft'
                animate='visible'
                exit='hiddenLeft'
                variants={panelVariants}
                className='glass-panel rounded-xl h-full overflow-hidden w-80 pointer-events-auto flex flex-col absolute left-2 top-0 bottom-2 z-30 shadow-2xl'
              >
                <div className='w-full h-full overflow-hidden'>
                  <EditorLeftPanel />
                </div>
              </m.div>
            )}
          </AnimatePresence>

          {/* Center Area (transparent) */}
          <div className='flex-1 flex flex-col min-w-0 relative z-0' />

          {/* Right Panel */}
          <AnimatePresence mode='popLayout'>
            {rightPanelVisible && (
              <m.div
                data-testid='right-panel'
                initial='hiddenRight'
                animate='visible'
                exit='hiddenRight'
                variants={panelVariants}
                className='glass-panel rounded-xl h-full overflow-hidden w-80 pointer-events-auto flex flex-col absolute right-2 top-0 bottom-2 z-30 shadow-2xl'
              >
                <div className='w-full h-full overflow-hidden'>
                  <EditorRightPanel />
                </div>
              </m.div>
            )}
          </AnimatePresence>
        </div>
      </m.div>
    </div>
  )
}
