import { useCallback, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useDemoUiStateSnapshot } from '@/demo-ui/components/diagnostics/useDemoUiStateSnapshot'
import { Button } from '@/demo-ui/components/ui/Button'
import { DropdownMenu, type DropdownMenuItem } from '@/demo-ui/components/ui/DropdownMenu'
import { useSuggestedScenarioName } from '@/demo-ui/hooks/useSuggestedScenarioName'
import { copyTextToClipboard, type ClipboardCopyResult } from '@/demo-ui/lib/clipboard'
import { syncCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import { replaceDemoShareUrl } from '@/demo-ui/lib/demoShareUrl'
import { createExperimentSummary } from '@/demo-ui/lib/experimentSummary'
import {
  createScenarioDisplayDescription,
  createScenarioVariantDescription,
  createScenarioVariantName,
} from '@/demo-ui/lib/scenarioNames'
import { getVisibleScenarioRows } from '@/demo-ui/lib/scenarioOrdering'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useTemporaryValue } from '@/shared/hooks/useTemporaryValue'
import { useLayoutStore } from '@/stores/layoutStore'

const COPY_STATUS_RESET_MS = 1800
type CopyTarget = 'link' | 'summary'
type CopyStatus = { result: ClipboardCopyResult | 'idle'; target: CopyTarget | null }
const IDLE_COPY_STATUS: CopyStatus = { result: 'idle', target: null }

interface DemoScenarioMenuProps {
  compact?: boolean
}

/**
 * Renders topbar access for saving/loading reusable demo setups from any mode.
 */
