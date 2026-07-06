/**
 * LoyaltySection Component
 *
 * Editor section for controlling the loyalty system.
 * Displays current level, XP, and progress.
 * Allows setting the user to a specific level for testing.
 */

import { useMemo } from 'react'
import { getLevelByXP, getNextLevel, calculateProgressPercentage } from '@/app/data/loyaltyLevels'
import { useDialogActions, useUIStore } from '@/app/stores/core/useUIStore'
import { LOYALTY_LEVELS, useLoyaltyActions, useLoyaltyData } from '@/app/stores/features/useLoyaltyStore'
import React from 'react'
import { Button } from '../ui/Button'
import { NumberInput } from '../ui/forms/NumberInput'
import { Select } from '../ui/forms/Select'
import { StatusRow } from '../ui/feedback/StatusTable'
import { Section } from './Section'

interface LoyaltyReviewPreset {
  id: string
  label: string
  xp: number
}

function getLevelXp(rank: number): number {
  return LOYALTY_LEVELS.find((level) => level.rank === rank)?.xpRequired ?? 0
}

const LOYALTY_REVIEW_PRESETS: LoyaltyReviewPreset[] = [
  { id: 'newcomer', label: 'Newcomer', xp: getLevelXp(1) },
  { id: 'near-level-up', label: 'Near level-up', xp: Math.max(0, getLevelXp(2) - 1) },
  { id: 'superstar', label: 'Superstar', xp: getLevelXp(5) },
  { id: 'max-tier', label: 'Max tier', xp: getLevelXp(7) },
]

/**
 * Renders the Loyalty Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const LoyaltySection: React.FC = () => {
  const { xp, isLevelingUp } = useLoyaltyData()
  const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
  const nextLevel = useMemo(() => getNextLevel(currentLevel) ?? currentLevel, [currentLevel])
  const progressPercentage = useMemo(() => calculateProgressPercentage(xp, currentLevel), [xp, currentLevel])
  const isMaxLevel = useMemo(() => getNextLevel(currentLevel) === undefined, [currentLevel])
  const { setLevel, setXP, reset, clearLevelingUp, triggerLevelUpAnimation } = useLoyaltyActions()
  const isDialogOpen = useUIStore((state) => state.dialogs.loyalty)
  const { toggleDialog } = useDialogActions()
  const isNewcomerIdle = xp === 0 && !isLevelingUp

  const applyReviewPreset = (preset: LoyaltyReviewPreset) => {
    setXP(preset.xp)
    clearLevelingUp()
  }

  return (
    <Section title='Loyalty' defaultOpen={true} data-testid='loyalty-section'>
      <div className='space-y-4'>
        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
          <div aria-label='Loyalty review presets' className='grid grid-cols-2 gap-2' role='group'>
            {LOYALTY_REVIEW_PRESETS.map((preset) => {
              const isActive = xp === preset.xp
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`loyalty-preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    applyReviewPreset(preset)
                  }}
                  size='sm'
                  variant={isActive ? 'primary' : 'secondary'}
                >
                  {preset.label}
                </Button>
              )
            })}
          </div>
        </div>

        {/* Current Status Display */}
        <div aria-label='Loyalty status' className='space-y-1' role='status'>
          <StatusRow label='Current Level' value={currentLevel.name} />
          <StatusRow label='Level Rank' value={`${String(currentLevel.rank)} / ${String(LOYALTY_LEVELS.length)}`} />
          <StatusRow label='Progress' value={`${String(Math.round(progressPercentage))}%`} />
          <StatusRow label='Next Level' value={isMaxLevel ? '(Max Level)' : nextLevel.name} />
        </div>

        {/* XP Input */}
        <NumberInput
          label='FAMEPOINTS (XP)'
          value={xp}
          onChange={(val) => {
            setXP(val)
          }}
          min={0}
          precision={0}
        />

        {/* Level Selector */}
        <Select
          label='SET LEVEL'
          value={String(currentLevel.rank)}
          onChange={(val) => {
            setLevel(parseInt(val, 10))
          }}
          options={LOYALTY_LEVELS.map((level) => ({
            value: String(level.rank),
            label: `${String(level.rank)}. ${level.name} (${String(level.xpRequired?.toLocaleString() ?? 0)} XP)`,
          }))}
        />

        {/* Action Buttons */}
        <div className='space-y-2'>
          <Button
            ariaLabel={`${isDialogOpen ? 'Close' : 'Open'} loyalty dialog`}
            aria-pressed={isDialogOpen}
            data-testid='loyalty-section-toggle-dialog'
            onClick={() => {
              toggleDialog('loyalty')
            }}
            variant='primary'
            className='w-full'
          >
            {isDialogOpen ? 'Close Dialog' : 'Open Dialog'}
          </Button>

          <Button
            data-testid='loyalty-section-trigger-level-up-animation'
            onClick={() => {
              triggerLevelUpAnimation()
            }}
            variant='secondary'
            className='w-full'
            disabled={isLevelingUp}
          >
            {isLevelingUp ? 'Animating...' : 'Test Level-Up Animation'}
          </Button>

          <Button
            data-testid='loyalty-section-reset'
            onClick={() => {
              reset()
            }}
            variant='secondary'
            className='w-full'
            disabled={isNewcomerIdle}
          >
            Reset to Newcomer
          </Button>
        </div>
      </div>
    </Section>
  )
}
