/**
 * LiveStatusDisplay Component
 *
 * Displays current questline progress, timer, and quest statuses.
 * Updated to accept questlineId for registry-based architecture.
 */

import React, { useMemo } from 'react'
import { useQuestlineViewModel, useQuestlineActions, getDialogType } from '@/app/questline-simulator'
import type { QuestlinePhase, QuestDisplayStatus } from '@/app/questline-simulator'
import { useCountdownTimer } from '@/app/hooks/countdown/useCountdownTimer'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import { Button } from '@/demo-ui/components/ui/Button'
import { StatusTable, StatusRow, type StatusTableColumn } from '@/demo-ui/components/ui/feedback/StatusTable'
import {
  SimulatorButtonGrid,
  SimulatorLiveStatusPanel,
  SimulatorLiveStatusRegion,
  SimulatorLiveStatusSection,
  SimulatorWrappedButtonGroup,
} from '@/demo-ui/components/sections/simulators/SimulatorLiveStatusChrome'
import { completeQuestForReview } from '@/demo-ui/lib/questlineReviewControls'

interface LiveStatusDisplayProps {
  /** ID of the questline to display */
  questlineId: string
}

/** Gets label for phase */
function getPhaseLabel(phase: QuestlinePhase): string {
  switch (phase) {
    case 'active':
      return 'Active'
    case 'claim':
      return 'Claim'
    case 'expired':
      return 'Expired'
  }
}

/** Gets label for quest status */
function getStatusLabel(status: QuestDisplayStatus): string {
  switch (status) {
    case 'locked':
      return 'Locked'
    case 'in_progress':
      return 'Active'
    case 'unclaimed':
      return 'Claim'
    case 'completed':
      return 'Done'
    case 'missed':
      return 'Missed'
  }
}

/** Table columns for quest statuses */
const QUEST_COLUMNS: StatusTableColumn[] = [
  { key: 'index', label: '#' },
  { key: 'event', label: 'Event' },
  { key: 'progress', label: 'Progress', align: 'right' },
  { key: 'status', label: 'Status', align: 'right' },
]

/**
 * Renders the Live Status Display mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LiveStatusDisplay: React.FC<LiveStatusDisplayProps> = ({ questlineId }) => {
  const viewModel = useQuestlineViewModel(questlineId)
  const { debug_expire, debug_resetProgress } = useQuestlineActions()
  const { selectOffer } = useSelectedOfferActions()
  const timerText = useCountdownTimer(viewModel.timerTarget)

  const questRows = useMemo(() => {
    return viewModel.quests.map((quest) => ({
      id: quest.index,
      cells: {
        index: quest.index + 1,
        event: quest.progressEvent.toUpperCase(),
        progress: `${String(quest.progress)}/${String(quest.target)}`,
        status: getStatusLabel(quest.displayStatus),
      },
    }))
  }, [viewModel.quests])

  const bonusLabel = viewModel.bonusClaimed
    ? 'Claimed'
    : viewModel.bonusClaimable
      ? 'Claimable'
      : viewModel.phase === 'expired'
        ? 'Forfeited'
        : 'Locked'

  if (!viewModel.isActive) {
    return <p className='text-xs text-[var(--text-tertiary)] italic'>No active questline</p>
  }

  return (
    <SimulatorLiveStatusPanel>
      <Button
        data-testid='questline-open-dialog'
        variant='primary'
        size='sm'
        className='w-full text-xs'
        onClick={() => {
          selectOffer(questlineId, 'questline', getDialogType(viewModel.visualStyle, viewModel.quests.length))
        }}
      >
        Open Dialog
      </Button>

      <SimulatorLiveStatusRegion ariaLabel='Questline live status'>
        <StatusRow label='Phase' value={getPhaseLabel(viewModel.phase)} />
        <StatusRow label={viewModel.timerLabel} value={viewModel.phase === 'expired' ? 'Expired' : timerText} />
        <StatusRow
          label={`Progress${!viewModel.canEarnProgress && viewModel.phase !== 'expired' ? ' (frozen)' : ''}`}
          value={`${String(viewModel.overallProgress)}%`}
        />

        {/* Progress Bar */}
        <div className='h-1.5 overflow-hidden rounded-full bg-[var(--bg-secondary)]'>
          <div
            className='h-full bg-[var(--theme-accent)] transition-all duration-300'
            style={{ width: `${String(viewModel.overallProgress)}%` }}
          />
        </div>

        <StatusTable columns={QUEST_COLUMNS} rows={questRows} />

        <StatusRow label='Bonus' value={bonusLabel} />
      </SimulatorLiveStatusRegion>

      <SimulatorLiveStatusSection label='Debug'>
        <SimulatorButtonGrid>
          <Button
            data-testid='questline-debug-expire'
            variant='primary'
            size='sm'
            onClick={() => {
              debug_expire(questlineId)
            }}
            disabled={viewModel.phase === 'expired'}
            className='text-xs'
          >
            Force Expire
          </Button>

          <Button
            data-testid='live-status-display-debug-reset-progress'
            variant='primary'
            size='sm'
            onClick={() => {
              debug_resetProgress(questlineId)
            }}
            className='text-xs'
          >
            Reset Progress
          </Button>
        </SimulatorButtonGrid>

        <SimulatorWrappedButtonGroup label='Complete Quest:' spacing='compact'>
          {viewModel.quests.map((quest) => (
            <Button
              ariaLabel={`Complete quest ${String(quest.index + 1)}`}
              data-testid={`live-status-display-debug-complete-quest-${String(quest.index + 1)}`}
              key={quest.index}
              variant='secondary'
              size='sm'
              onClick={() => {
                completeQuestForReview(questlineId, quest.index)
              }}
              disabled={quest.status !== 'in_progress' || viewModel.phase === 'expired'}
              className='px-2 py-1 text-xs h-7 min-w-[32px]'
              title={`Complete Quest ${String(quest.index + 1)}`}
            >
              Q{quest.index + 1}
            </Button>
          ))}
        </SimulatorWrappedButtonGroup>
      </SimulatorLiveStatusSection>
    </SimulatorLiveStatusPanel>
  )
}