export function DemoScenarioMenu({ compact = false }: DemoScenarioMenuProps) {
  const { value: copyStatus, setTemporaryValue: showCopyStatus } = useTemporaryValue<CopyStatus>(IDLE_COPY_STATUS, {
    durationMs: COPY_STATUS_RESET_MS,
    resetValue: IDLE_COPY_STATUS,
  })
  const suggestedScenarioName = useSuggestedScenarioName()
  const demoUiStateSnapshot = useDemoUiStateSnapshot()
  const experimentSummary = createExperimentSummary(demoUiStateSnapshot)
  const { activeScenarioId, loadScenario, saveScenario, scenarios } = useScenarioStore(
    useShallow((state) => ({
      activeScenarioId: state.activeScenarioId,
      loadScenario: state.loadScenario,
      saveScenario: state.saveScenario,
      scenarios: state.scenarios,
    })),
  )
  const activeScenario = activeScenarioId ? scenarios.find((scenario) => scenario.id === activeScenarioId) : null

  const handleCopyCurrentLink = useCallback(async () => {
    const result = await copyTextToClipboard(syncCurrentDemoShareUrl())
    showCopyStatus({ result, target: 'link' })
  }, [showCopyStatus])

  const handleCopyExperimentSummary = useCallback(async () => {
    const result = await copyTextToClipboard(experimentSummary)
    showCopyStatus({ result, target: 'summary' })
  }, [experimentSummary, showCopyStatus])

  const handleSaveActiveVariant = useCallback(() => {
    if (activeScenario === null || activeScenario === undefined) return

    saveScenario(createScenarioVariantName(activeScenario), createScenarioVariantDescription(activeScenario))
  }, [activeScenario, saveScenario])

  const items = useMemo<DropdownMenuItem[]>(() => {
    const orderedScenarios = getVisibleScenarioRows(scenarios, activeScenarioId)
    const savedScenarioItems = orderedScenarios.map((scenario) => ({
      checked: activeScenarioId === scenario.id,
      description: createScenarioDisplayDescription({
        isActive: activeScenarioId === scenario.id,
        scenario,
      }),
      label: scenario.name,
      onClick: () => {
        loadScenario(scenario.id)
      },
      'data-testid': `setup-menu-scenario-${scenario.id}`,
    }))

    return [
      { label: 'Current setup' },
      {
        description: suggestedScenarioName,
        label: 'Save current setup',
        onClick: () => {
          saveScenario(suggestedScenarioName)
        },
        'data-testid': 'setup-menu-save-current',
      },
      ...(activeScenario
        ? [
            {
              description: `Fork current state from ${activeScenario.name}.`,
              label: 'Save active variant',
              onClick: handleSaveActiveVariant,
              'data-testid': 'setup-menu-save-active-variant',
            },
          ]
        : []),
      {
        description: 'Copies this exact setup URL.',
        label: 'Copy current link',
        onClick: () => {
          void handleCopyCurrentLink()
        },
        'data-testid': 'setup-menu-copy-link',
      },
      {
        description: 'Copies a one-line prototype test note.',
        label: 'Copy experiment summary',
        onClick: () => {
          void handleCopyExperimentSummary()
        },
        'data-testid': 'setup-menu-copy-summary',
      },
      {
        description: 'Opens the full saved setup library.',
        label: 'Open setup library',
        onClick: () => {
          openSetupLibrary(compact)
        },
        'data-testid': 'setup-menu-open-library',
      },
      { label: '---' },
      { label: 'Saved setups' },
      ...(savedScenarioItems.length > 0
        ? savedScenarioItems
        : [
            {
              disabled: true,
              description: 'Save current setup to make it reusable.',
              label: 'No saved setups',
              'data-testid': 'setup-menu-empty',
            },
          ]),
    ]
  }, [
    activeScenarioId,
    activeScenario,
    compact,
    handleCopyCurrentLink,
    handleCopyExperimentSummary,
    handleSaveActiveVariant,
    loadScenario,
    saveScenario,
    scenarios,
    suggestedScenarioName,
  ])

  const triggerLabel = getSetupMenuTriggerLabel(copyStatus, compact)
  const liveStatus = getCopyLiveStatus(copyStatus)

  return (
    <>
      <DropdownMenu
        id='setup-menu'
        trigger={
          <Button
            ariaLabel='Open saved demo setups'
            className={`min-w-max shrink-0 whitespace-nowrap py-1 font-medium tracking-wide ${compact ? 'px-1.5' : 'px-2'}`}
            data-testid='menu-setups'
            size='sm'
            variant='ghost'
          >
            {triggerLabel}
          </Button>
        }
        items={items}
        className='min-w-max shrink-0'
        maxHeight={520}
        search={{
          ariaLabel: 'Search saved setups',
          autoFocus: true,
          noResultsLabel: 'No matching setups.',
          placeholder: 'Search setups',
          testId: 'setup-menu-search',
        }}
      />
      <span aria-live='polite' className='sr-only' data-testid='setup-copy-status'>
        {liveStatus}
      </span>
    </>
  )
}

function getSetupMenuTriggerLabel(copyStatus: CopyStatus, compact: boolean): string {
  if (copyStatus.result === 'success') return compact ? 'OK' : 'COPIED'
  if (copyStatus.result === 'unavailable') return compact ? 'ERR' : 'NO COPY'
  if (copyStatus.result === 'failure') return compact ? 'ERR' : 'COPY ERR'
  return compact ? 'SET' : 'SETUPS'
}

function getCopyLiveStatus(copyStatus: CopyStatus): string {
  if (copyStatus.result === 'idle') return ''
  if (copyStatus.result === 'unavailable') return 'Clipboard unavailable'
  if (copyStatus.result === 'failure') return 'Copy failed'
  if (copyStatus.target === 'summary') return 'Experiment summary copied'
  if (copyStatus.target === 'link') return 'Current setup link copied'
  return ''
}

function openSetupLibrary(compact: boolean): void {
  const layout = useLayoutStore.getState()
  const showRightPanel = compact ? false : layout.activeMode === 'fe' && layout.showRightPanel

  replaceDemoShareUrl({
    clearRouteParam: true,
    leftPanel: 'features',
    mode: 'fe',
    pathname: '/',
    rightPanel: showRightPanel ? layout.rightPanelTab : false,
    theme: layout.theme,
  })

  layout.setActiveMode('fe')
  layout.setCurrentPathname('/')
  layout.setLeftPanel(true)
  layout.setLeftPanelTab('features')
  if (compact) {
    layout.setRightPanel(false)
  }
}
