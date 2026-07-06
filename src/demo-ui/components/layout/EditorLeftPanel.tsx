/**
 * EditorLeftPanel Component
 * Left panel with Animations, Features, and View tabs (FE mode).
 * Shows placeholder content for BO mode.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useLayoutStore, type LayoutStore, type LeftPanelTab } from '@/stores/layoutStore'
import { RevealAnimationsSection } from '../sections/RevealAnimationsSection'
import { PopupOpenSection } from '../sections/PopupOpenSection'
import { RandomRewardAnimationSection } from '../sections/RandomRewardAnimationSection'
import { TriggeredSection } from '../sections/TriggeredSection'
import { ViewTab } from '../sections/ViewTab'
import { FeaturesTab } from '../sections/FeaturesTab'
import { Tab, Tabs } from '../ui/feedback/Tabs'
import { replaceDemoShareUrl } from '@/demo-ui/lib/demoShareUrl'
import { buildFrontendShareParams } from '@/demo-ui/lib/frontendShareParams'

/** Animations tab content with multiple sections */
const AnimationsTabContent: React.FC = () => (
  <div className='space-y-0'>
    <PopupOpenSection />
    <RevealAnimationsSection />
    <RandomRewardAnimationSection />
    <TriggeredSection />
  </div>
)

/** Placeholder content for BO mode left panel */
const BOLeftPanelPlaceholder: React.FC = () => (
  <div className='flex-1 flex flex-col items-center justify-center p-6 text-center'>
    <div className='w-12 h-12 mb-4 rounded-lg bg-[var(--bg-hover)] flex items-center justify-center'>
      <svg
        aria-hidden='true'
        className='w-6 h-6 text-text-tertiary'
        data-testid='bo-left-placeholder-icon'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
        strokeWidth={1.5}
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          d='M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.325.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 0 1 1.37.49l1.296 2.247a1.125 1.125 0 0 1-.26 1.431l-1.003.827c-.293.241-.438.613-.43.992a7.723 7.723 0 0 1 0 .255c-.008.378.137.75.43.991l1.004.827c.424.35.534.955.26 1.43l-1.298 2.247a1.125 1.125 0 0 1-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.47 6.47 0 0 1-.22.128c-.331.183-.581.495-.644.869l-.213 1.281c-.09.543-.56.94-1.11.94h-2.594c-.55 0-1.019-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 0 1-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 0 1-1.369-.49l-1.297-2.247a1.125 1.125 0 0 1 .26-1.431l1.004-.827c.292-.24.437-.613.43-.991a6.932 6.932 0 0 1 0-.255c.007-.38-.138-.751-.43-.992l-1.004-.827a1.125 1.125 0 0 1-.26-1.43l1.297-2.247a1.125 1.125 0 0 1 1.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.086.22-.128.332-.183.582-.495.644-.869l.214-1.28Z'
        />
        <path strokeLinecap='round' strokeLinejoin='round' d='M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z' />
      </svg>
    </div>
    <h3 className='text-sm font-medium text-text-secondary mb-1'>BO Controls</h3>
    <p className='text-xs text-text-tertiary'>Backoffice editor controls will appear here.</p>
  </div>
)

/**
 * Renders the Editor Left Panel mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const EditorLeftPanel: React.FC = () => {
  const { activeMode, activeTab, setActiveTab } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      activeMode: state.activeMode,
      activeTab: state.leftPanelTab,
      setActiveTab: state.setLeftPanelTab,
    })),
  )

  const handleTabChange = (tab: string) => {
    const nextTab = tab as LeftPanelTab
    const layout = useLayoutStore.getState()

    setActiveTab(nextTab)
    replaceDemoShareUrl(
      buildFrontendShareParams(layout, {
        leftPanel: nextTab,
        mode: 'fe',
        rightPanel: layout.showRightPanel ? layout.rightPanelTab : false,
        theme: layout.theme,
      }),
    )
  }

  const feTabs: Tab[] = [
    {
      id: 'animations',
      label: 'Animations',
      content: <AnimationsTabContent />,
    },
    {
      id: 'features',
      label: 'Features',
      content: <FeaturesTab />,
    },
    {
      id: 'view',
      label: 'View',
      content: <ViewTab />,
    },
  ]

  // BO mode content
  if (activeMode === 'bo') {
    return (
      <div className='h-full flex flex-col w-full shrink-0 overflow-hidden'>
        <div className='p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] backdrop-blur-sm z-10 shrink-0'>
          <h2 className='text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest'>Backoffice</h2>
        </div>
        <BOLeftPanelPlaceholder />
      </div>
    )
  }

  // FE mode content
  return (
    <div className='h-full flex flex-col w-full shrink-0 overflow-hidden'>
      <div className='p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] backdrop-blur-sm z-10 shrink-0'>
        <h2 className='text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest'>Visuals</h2>
      </div>

      <div className='flex-1 overflow-hidden flex flex-col min-h-0'>
        <Tabs
          ariaLabel='Visual control tabs'
          tabs={feTabs}
          value={activeTab}
          onChange={handleTabChange}
          className='flex-1 flex flex-col min-h-0'
          tabListClassName='px-3 pt-3 pb-0 bg-transparent'
          contentClassName='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-[var(--border-default)] hover:scrollbar-thumb-[var(--border-highlight)] p-0'
          variant='default'
          data-testid='left-panel-tabs'
        />
      </div>
    </div>
  )
}
