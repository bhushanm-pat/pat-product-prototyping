/**
 * RandomRewardAnimationSection Component
 *
 * Controls for random reward wheel spin animation timing.
 * These settings are used as defaults when creating new random rewards.
 */

import React from 'react'
import { Section } from './Section'
import { Slider } from '../ui/forms/Slider'
import { Button } from '../ui/Button'
import { Switch } from '../ui/forms/Switch'
import {
  useRandomRewardAnimationSettings,
  useRandomRewardAnimationActions,
  DEFAULT_SPIN_DURATION_MS,
  DEFAULT_REVEAL_DELAY_MS,
} from '@/app/stores/features/useRandomRewardAnimationStore'

interface RandomRewardAnimationPreset {
  id: string
  label: string
  revealDelayMs: number
  showSpinAnimation: boolean
  spinDurationMs: number
}

const RANDOM_REWARD_ANIMATION_PRESETS: RandomRewardAnimationPreset[] = [
  {
    id: 'off',
    label: 'Off',
    showSpinAnimation: false,
    spinDurationMs: DEFAULT_SPIN_DURATION_MS,
    revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
  },
  {
    id: 'quick',
    label: 'Quick spin',
    showSpinAnimation: true,
    spinDurationMs: 1800,
    revealDelayMs: 100,
  },
  {
    id: 'standard',
    label: 'Standard spin',
    showSpinAnimation: true,
    spinDurationMs: DEFAULT_SPIN_DURATION_MS,
    revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
  },
  {
    id: 'cinematic',
    label: 'Cinematic',
    showSpinAnimation: true,
    spinDurationMs: 4500,
    revealDelayMs: 500,
  },
]

/**
 * Renders the Random Reward Animation Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RandomRewardAnimationSection: React.FC = () => {
  const { spinDurationMs, revealDelayMs, showSpinAnimation } = useRandomRewardAnimationSettings()
  const { setSpinDuration, setRevealDelay, setShowSpinAnimation, resetToDefaults } = useRandomRewardAnimationActions()

  const isDefault =
    spinDurationMs === DEFAULT_SPIN_DURATION_MS && revealDelayMs === DEFAULT_REVEAL_DELAY_MS && !showSpinAnimation

  const applyPreset = (preset: RandomRewardAnimationPreset) => {
    setShowSpinAnimation(preset.showSpinAnimation)
    setSpinDuration(preset.spinDurationMs)
    setRevealDelay(preset.revealDelayMs)
  }

  return (
    <Section title='Random Reward' defaultOpen={false} data-testid='random-reward-animation-section'>
      <div className='space-y-4'>
        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Timing Presets</div>
          <div aria-label='Random reward timing presets' className='grid grid-cols-2 gap-2' role='group'>
            {RANDOM_REWARD_ANIMATION_PRESETS.map((preset) => {
              const isActive =
                showSpinAnimation === preset.showSpinAnimation &&
                spinDurationMs === preset.spinDurationMs &&
                revealDelayMs === preset.revealDelayMs

              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`random-reward-animation-preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    applyPreset(preset)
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

        <div className='flex items-center justify-between gap-3'>
          <div className='space-y-0.5'>
            <span className='text-xs font-medium text-text-primary'>Wheel Spin Animation</span>
            <p className='text-[10px] text-text-tertiary'>Apply timing defaults to new random rewards</p>
          </div>
          <Switch
            ariaLabel='Wheel Spin Animation'
            checked={showSpinAnimation}
            onCheckedChange={setShowSpinAnimation}
            data-testid='random-reward-animation-enabled'
          />
        </div>

        {/* Spin Duration */}
        <Slider
          label='SPIN DURATION'
          min={1}
          max={6}
          step={0.5}
          value={spinDurationMs / 1000}
          onChange={(val) => {
            setSpinDuration(val * 1000)
          }}
          unit='s'
          disabled={!showSpinAnimation}
        />

        {/* Reveal Delay */}
        <Slider
          label='REVEAL DELAY'
          min={0}
          max={1}
          step={0.1}
          value={revealDelayMs / 1000}
          onChange={(val) => {
            setRevealDelay(val * 1000)
          }}
          unit='s'
          disabled={!showSpinAnimation}
        />

        {/* Total animation indicator */}
        {showSpinAnimation && (
          <div className='text-[10px] text-text-tertiary italic'>
            Total: {((spinDurationMs + revealDelayMs) / 1000).toFixed(1)}s
          </div>
        )}

        {/* Reset Button */}
        <Button
          data-testid='random-reward-animation-section-reset-to-defaults'
          onClick={resetToDefaults}
          variant='ghost'
          size='sm'
          className='w-full'
          disabled={isDefault}
        >
          Reset to Defaults
        </Button>
      </div>
    </Section>
  )
}
