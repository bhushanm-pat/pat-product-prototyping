/**
 * Free Reward Preview Section
 *
 * Editor-panel controls for the isolated reward-view preview. All visual
 * rendering happens inside the phone mock via `FreeRewardPreviewDialog`,
 * which reads state from `useFreeRewardPreviewStore`. This section only
 * writes to that store.
 *
 *   - Toggle which prize types are in the random pool.
 *   - Regenerate a random combo, fill with all types, or replay animations.
 *   - Open the preview dialog in the phone mock.
 */

import React, { useCallback, useMemo } from 'react'
import { m } from 'motion/react'
import { Section } from '../Section'
import { Button } from '@/demo-ui/components/ui/Button'
import { FREE_REWARD_FEATURE_KEYS, type FreeRewardFeatureKey } from '@/app/config/freeRewardView'
import { generateRandomFreeCombo } from '@/app/data/random-reward/freeRewardComboGenerator'
import { useFreeRewardPreviewData, useFreeRewardPreviewActions } from '@/app/stores/features/useFreeRewardPreviewStore'
import type { Prize } from '@/app/types/random-reward'

const TYPE_LABELS: Record<FreeRewardFeatureKey, string> = {
  gc: 'Gold Coins',
  sc: 'Sweepstake Coins',
  free_spin: 'Free Spins',
  xp_variant: 'XP / Stars',
  collectible_pack: 'Card Pack',
  avatar: 'Avatar',
  random_reward: 'Mystery Reward',
}

interface FreeRewardReviewPreset {
  id: string
  label: string
  enabledTypes: readonly FreeRewardFeatureKey[]
  prizes: readonly Prize[]
}

