/**
 * RandomRewardSimulatorSection Component
 *
 * Main container for the random reward simulator editor.
 * Supports multiple random rewards with a list view and add/remove functionality.
 */

import React, { useState, useCallback, useMemo } from 'react'
import { Section } from '../Section'
import { ThemeSelector } from './ThemeSelector'
import { DurationSelector } from './DurationSelector'
import { PrizeTable } from './PrizeTable'
import { SimulatorControls } from './SimulatorControls'
import { LiveStatusDisplay } from './LiveStatusDisplay'
import { StatusTable } from '@/demo-ui/components/ui/feedback/StatusTable'
import { EmptyState } from '@/demo-ui/components/ui/feedback/EmptyState'
import { Button } from '@/demo-ui/components/ui/Button'
import { SimulatorAdvancedOptions } from '@/demo-ui/components/sections/simulators/SimulatorAdvancedOptions'
import { usePublishSimulatorDiagnostics } from '@/demo-ui/stores/useDemoUiDiagnosticsStore'
import { useSimulatorListController } from '@/demo-ui/hooks/useSimulatorListController'
import { generateRandomPrizes } from '@/demo-ui/lib/prizeGenerator'
import {
  useRandomRewardActions,
  useRandomRewardEntries,
  validateConfig,
  getDefaultConfigForTheme,
  DEFAULT_DURATION_MINUTES,
} from '@/app/randomreward-simulator'
import { useRandomRewardAnimationSettings } from '@/app/stores/features/useRandomRewardAnimationStore'
import type {
  ActiveRandomReward,
  PrizeConfig,
  RandomRewardConfig,
  RandomRewardTheme,
} from '@/app/randomreward-simulator'
import {
  useRandomRewardActions as useNewWheelActions,
  useIsWheelOpen,
  useIsPlacementOpen,
  useIsListDialogOpen,
} from '@/app/stores/features/useRandomRewardStore'
import {
  buildRandomRewardConfig,
  buildRandomRewardRows,
  clonePrizes,
  isRandomRewardPresetActive,
  normalizeAnimationSettings,
  RANDOM_REWARD_REVIEW_PRESETS,
  REWARD_COLUMNS,
  type RandomRewardReviewPreset,
} from './randomRewardSimulatorModel'

