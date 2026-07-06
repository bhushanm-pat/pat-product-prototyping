import { useCallback, useMemo } from 'react'
import { useShallow } from 'zustand/react/shallow'

import { Button } from '@/demo-ui/components/ui/Button'
import { Icon } from '@/demo-ui/components/ui/Icon'
import { copyTextToClipboard, type ClipboardCopyResult } from '@/demo-ui/lib/clipboard'
import { createCurrentDemoShareUrl } from '@/demo-ui/lib/currentShareUrl'
import { useScenarioStore } from '@/demo-ui/stores/useScenarioStore'
import { useTemporaryValue } from '@/shared/hooks/useTemporaryValue'
import type { RightPanelTab } from '@/stores/layoutStore'
import { getRightPanelTabDefinition } from '@/utils/rightPanelTabs'

import { Section } from '@/demo-ui/components/sections/Section'

const ACTION_STATUS_RESET_MS = 4000

type ActionStatus =
  | { kind: 'idle' }
  | { kind: 'saved'; scenarioName: string; saveKind: PrototypeSaveKind }
  | { kind: 'copied'; result: ClipboardCopyResult }
type PrototypeSaveKind = 'baseline' | 'variant'
const IDLE_ACTION_STATUS: ActionStatus = { kind: 'idle' }

interface SimulatorExperimentActionsProps {
  activeTab: RightPanelTab
}

/** Keeps save/share controls next to the simulator state being prototyped. */
export function SimulatorExperimentActions({ activeTab }: SimulatorExperimentActionsProps) {
  const { value: status, setTemporaryValue: showStatus } = useTemporaryValue<ActionStatus>(IDLE_ACTION_STATUS, {
    durationMs: ACTION_STATUS_RESET_MS,
    resetValue: IDLE_ACTION_STATUS,
  })
  const { saveScenario } = useScenarioStore(
    useShallow((state) => ({
      saveScenario: state.saveScenario,
    })),
  )

  const tabLabel = useMemo(() => getRightPanelTabLabel(activeTab), [activeTab])

  const handleSavePrototype = useCallback(
    (saveKind: PrototypeSaveKind) => {
      const scenarioName = createPrototypeScenarioName(tabLabel, saveKind)
      const scenarioId = saveScenario(scenarioName, `${tabLabel} simulator ${saveKind} snapshot.`)
      const scenario = useScenarioStore.getState().scenarios.find((candidate) => candidate.id === scenarioId)

      showStatus({ kind: 'saved', saveKind, scenarioName: scenario?.name ?? scenarioName })
    },
    [saveScenario, showStatus, tabLabel],
  )

  const handleCopyPrototypeLink = useCallback(async () => {
    const result = await copyTextToClipboard(createCurrentDemoShareUrl())
    showStatus({ kind: 'copied', result })
  }, [showStatus])

  const statusText = getActionStatusText(status)

  return (
    <Section title='Prototype Actions' defaultOpen data-testid={`simulator-experiment-actions-${activeTab}`}>
      <div className='space-y-3'>
        <div className='grid grid-cols-3 gap-2'>
          <Button
            ariaLabel={`Save ${tabLabel} baseline setup`}
            className='!h-auto min-h-8 min-w-0 px-2 py-2 text-[11px] [&>div]:min-w-0'
            data-testid={`simulator-experiment-save-baseline-${activeTab}`}
            onClick={() => {
              handleSavePrototype('baseline')
            }}
            size='sm'
            variant='secondary'
          >
            <Icon className='shrink-0' name='layers' size={13} />
            <span className='min-w-0 truncate'>Base</span>
          </Button>

          <Button
            ariaLabel={`Save ${tabLabel} variant setup`}
            className='!h-auto min-h-8 min-w-0 px-2 py-2 text-[11px] [&>div]:min-w-0'
            data-testid={`simulator-experiment-save-variant-${activeTab}`}
            onClick={() => {
              handleSavePrototype('variant')
            }}
            size='sm'
            variant='primary'
          >
            <Icon className='shrink-0' name='plus' size={13} />
            <span className='min-w-0 truncate'>Variant</span>
          </Button>

          <Button
            ariaLabel={`Copy ${tabLabel} prototype link`}
            className='!h-auto min-h-8 min-w-0 px-2 py-2 text-[11px] [&>div]:min-w-0'
            data-testid={`simulator-experiment-copy-${activeTab}`}
            onClick={() => {
              void handleCopyPrototypeLink()
            }}
            size='sm'
            variant='secondary'
          >
            <Icon className='shrink-0' name='copy' size={13} />
            <span className='min-w-0 truncate'>Link</span>
          </Button>
        </div>

        <div className='flex min-h-4 items-center justify-between gap-2 text-[10px] leading-none'>
          <span
            className='min-w-0 truncate font-medium text-text-tertiary'
            data-testid={`simulator-experiment-tab-${activeTab}`}
          >
            {tabLabel}
          </span>
          <span
            aria-live='polite'
            className='min-w-0 truncate text-right font-medium text-text-secondary'
            data-testid={`simulator-experiment-status-${activeTab}`}
          >
            {statusText}
          </span>
        </div>
      </div>
    </Section>
  )
}

function getRightPanelTabLabel(activeTab: RightPanelTab): string {
  return getRightPanelTabDefinition(activeTab).label
}

function createPrototypeScenarioName(tabLabel: string, saveKind: PrototypeSaveKind): string {
  return `${tabLabel} ${saveKind}`
}

function getActionStatusText(status: ActionStatus): string {
  if (status.kind === 'idle') return ''
  if (status.kind === 'saved') return `Saved ${status.saveKind}: ${status.scenarioName}`
  if (status.result === 'success') return 'Prototype link copied'
  if (status.result === 'unavailable') return 'Clipboard unavailable'
  return 'Copy failed'
}
