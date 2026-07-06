/**
 * LiveStatusDisplay Component
 *
 * Shows current random reward state when a reward is selected.
 * Displays prizes, status, simulation controls, and debug controls.
 */

import React, { useMemo } from 'react'
import {
  useRandomRewardViewModel,
  useRandomRewardActions,
  useRandomRewardDebugActions,
  useRandomReward,
} from '@/app/randomreward-simulator'
import {
  useRandomRewardActions as useWheelActions,
  useIsWheelOpen,
  useIsPlacementOpen,
  useIsListDialogOpen,
} from '@/app/stores/features/useRandomRewardStore'
import { openSimulatorRandomRewardWheel } from '@/app/randomreward-simulator/randomRewardDialogAdapter'
import { Button } from '@/demo-ui/components/ui/Button'
import { StatusTable, StatusRow, type StatusTableColumn } from '@/demo-ui/components/ui/feedback/StatusTable'
import {
  SimulatorButtonGrid,
  SimulatorLiveStatusPanel,
  SimulatorLiveStatusRegion,
  SimulatorLiveStatusSection,
  SimulatorWrappedButtonGroup,
} from '@/demo-ui/components/sections/simulators/SimulatorLiveStatusChrome'

interface LiveStatusDisplayProps {
  /** ID of the random reward to display */
  rewardId: string
}

/** Table columns for prize list */
const PRIZE_COLUMNS: StatusTableColumn[] = [
  { key: 'index', label: '#' },
  { key: 'type', label: 'Type' },
  { key: 'label', label: 'Value' },
  { key: 'won', label: 'Won', align: 'right' },
]

/**
 * Renders the Live Status Display mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LiveStatusDisplay: React.FC<LiveStatusDisplayProps> = ({ rewardId }) => {
  const reward = useRandomReward(rewardId)
  const viewModel = useRandomRewardViewModel(rewardId)
  const { claim } = useRandomRewardActions()
  const { debug_expire, debug_reset, debug_setWonPrize } = useRandomRewardDebugActions()
  const wheelActions = useWheelActions()
  const isWheelOpen = useIsWheelOpen()
  const isPlacementOpen = useIsPlacementOpen()
  const isListDialogOpen = useIsListDialogOpen()
  const isAnyDialogOpen = isWheelOpen || isPlacementOpen || isListDialogOpen

  const prizeRows = useMemo(() => {
    return viewModel.prizes.map((prize, index) => ({
      id: `prize-${String(index)}`,
      cells: {
        index: index + 1,
        type: prize.type,
        label: prize.label,
        won: prize.isWon ? '✓' : '',
      },
    }))
  }, [viewModel.prizes])

  if (reward === null) {
    return <p className='text-xs text-text-tertiary italic'>Reward not found</p>
  }

  const statusText = viewModel.isClaimed ? 'Claimed' : viewModel.isExpired ? 'Expired' : 'Available'

  return (
    <SimulatorLiveStatusPanel>
      <Button
        data-testid='live-status-display-select-reward'
        variant='primary'
        size='sm'
        className='w-full text-xs'
        onClick={() => {
          // Mirror the lobby icon: convert the simulator reward and open its wheel.
          openSimulatorRandomRewardWheel(reward, 'playfame.com', wheelActions)
        }}
        disabled={isAnyDialogOpen || viewModel.isClaimed || viewModel.isExpired}
      >
        Open Dialog
      </Button>

      <SimulatorLiveStatusRegion ariaLabel='Random reward live status' spacing='compact'>
        <StatusRow label='Name' value={viewModel.name} />
        <StatusRow label='Theme' value={viewModel.theme} />
        <StatusRow label='Status' value={statusText} />
        {viewModel.showSpinAnimation && <StatusRow label='Animation' value='Wheel Spin' />}
      </SimulatorLiveStatusRegion>

      <SimulatorLiveStatusSection label='Prizes' separated={false} spacing='compact'>
        <StatusTable columns={PRIZE_COLUMNS} rows={prizeRows} />
      </SimulatorLiveStatusSection>

      <SimulatorLiveStatusSection label='Debug'>
        <SimulatorButtonGrid>
          <Button
            data-testid='randomreward-debug-popup'
            variant='secondary'
            size='sm'
            onClick={() => {
              if (!viewModel.isClaimed) {
                claim(rewardId)
              }
            }}
            disabled={viewModel.isClaimed || viewModel.isExpired}
            className='text-xs'
          >
            {viewModel.isClaimed ? 'Claimed' : viewModel.isExpired ? 'Expired' : 'Claim Instant'}
          </Button>
          <Button
            data-testid='randomreward-debug-expire'
            variant='secondary'
            size='sm'
            onClick={() => {
              debug_expire(rewardId)
            }}
            disabled={viewModel.isExpired}
            className='text-xs'
          >
            Force Expire
          </Button>

          <Button
            data-testid='randomreward-debug-reset'
            variant='secondary'
            size='sm'
            onClick={() => {
              debug_reset(rewardId)
            }}
            className='text-xs'
          >
            Reset Status
          </Button>
        </SimulatorButtonGrid>

        <SimulatorWrappedButtonGroup label='Force Win Prize:'>
          {viewModel.prizes.map((prize, index) => (
            <Button
              aria-pressed={prize.isWon}
              ariaLabel={`Force ${prize.label} as winning prize`}
              data-testid={`live-status-display-debug-set-won-prize-${String(index + 1)}`}
              key={`${prize.type}-${prize.label}-${String(index)}`}
              variant={prize.isWon ? 'primary' : 'secondary'}
              size='sm'
              onClick={() => {
                debug_setWonPrize(rewardId, index)
              }}
              className='text-xs px-2'
            >
              {index + 1}
            </Button>
          ))}
        </SimulatorWrappedButtonGroup>
      </SimulatorLiveStatusSection>
    </SimulatorLiveStatusPanel>
  )
}
