/**
 * BonusRewardConfig Component
 *
 * Switches for configuring bonus/ultimate reward types.
 */

import React from 'react'
import { Switch } from '@/demo-ui/components/ui/forms/Switch'
import type { RewardConfig } from '@/app/questline-simulator'

interface BonusRewardConfigProps {
  /** Current bonus reward configuration */
  bonusReward: RewardConfig
  /** Handler for bonus reward change */
  onBonusRewardChange: (config: RewardConfig) => void
  /** Whether the config is disabled */
  disabled?: boolean
}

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
 * Renders the Bonus Reward Config mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BonusRewardConfig: React.FC<BonusRewardConfigProps> = ({
  bonusReward,
  onBonusRewardChange,
  disabled = false,
}) => {
  const handleToggle = (key: keyof RewardConfig) => {
    const nextReward = { ...bonusReward, [key]: !bonusReward[key] }
    if (!hasEnabledReward(nextReward)) return

    onBonusRewardChange(nextReward)
  }

  return (
    <div>
      <label className='block text-xs font-medium text-text-secondary uppercase tracking-wider mb-2'>
        Bonus Reward
      </label>
      <div className='flex flex-wrap gap-x-4 gap-y-2 p-3 rounded-md bg-surface border border-border-subtle'>
        <Switch
          checked={bonusReward.gc}
          onCheckedChange={() => {
            handleToggle('gc')
          }}
          label='GC'
          disabled={disabled}
        />
        <Switch
          checked={bonusReward.sc}
          onCheckedChange={() => {
            handleToggle('sc')
          }}
          label='SC'
          disabled={disabled}
        />
        <Switch
          checked={bonusReward.freeSpins}
          onCheckedChange={() => {
            handleToggle('freeSpins')
          }}
          label='Free Spins'
          disabled={disabled}
        />
        <Switch
          checked={bonusReward.collectiblePack}
          onCheckedChange={() => {
            handleToggle('collectiblePack')
          }}
          label='Card Pack'
          disabled={disabled}
        />
        <Switch
          checked={bonusReward.avatar === true}
          onCheckedChange={() => {
            handleToggle('avatar')
          }}
          label='Avatar'
          disabled={disabled}
        />
      </div>
    </div>
  )
}
