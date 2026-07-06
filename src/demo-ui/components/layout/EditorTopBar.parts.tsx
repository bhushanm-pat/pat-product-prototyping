import { PanelLeft, PanelRight, RotateCcw } from 'lucide-react'
import type { ActiveMode } from '@/stores/layoutStore'
import { reinitializePresets } from '@/app/hooks/auto-init/useAutoInitOffers'
import { Button } from '../ui/Button'
import { IconButton } from '../ui/IconButton'
import { DropdownMenu, type DropdownMenuItem } from '../ui/DropdownMenu'
import { ToggleGroup } from '../ui/forms/ToggleGroup'
import { BrandSwitcher } from './BrandSwitcher'
import { DemoTourMenu } from './DemoTourMenu'
import { DemoScenarioMenu } from './DemoScenarioMenu'
import { BackofficeAppReturnButton } from './BackofficeAppReturnButton'
import { compactModeToggleOptions, modeToggleOptions } from './editorTopBarModel'

interface EditorTopBarLeftActionsProps {
  activeMode: ActiveMode
  isCompactTopbar: boolean
  leftPanelVisible: boolean
  onModeChange: (mode: ActiveMode) => void
  onToggleLeftPanel: () => void
  viewItems: DropdownMenuItem[]
}

/** Renders left-side top-bar controls, mode switcher, and demo menus. */
export function EditorTopBarLeftActions({
  activeMode,
  isCompactTopbar,
  leftPanelVisible,
  onModeChange,
  onToggleLeftPanel,
  viewItems,
}: EditorTopBarLeftActionsProps) {
  return (
    <div
      className={`demo-topbar-left flex min-w-0 items-center ${isCompactTopbar ? 'flex-1 overflow-hidden gap-1' : 'shrink-0 gap-4'}`}
      data-testid='topbar-left-actions'
    >
      {activeMode === 'fe' ? (
        <IconButton
          ariaLabel={`${leftPanelVisible ? 'Hide' : 'Show'} controls panel`}
          aria-pressed={leftPanelVisible}
          variant={leftPanelVisible ? 'primary' : 'ghost'}
          onClick={onToggleLeftPanel}
          data-testid='toggle-left-panel'
          className={`p-1.5 ${leftPanelVisible ? 'bg-accent/10 text-accent' : 'text-text-secondary hover:text-text-primary hover:bg-[var(--bg-hover)]'}`}
        >
          <PanelLeft size={18} aria-hidden='true' />
        </IconButton>
      ) : null}

      <ToggleGroup
        options={isCompactTopbar ? compactModeToggleOptions : modeToggleOptions}
        value={activeMode}
        onChange={onModeChange}
        ariaLabel='View mode'
        data-testid='mode-toggle'
        density={isCompactTopbar ? 'compact' : 'default'}
        distribution='content'
      />

      <div
        className={`demo-topbar-menu flex min-w-0 items-center text-xs text-text-secondary ${isCompactTopbar ? 'flex-1 gap-1 overflow-x-auto overscroll-x-contain scrollbar-none' : 'shrink-0 gap-2'}`}
        data-testid='topbar-menu-actions'
      >
        <BrandSwitcher compact={isCompactTopbar} />
        <DemoTourMenu compact={isCompactTopbar} />
        <BackofficeAppReturnButton compact={isCompactTopbar} />
        <DemoScenarioMenu compact={isCompactTopbar} />
        <DropdownMenu
          trigger={
            <Button
              ariaLabel='Open view settings'
              variant='ghost'
              size='sm'
              data-testid='menu-view'
              className={`min-w-max shrink-0 whitespace-nowrap py-1 font-medium tracking-wide ${isCompactTopbar ? 'px-1.5' : 'px-2'}`}
            >
              VIEW
            </Button>
          }
          items={viewItems}
          className='min-w-max shrink-0'
        />
      </div>
    </div>
  )
}

interface EditorTopBarRightActionsProps {
  activeMode: ActiveMode
  isCompactTopbar: boolean
  onToggleRightPanel: () => void
  rightPanelVisible: boolean
}

/** Renders reset and right-panel controls for the top bar. */
export function EditorTopBarRightActions({
  activeMode,
  isCompactTopbar,
  onToggleRightPanel,
  rightPanelVisible,
}: EditorTopBarRightActionsProps) {
  return (
    <div
      className={`flex items-center shrink-0 ms-auto ${isCompactTopbar ? 'gap-1' : 'gap-2'}`}
      data-testid='topbar-right-actions'
    >
      <Button
        ariaLabel='Reset demo presets'
        tooltip='Reset demo presets'
        variant='primary'
        size={isCompactTopbar ? 'icon' : 'sm'}
        onClick={reinitializePresets}
        className={
          isCompactTopbar ? 'shrink-0' : 'min-w-max shrink-0 px-3 py-1 text-xs font-bold uppercase tracking-widest'
        }
        data-testid='reset-presets'
      >
        {isCompactTopbar ? (
          <RotateCcw className='h-[18px] w-[18px] shrink-0' size={18} strokeWidth={2.5} aria-hidden='true' />
        ) : (
          'Reset'
        )}
      </Button>
      {activeMode === 'fe' ? (
        <IconButton
          ariaLabel={`${rightPanelVisible ? 'Hide' : 'Show'} data panel`}
          aria-pressed={rightPanelVisible}
          variant={rightPanelVisible ? 'primary' : 'ghost'}
          onClick={onToggleRightPanel}
          data-testid='toggle-right-panel'
          className={`p-1.5 ${rightPanelVisible ? 'bg-accent/10 text-accent' : 'text-text-secondary hover:text-text-primary hover:bg-[var(--bg-hover)]'}`}
        >
          <PanelRight size={18} aria-hidden='true' />
        </IconButton>
      ) : null}
    </div>
  )
}
