/**
 * QuestConfigItem Component
 *
 * Configuration for a single quest: progress event type, target value, and reward checkboxes.
 */

import React from 'react'
import { Button } from '@/demo-ui/components/ui/Button'
import { Select } from '@/demo-ui/components/ui/forms/Select'
import { NumberInput } from '@/demo-ui/components/ui/forms/NumberInput'
import { Switch } from '@/demo-ui/components/ui/forms/Switch'
import type { ProgressEvent, RewardConfig } from '@/app/questline-simulator'
import { DEFAULT_TARGETS } from '@/app/questline-simulator'

interface QuestConfigItemProps {
  /** Quest index (0-based) */
  index: number
  /** Current progress event type */
  progressEvent: ProgressEvent
  /** Handler for progress event change (includes target update) */
  onProgressEventChange: (event: ProgressEvent, newTarget: number) => void
  /** Current target value */
  target: number
  /** Handler for target change */
  onTargetChange: (target: number) => void
  /** Current reward configuration */
  rewards: RewardConfig
  /** Handler for reward change */
  onRewardsChange: (rewards: RewardConfig) => void
  /** Whether to show rewards (false for simple quests) */
  showRewards: boolean
  /** Whether this can be removed */
  canRemove: boolean
  /** Handler for remove */
  onRemove: () => void
  /** Whether the config is disabled */
  disabled?: boolean
}

const PROGRESS_EVENT_OPTIONS: { value: ProgressEvent; label: string; unit: string }[] = [
  { value: 'PLAY', label: 'Spin Count', unit: 'spins' },
  { value: 'WAGER', label: 'Wager SC', unit: 'SC' },
  { value: 'WIN', label: 'Win SC', unit: 'SC' },
]

function hasEnabledReward(rewards: RewardConfig): boolean {
  return (
    rewards.gc ||
    rewards.sc ||
    rewards.freeSpins ||
    rewards.collectiblePack ||
    rewards.avatarFrame === true ||
    rewards.avatar === true
  )
}

/**
 * Renders the Quest Config Item mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const QuestConfigItem: React.FC<QuestConfigItemProps> = ({
  index,
  progressEvent,
  onProgressEventChange,
  target,
  onTargetChange,
  rewards,
  onRewardsChange,
  showRewards,
  canRemove,
  onRemove,
  disabled = false,
}) => {
  const handleRewardToggle = (key: keyof RewardConfig) => {
    const nextRewards = { ...rewards, [key]: !rewards[key] }
    if (!hasEnabledReward(nextRewards)) return

    onRewardsChange(nextRewards)
  }

  const handleEventChange = (event: ProgressEvent) => {
    // Pass both event and new default target together to avoid state race condition
    onProgressEventChange(event, DEFAULT_TARGETS[event])
  }

  const currentOption = PROGRESS_EVENT_OPTIONS.find((opt) => opt.value === progressEvent)

  return (
    <div className='p-3 rounded-md bg-surface border border-border-subtle'>
      <div className='flex items-center justify-between mb-2'>
        <span className='text-sm font-medium text-text-primary'>Quest {index + 1}</span>
        {canRemove && (
          <Button
            ariaLabel={`Remove quest ${String(index + 1)}`}
            data-testid={`quest-config-item-remove-${String(index + 1)}`}
            variant='ghost'
            size='sm'
            onClick={onRemove}
            disabled={disabled}
            className='text-xs text-text-tertiary hover:text-text-danger'
          >
            Remove
          </Button>
        )}
      </div>

      {/* Progress Event Selector */}
      <div className='mb-3'>
        <Select
          label='Type'
          value={progressEvent}
          onChange={(val) => {
            handleEventChange(val)
          }}
          options={PROGRESS_EVENT_OPTIONS}
          disabled={disabled}
        />
      </div>

      {/* Target Value Input */}
      <div className='mb-3'>
        <NumberInput
          label={`Target (${currentOption?.unit ?? 'value'})`}
          value={target}
          onChange={(val) => {
            onTargetChange(Math.max(1, val))
          }}
          min={1}
          max={progressEvent === 'PLAY' ? 100 : 10000}
          disabled={disabled}
        />
      </div>

      {/* Reward Switches (only for questlines) */}
      {showRewards && (
        <div>
          <label className='block text-xs text-text-secondary mb-2'>Rewards</label>
          <div className='flex flex-wrap gap-x-4 gap-y-2'>
            <Switch
              checked={rewards.gc}
              onCheckedChange={() => {
                handleRewardToggle('gc')
              }}
              label='GC'
              disabled={disabled}
            />
            <Switch
              checked={rewards.sc}
              onCheckedChange={() => {
                handleRewardToggle('sc')
              }}
              label='SC'
              disabled={disabled}
            />
            <Switch
              checked={rewards.freeSpins}
              onCheckedChange={() => {
                handleRewardToggle('freeSpins')
              }}
              label='Free Spins'
              disabled={disabled}
            />
            <Switch
              checked={rewards.collectiblePack}
              onCheckedChange={() => {
                handleRewardToggle('collectiblePack')
              }}
              label='Card Pack'
              disabled={disabled}
            />
            <Switch
              checked={rewards.avatar === true}
              onCheckedChange={() => {
                handleRewardToggle('avatar')
              }}
              label='Avatar'
              disabled={disabled}
            />
          </div>
        </div>
      )}
    </div>
  )
}