const FREE_REWARD_REVIEW_PRESETS: FreeRewardReviewPreset[] = [
  {
    id: 'baseline-gc',
    label: 'Baseline GC',
    enabledTypes: ['gc'],
    prizes: [{ code: 'preset-gc', featureKey: 'gc', data: { gcAmount: 25_000 } }],
  },
  {
    id: 'jackpot-stack',
    label: 'Jackpot stack',
    enabledTypes: ['gc', 'sc', 'free_spin'],
    prizes: [
      { code: 'preset-gc', featureKey: 'gc', data: { gcAmount: 100_000 } },
      { code: 'preset-sc', featureKey: 'sc', data: { scAmount: 25 } },
      {
        code: 'preset-free-spin',
        featureKey: 'free_spin',
        data: { freeSpinsPrizeInfo: { bonusCode: 'bonus', productCode: 'slots', count: 50 } },
      },
    ],
  },
  {
    id: 'pack-vault',
    label: 'Pack vault',
    enabledTypes: ['collectible_pack', 'avatar', 'xp_variant'],
    prizes: [
      { code: 'preset-pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'diamond' } },
      { code: 'preset-avatar', featureKey: 'avatar', data: { avatarId: 'guy-grin-00001' } },
      { code: 'preset-xp', featureKey: 'xp_variant', data: { xpAmount: 1_000, variantName: 'Stars' } },
    ],
  },
  {
    id: 'full-ledger',
    label: 'Full ledger',
    enabledTypes: FREE_REWARD_FEATURE_KEYS,
    prizes: [
      { code: 'preset-gc', featureKey: 'gc', data: { gcAmount: 1_000_000 } },
      { code: 'preset-sc', featureKey: 'sc', data: { scAmount: 50 } },
      {
        code: 'preset-free-spin',
        featureKey: 'free_spin',
        data: { freeSpinsPrizeInfo: { bonusCode: 'bonus', productCode: 'slots', count: 100 } },
      },
      { code: 'preset-xp', featureKey: 'xp_variant', data: { xpAmount: 2_500, variantName: 'Stars' } },
      { code: 'preset-pack', featureKey: 'collectible_pack', data: { collectiblePackType: 'royal_purple' } },
      { code: 'preset-avatar', featureKey: 'avatar', data: { avatarId: 'guy-grin-00001' } },
      { code: 'preset-random-reward', featureKey: 'random_reward' },
    ],
  },
]

function clonePresetPrizes(prizes: readonly Prize[]): Prize[] {
  return prizes.map((prize) => ({
    ...prize,
    data:
      prize.data === undefined
        ? undefined
        : {
            ...prize.data,
            freeSpinsPrizeInfo:
              prize.data.freeSpinsPrizeInfo === undefined ? undefined : { ...prize.data.freeSpinsPrizeInfo },
          },
  }))
}

function normalizeEnabledTypes(types: readonly string[]): FreeRewardFeatureKey[] {
  const selectedTypes = new Set(types)
  const normalizedTypes = FREE_REWARD_FEATURE_KEYS.filter((key) => selectedTypes.has(key))
  return normalizedTypes.length > 0 ? normalizedTypes : ['gc']
}

function isFreeRewardFeatureKey(value: string): value is FreeRewardFeatureKey {
  return FREE_REWARD_FEATURE_KEYS.includes(value as FreeRewardFeatureKey)
}

function normalizePrizesForEnabledTypes(
  prizes: readonly Prize[],
  enabledTypes: readonly FreeRewardFeatureKey[],
): Prize[] {
  const enabledTypeSet = new Set(enabledTypes)
  const normalizedPrizes = prizes.filter((prize) => {
    return isFreeRewardFeatureKey(prize.featureKey) && enabledTypeSet.has(prize.featureKey)
  })

  return normalizedPrizes.length > 0 ? normalizedPrizes : generateRandomFreeCombo({ allowedTypes: enabledTypes })
}

function freeRewardPresetMatches({
  enabledTypes,
  isOpen,
  preset,
  prizes,
}: {
  enabledTypes: readonly FreeRewardFeatureKey[]
  isOpen: boolean
  preset: FreeRewardReviewPreset
  prizes: readonly Prize[]
}): boolean {
  if (!isOpen) return false
  if (!featureKeyListsMatch(enabledTypes, normalizeEnabledTypes(preset.enabledTypes))) return false
  return prizesMatchPreset(prizes, preset.prizes)
}

function featureKeyListsMatch(
  current: readonly FreeRewardFeatureKey[],
  expected: readonly FreeRewardFeatureKey[],
): boolean {
  return current.length === expected.length && current.every((key, index) => key === expected[index])
}

function prizesMatchPreset(currentPrizes: readonly Prize[], presetPrizes: readonly Prize[]): boolean {
  return (
    currentPrizes.length === presetPrizes.length &&
    currentPrizes.every((prize, index) => {
      const presetPrize = presetPrizes[index]
      return (
        presetPrize !== undefined &&
        prize.code === presetPrize.code &&
        prize.featureKey === presetPrize.featureKey &&
        JSON.stringify(prize.data ?? null) === JSON.stringify(presetPrize.data ?? null)
      )
    })
  )
}

/**
 * Renders the Free Reward Preview Section mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FreeRewardPreviewSection: React.FC = () => {
  const { isOpen, prizes, enabledTypes } = useFreeRewardPreviewData()
  const { open, close, setEnabledTypes, setPrizes, replay } = useFreeRewardPreviewActions()

  // The store sanitizes pool/prizes on every write; we only normalize for
  // display so seeded or persisted state renders cleanly before the next write.
  const normalizedEnabledTypes = useMemo(() => normalizeEnabledTypes(enabledTypes), [enabledTypes])
  const normalizedPrizes = useMemo(
    () => normalizePrizesForEnabledTypes(prizes, normalizedEnabledTypes),
    [normalizedEnabledTypes, prizes],
  )

  const handleRegenerate = useCallback(() => {
    setPrizes(generateRandomFreeCombo({ allowedTypes: normalizedEnabledTypes }))
  }, [normalizedEnabledTypes, setPrizes])

  const handleFillAll = useCallback(() => {
    setPrizes(
      generateRandomFreeCombo({
        allowedTypes: normalizedEnabledTypes,
        count: normalizedEnabledTypes.length,
      }),
    )
  }, [normalizedEnabledTypes, setPrizes])

  const handlePreset = useCallback(
    (preset: FreeRewardReviewPreset) => {
      setEnabledTypes(preset.enabledTypes)
      setPrizes(clonePresetPrizes(preset.prizes))
      open()
    },
    [open, setEnabledTypes, setPrizes],
  )

  const toggleType = useCallback(
    (key: FreeRewardFeatureKey) => {
      if (normalizedEnabledTypes.includes(key) && normalizedEnabledTypes.length === 1) return

      const next = normalizedEnabledTypes.includes(key)
        ? normalizedEnabledTypes.filter((k) => k !== key)
        : [...normalizedEnabledTypes, key]
      setEnabledTypes(next)
      setPrizes(generateRandomFreeCombo({ allowedTypes: next }))
    },
    [normalizedEnabledTypes, setEnabledTypes, setPrizes],
  )

  return (
    <Section title='Free Reward View Preview' defaultOpen data-testid='free-reward-preview-section'>
      <div className='space-y-4'>
        <div className='space-y-2'>
          <div className='text-[10px] font-medium text-text-tertiary uppercase tracking-wider'>Review Presets</div>
          <div aria-label='Free reward review presets' className='grid grid-cols-2 gap-2' role='group'>
            {FREE_REWARD_REVIEW_PRESETS.map((preset) => {
              const isActive = freeRewardPresetMatches({
                enabledTypes: normalizedEnabledTypes,
                isOpen,
                preset,
                prizes: normalizedPrizes,
              })
              return (
                <Button
                  aria-pressed={isActive}
                  data-testid={`free-reward-preset-${preset.id}`}
                  key={preset.id}
                  onClick={() => {
                    handlePreset(preset)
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

        <div className='space-y-2'>
          <div className='flex items-center justify-between'>
            <label className='text-xs font-medium text-text-secondary'>Prize Pool</label>
            <span className='text-[10px] text-text-tertiary uppercase tracking-wider'>
              {normalizedEnabledTypes.length} / {FREE_REWARD_FEATURE_KEYS.length}
            </span>
          </div>
          <div aria-label='Free reward prize pool' className='flex flex-wrap gap-1.5' role='group'>
            {FREE_REWARD_FEATURE_KEYS.map((key) => {
              const enabled = normalizedEnabledTypes.includes(key)
              return (
                <m.button
                  key={key}
                  type='button'
                  aria-pressed={enabled}
                  onClick={() => {
                    toggleType(key)
                  }}
                  data-testid={`free-reward-pool-${key}`}
                  whileTap={{ scale: 0.96 }}
                  className={`px-2.5 py-1 rounded-[var(--radius-pill)] text-[10px] font-bold uppercase tracking-wider border transition-colors cursor-pointer ${
                    enabled
                      ? 'bg-[var(--theme-accent)] text-[var(--bg-panel)] border-[var(--theme-accent)]'
                      : 'bg-transparent text-text-tertiary border-[var(--border-default)] hover:text-text-secondary'
                  }`}
                >
                  {TYPE_LABELS[key]}
                </m.button>
              )
            })}
          </div>
        </div>

        <div className='flex gap-2'>
          <Button
            variant='secondary'
            size='sm'
            className='flex-1'
            onClick={handleRegenerate}
            disabled={normalizedEnabledTypes.length === 0}
            data-testid='free-reward-regenerate'
          >
            Random
          </Button>
          <Button
            variant='secondary'
            size='sm'
            className='flex-1'
            onClick={handleFillAll}
            disabled={normalizedEnabledTypes.length === 0}
            data-testid='free-reward-fill-all'
          >
            All Types
          </Button>
          <Button
            variant='ghost'
            size='sm'
            className='flex-1'
            onClick={replay}
            disabled={!isOpen}
            data-testid='free-reward-replay'
          >
            Replay
          </Button>
        </div>

        <div className='text-[10px] font-mono uppercase tracking-widest text-text-tertiary'>
          Current combo: {normalizedPrizes.map((p) => p.featureKey).join(' • ') || '—'}
        </div>

        <div className='flex gap-2'>
          <Button
            variant='primary'
            size='sm'
            className='flex-1'
            onClick={open}
            disabled={normalizedPrizes.length === 0}
            data-testid='free-reward-open'
          >
            {isOpen ? 'Reopen Preview' : 'Open Preview'}
          </Button>
          {isOpen && (
            <Button variant='secondary' size='sm' className='flex-1' onClick={close} data-testid='free-reward-close'>
              Close Preview
            </Button>
          )}
        </div>

        <p className='text-[10px] text-text-tertiary italic leading-snug'>
          Preview renders inside the phone mock — fireworks and brand tokens apply to the real app surface, not the
          editor panel.
        </p>
      </div>
    </Section>
  )
}
