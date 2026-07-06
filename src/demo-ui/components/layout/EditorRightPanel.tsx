/**
 * EditorRightPanel Component
 * Right panel with registered monetization tabs (FE mode).
 * Shows placeholder content for BO mode.
 */

import React from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useLayoutStore, type LayoutStore, type RightPanelTab } from '@/stores/layoutStore'
import { RIGHT_PANEL_TAB_DEFINITIONS, isRightPanelTabId } from '@/utils/rightPanelTabs'
import { ChainOfferSimulatorSection } from '../sections/chainoffer-simulator'
import { LotterySimulatorSection } from '../sections/LotterySimulatorSection'
import { LoyaltySection } from '../sections/LoyaltySection'
import { QuestlineSimulatorSection } from '../sections/questline-simulator'
import { RandomRewardSimulatorSection } from '../sections/randomreward-simulator'
import { FreeRewardPreviewSection } from '../sections/free-reward-preview'
import { TournamentSimulatorSection } from '../sections/tournament-simulator'
import { CollectibleSimulatorSection } from '../sections/collectible-simulator'
import { SimulatorBackofficeHandoff } from '@/demo-ui/components/sections/simulators/SimulatorBackofficeHandoff'
import { SimulatorExperimentActions } from '@/demo-ui/components/sections/simulators/SimulatorExperimentActions'
import { Tab, Tabs } from '../ui/feedback/Tabs'
import { replaceDemoShareUrl } from '@/demo-ui/lib/demoShareUrl'
import { buildFrontendShareParams } from '@/demo-ui/lib/frontendShareParams'

/** Placeholder content for BO mode right panel */
const BORightPanelPlaceholder: React.FC = () => (
  <div className='flex-1 flex flex-col items-center justify-center p-6 text-center'>
    <div className='w-12 h-12 mb-4 rounded-lg bg-[var(--bg-hover)] flex items-center justify-center'>
      <svg
        aria-hidden='true'
        className='w-6 h-6 text-text-tertiary'
        data-testid='bo-right-placeholder-icon'
        fill='none'
        viewBox='0 0 24 24'
        stroke='currentColor'
        strokeWidth={1.5}
      >
        <path
          strokeLinecap='round'
          strokeLinejoin='round'
          d='M3.75 12h16.5m-16.5 3.75h16.5M3.75 19.5h16.5M5.625 4.5h12.75a1.875 1.875 0 0 1 0 3.75H5.625a1.875 1.875 0 0 1 0-3.75Z'
        />
      </svg>
    </div>
    <h3 className='text-sm font-medium text-text-secondary mb-1'>BO Data</h3>
    <p className='text-xs text-text-tertiary'>Backoffice data panels will appear here.</p>
  </div>
)

const RIGHT_PANEL_TAB_CONTENT: Record<RightPanelTab, React.ComponentType> = {
  loyalty: LoyaltySection,
  chainoffer: ChainOfferSimulatorSection,
  questline: QuestlineSimulatorSection,
  randomreward: RandomRewardSimulatorSection,
  'freereward-preview': FreeRewardPreviewSection,
  tournaments: TournamentSimulatorSection,
  lottery: LotterySimulatorSection,
  collectibles: CollectibleSimulatorSection,
}

/**
 * Renders the Editor Right Panel mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const EditorRightPanel: React.FC = () => {
  const { activeMode, activeTab, setActiveTab } = useLayoutStore(
    useShallow((state: LayoutStore) => ({
      activeMode: state.activeMode,
      activeTab: state.rightPanelTab,
      setActiveTab: state.setRightPanelTab,
    })),
  )

  const handleTabChange = (tab: string) => {
    if (isRightPanelTabId(tab)) {
      const layout = useLayoutStore.getState()

      setActiveTab(tab)
      replaceDemoShareUrl(
        buildFrontendShareParams(layout, {
          leftPanel: layout.showLeftPanel ? layout.leftPanelTab : false,
          mode: 'fe',
          rightPanel: tab,
          theme: layout.theme,
        }),
      )
    }
  }

  const feTabs: Tab[] = RIGHT_PANEL_TAB_DEFINITIONS.map(({ id, label }) => {
    const Content = RIGHT_PANEL_TAB_CONTENT[id]
    return {
      id,
      label,
      content: (
        <>
          <SimulatorExperimentActions activeTab={id} />
          <SimulatorBackofficeHandoff activeTab={id} />
          <Content />
        </>
      ),
    }
  })

  // BO mode content
  if (activeMode === 'bo') {
    return (
      <div className='h-full flex flex-col w-full shrink-0 overflow-hidden'>
        <div className='p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] backdrop-blur-sm z-10 shrink-0'>
          <h2 className='text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest'>Data</h2>
        </div>
        <BORightPanelPlaceholder />
      </div>
    )
  }

  // FE mode content
  return (
    <div className='h-full flex flex-col w-full shrink-0 overflow-hidden'>
      <div className='p-4 border-b border-[var(--border-subtle)] bg-[var(--bg-panel)] backdrop-blur-sm z-10 shrink-0'>
        <h2 className='text-xs font-bold text-[var(--text-secondary)] uppercase tracking-widest'>Monetization</h2>
      </div>

      <div className='flex-1 overflow-hidden flex flex-col min-h-0'>
        <Tabs
          ariaLabel='Monetization panel tabs'
          tabs={feTabs}
          value={activeTab}
          onChange={handleTabChange}
          className='flex-1 flex flex-col min-h-0'
          tabListClassName='px-3 pt-3 pb-0 bg-transparent'
          contentClassName='flex-1 overflow-y-auto scrollbar-thin scrollbar-thumb-[var(--border-default)] hover:scrollbar-thumb-[var(--border-highlight)] p-0'
          variant='default'
          data-testid='right-panel-tabs'
        />
      </div>
    </div>
  )
}