/**
 * Renders the Random Reward Simulator Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RandomRewardSimulatorSection: React.FC = () => {
  // Old simulator store hooks
  const { create, remove } = useRandomRewardActions()
  const entries = useRandomRewardEntries()
  const hasRewards = entries.length > 0

  // Wheel store hooks for dialog control
  const newWheelActions = useNewWheelActions()
  const isWheelOpen = useIsWheelOpen()
  const isPlacementOpen = useIsPlacementOpen()
  const isListDialogOpen = useIsListDialogOpen()
  const isAnyDialogOpen = isWheelOpen || isPlacementOpen || isListDialogOpen

  // Get global animation settings from the Animations tab
  const animationSettings = normalizeAnimationSettings(useRandomRewardAnimationSettings())

  const {
    now,
    selectedId: selectedRewardId,
    setSelectedId: setSelectedRewardId,
    errors,
    setErrors,
    createFromConfig,
    removeItem,
  } = useSimulatorListController<RandomRewardConfig, ActiveRandomReward>({
    idPrefix: 'randomreward',
    entries,
    create,
    remove,
    validate: validateConfig,
  })

  // Local config state for new rewards
  const [theme, setTheme] = useState<RandomRewardTheme>('default')
  const [durationMinutes, setDurationMinutes] = useState(DEFAULT_DURATION_MINUTES)
  const [prizes, setPrizes] = useState<PrizeConfig[]>(() => generateRandomPrizes())
  usePublishSimulatorDiagnostics('randomreward', {
    activeCount: entries.length,
    errors,
    selectedId: selectedRewardId,
  })

  // Handle theme change
  const handleThemeChange = useCallback(
    (newTheme: RandomRewardTheme) => {
      setTheme(newTheme)
      setErrors([])
    },
    [setErrors],
  )

  // Handle generate new prizes
  const handleGenerateNewPrizes = useCallback(() => {
    setPrizes(generateRandomPrizes())
    setErrors([])
  }, [setErrors])

  const buildRewardConfig = useCallback(
    (nextTheme: RandomRewardTheme, nextDurationMinutes: number, nextPrizes: PrizeConfig[]): RandomRewardConfig => {
      return buildRandomRewardConfig(nextTheme, nextDurationMinutes, nextPrizes, animationSettings)
    },
    [animationSettings],
  )

  const handleAddReward = useCallback(() => {
    if (isAnyDialogOpen) return

    createFromConfig(buildRewardConfig(theme, durationMinutes, prizes))
  }, [isAnyDialogOpen, theme, durationMinutes, prizes, buildRewardConfig, createFromConfig])

  const handleGeneratePreset = useCallback(
    (preset: RandomRewardReviewPreset) => {
      if (isAnyDialogOpen) return

      const presetConfig = getDefaultConfigForTheme(preset.theme)
      const presetPrizes = clonePrizes(presetConfig.prizes)
      setTheme(preset.theme)
      setDurationMinutes(presetConfig.durationMinutes)
      setPrizes(presetPrizes)
      createFromConfig(buildRewardConfig(preset.theme, presetConfig.durationMinutes, presetPrizes))
    },
    [buildRewardConfig, createFromConfig, isAnyDialogOpen],
  )

  // Handle remove reward. Wraps the shared remove with wheel-store cleanup so an
  // open converted preview is cleared when its source reward is removed.
  const handleRemoveReward = useCallback(
    (rewardId: string) => {
      removeItem(rewardId)
      if (isAnyDialogOpen) {
        newWheelActions.clearAllRewards()
      }
    },
    [isAnyDialogOpen, newWheelActions, removeItem],
  )

  // Build table rows from entries
  const tableRows = useMemo(() => {
    return buildRandomRewardRows({
      entries,
      now,
      onRemove: handleRemoveReward,
      onSelect: setSelectedRewardId,
      selectedRewardId,
    })
  }, [entries, selectedRewardId, setSelectedRewardId, handleRemoveReward, now])

  return (
    <div className='space-y-0'>
      {/* Active Rewards List */}
      <Section title={`Active Rewards (${String(entries.length)})`} defaultOpen data-testid='randomreward-list-section'>
        {entries.length === 0 ? (
          <EmptyState
            action={
              <Button
                data-testid='randomreward-empty-add'
                disabled={isAnyDialogOpen}
                onClick={handleAddReward}
                size='sm'
                variant='primary'
              >
                Add Reward
              </Button>
            }
            data-testid='randomreward-empty-state'
            description='Add a reward to inspect popup availability, expiry, and claim state.'
            size='sm'
            title='No active random rewards'
            variant='dashed'
          />
        ) : (
          <>
            <StatusTable columns={REWARD_COLUMNS} rows={tableRows} showRemove />

            {/* Close button when a converted preview dialog is open */}
            {isAnyDialogOpen && (
              <Button
                variant='secondary'
                size='sm'
                className='mt-3 w-full'
                onClick={() => {
                  newWheelActions.closeWheel()
                  newWheelActions.hidePlacement()
                  newWheelActions.closeListDialog()
                }}
                data-testid='close-wheel-btn'
              >
                Close Dialog
              </Button>
            )}
          </>
        )}
      </Section>

      {/* Live Status for Selected Reward */}
      {selectedRewardId && (
        <Section title='Selected Reward Status' defaultOpen data-testid='randomreward-status-section'>
          <LiveStatusDisplay rewardId={selectedRewardId} />
        </Section>
      )}

      {/* Add New Reward Form */}
      <Section
        title='Add New Random Reward'
        defaultOpen={!hasRewards}
        openWhenDefaultOpen
        data-testid='randomreward-add-section'
      >
        <div className='space-y-4'>
          <div className='space-y-2'>
            <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
            <div aria-label='Random reward review presets' className='grid grid-cols-2 gap-2' role='group'>
              {RANDOM_REWARD_REVIEW_PRESETS.map((preset) => {
                const isActive = isRandomRewardPresetActive(preset, theme, durationMinutes, prizes)
                return (
                  <Button
                    aria-pressed={isActive}
                    data-testid={`randomreward-preset-${preset.id}`}
                    key={preset.id}
                    onClick={() => {
                      handleGeneratePreset(preset)
                    }}
                    disabled={isAnyDialogOpen}
                    size='sm'
                    variant={isActive ? 'primary' : 'secondary'}
                  >
                    {preset.label}
                  </Button>
                )
              })}
            </div>
          </div>

          {/* Theme Selector */}
          <ThemeSelector theme={theme} onThemeChange={handleThemeChange} disabled={false} />

          {/* Duration */}
          <DurationSelector duration={durationMinutes} onDurationChange={setDurationMinutes} disabled={false} />

          {/* Prize Table (expert view; prizes stay randomized by default) */}
          <SimulatorAdvancedOptions
            data-testid='randomreward-advanced-options'
            summary={`${String(prizes.length)} random prizes`}
          >
            <PrizeTable prizes={prizes} onGenerateNew={handleGenerateNewPrizes} disabled={false} />
          </SimulatorAdvancedOptions>

          {/* Controls */}
          <SimulatorControls onAdd={handleAddReward} errors={errors} disabled={isAnyDialogOpen} />
        </div>
      </Section>
    </div>
  )
}
