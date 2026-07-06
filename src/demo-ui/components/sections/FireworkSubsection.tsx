/**
 * FireworkSubsection Component
 *
 * Configuration controls for the firework celebration animation.
 * Allows customization of particle type, count, spread, duration, and more.
 */

import React from 'react'
import { Button } from '../ui/Button'
import { Slider } from '../ui/forms/Slider'
import { Select } from '../ui/forms/Select'
import {
  useFireworkConfig,
  useFireworkActions,
  FIREWORK_DEFAULT_CONFIG,
  type FireworkConfig,
  type ParticleType,
} from '@/app/stores/features/useFireworkStore'

const PARTICLE_TYPE_OPTIONS: { value: ParticleType; label: string }[] = [
  { value: 'dots', label: 'Color Dots' },
  { value: 'images', label: 'Gold Coins' },
]

type FireworkPresetConfig = Pick<
  FireworkConfig,
  'burstCount' | 'duration' | 'gravityDistance' | 'particleType' | 'particlesPerBurst' | 'spreadHeight' | 'spreadWidth'
>

interface FireworkReviewPreset {
  config: FireworkPresetConfig
  id: string
  label: string
}

const FIREWORK_REVIEW_PRESETS: FireworkReviewPreset[] = [
  {
    id: 'balanced',
    label: 'Balanced',
    config: {
      particleType: 'dots',
      burstCount: 4,
      particlesPerBurst: 50,
      spreadWidth: 200,
      spreadHeight: 280,
      duration: 1,
      gravityDistance: 200,
    },
  },
  {
    id: 'coin-shower',
    label: 'Coin shower',
    config: {
      particleType: 'images',
      burstCount: 5,
      particlesPerBurst: 65,
      spreadWidth: 240,
      spreadHeight: 320,
      duration: 1.2,
      gravityDistance: 260,
    },
  },
  {
    id: 'big-burst',
    label: 'Big burst',
    config: {
      particleType: 'dots',
      burstCount: 8,
      particlesPerBurst: 80,
      spreadWidth: 360,
      spreadHeight: 360,
      duration: 1.5,
      gravityDistance: 280,
    },
  },
]

/**
 * Renders the Firework Subsection mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FireworkSubsection: React.FC = () => {
  const config = useFireworkConfig()
  const { trigger, updateConfig, resetConfig } = useFireworkActions()

  const isDefault =
    config.particleType === FIREWORK_DEFAULT_CONFIG.particleType &&
    config.burstCount === FIREWORK_DEFAULT_CONFIG.burstCount &&
    config.particlesPerBurst === FIREWORK_DEFAULT_CONFIG.particlesPerBurst &&
    config.spreadWidth === FIREWORK_DEFAULT_CONFIG.spreadWidth &&
    config.spreadHeight === FIREWORK_DEFAULT_CONFIG.spreadHeight &&
    config.duration === FIREWORK_DEFAULT_CONFIG.duration &&
    config.gravityDistance === FIREWORK_DEFAULT_CONFIG.gravityDistance

  const applyPreset = (preset: FireworkReviewPreset) => {
    updateConfig('particleType', preset.config.particleType)
    updateConfig('burstCount', preset.config.burstCount)
    updateConfig('particlesPerBurst', preset.config.particlesPerBurst)
    updateConfig('spreadWidth', preset.config.spreadWidth)
    updateConfig('spreadHeight', preset.config.spreadHeight)
    updateConfig('duration', preset.config.duration)
    updateConfig('gravityDistance', preset.config.gravityDistance)
    trigger()
  }

  const resetToDefaults = () => {
    resetConfig()
    trigger()
  }

  return (
    <div className='space-y-4'>
      {/* Trigger Button */}
      <Button
        data-testid='firework-subsection-trigger'
        onClick={() => {
          trigger()
        }}
        variant='primary'
        className='w-full'
        glow
      >
        Fire Firework
      </Button>

      <div className='space-y-2'>
        <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
        <div aria-label='Firework review presets' className='grid grid-cols-2 gap-2' role='group'>
          {FIREWORK_REVIEW_PRESETS.map((preset) => {
            const isActive =
              config.particleType === preset.config.particleType &&
              config.burstCount === preset.config.burstCount &&
              config.particlesPerBurst === preset.config.particlesPerBurst &&
              config.spreadWidth === preset.config.spreadWidth &&
              config.spreadHeight === preset.config.spreadHeight &&
              config.duration === preset.config.duration &&
              config.gravityDistance === preset.config.gravityDistance

            return (
              <Button
                aria-pressed={isActive}
                data-testid={`firework-preset-${preset.id}`}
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

      {/* Particle Type */}
      <Select
        label='PARTICLE TYPE'
        options={PARTICLE_TYPE_OPTIONS}
        value={config.particleType}
        onChange={(val) => {
          updateConfig('particleType', val)
        }}
      />

      {/* Burst Count */}
      <Slider
        label='BURSTS'
        min={1}
        max={8}
        step={1}
        value={config.burstCount}
        onChange={(val) => {
          updateConfig('burstCount', val)
        }}
      />

      {/* Particles Per Burst */}
      <Slider
        label='PARTICLES'
        min={10}
        max={100}
        step={5}
        value={config.particlesPerBurst}
        onChange={(val) => {
          updateConfig('particlesPerBurst', val)
        }}
      />

      {/* Spread Width */}
      <Slider
        label='SPREAD X'
        min={100}
        max={400}
        step={10}
        value={config.spreadWidth}
        onChange={(val) => {
          updateConfig('spreadWidth', val)
        }}
        unit='px'
      />

      {/* Spread Height */}
      <Slider
        label='SPREAD Y'
        min={100}
        max={400}
        step={10}
        value={config.spreadHeight}
        onChange={(val) => {
          updateConfig('spreadHeight', val)
        }}
        unit='px'
      />

      {/* Animation Duration */}
      <Slider
        label='DURATION'
        min={0.5}
        max={2}
        step={0.1}
        value={config.duration}
        onChange={(val) => {
          updateConfig('duration', val)
        }}
        unit='s'
      />

      {/* Gravity Distance */}
      <Slider
        label='GRAVITY'
        min={100}
        max={400}
        step={10}
        value={config.gravityDistance}
        onChange={(val) => {
          updateConfig('gravityDistance', val)
        }}
        unit='px'
      />

      {/* Reset Button */}
      <Button
        data-testid='firework-subsection-reset-config'
        onClick={resetToDefaults}
        variant='ghost'
        size='sm'
        className='w-full'
        disabled={isDefault}
      >
        Reset to Defaults
      </Button>
    </div>
  )
}
