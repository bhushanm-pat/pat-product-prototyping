import { formatTimeRemaining } from '@/demo-ui/lib/formatTime'
import type { StatusTableColumn, StatusTableRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import {
  DEFAULT_DURATION_MINUTES,
  getDefaultConfigForTheme,
  type ActiveRandomReward,
  type PrizeConfig,
  type RandomRewardConfig,
  type RandomRewardTheme,
} from '@/app/randomreward-simulator'
import { DEFAULT_REVEAL_DELAY_MS, DEFAULT_SPIN_DURATION_MS } from '@/app/stores/features/useRandomRewardAnimationStore'

export interface NormalizedAnimationSettings {
  revealDelayMs: number
  showSpinAnimation: boolean
  spinDurationMs: number
}

interface RawAnimationSettings {
  revealDelayMs: number
  showSpinAnimation: unknown
  spinDurationMs: number
}

export interface RandomRewardReviewPreset {
  id: string
  label: string
  theme: RandomRewardTheme
}

/** Table columns for active random rewards. */
export const REWARD_COLUMNS: StatusTableColumn[] = [
  { key: 'name', label: 'Name' },
  { key: 'theme', label: 'Theme' },
  { key: 'status', label: 'Status' },
]

/** One-click review states for random reward reference workflows. */
export const RANDOM_REWARD_REVIEW_PRESETS: readonly RandomRewardReviewPreset[] = [
  { id: 'daily-spin', label: 'Daily spin', theme: 'default' },
  { id: 'loyalty-wheel', label: 'Loyalty wheel', theme: 'loyalty_wheel' },
  { id: 'birthday-bonus', label: 'Birthday bonus', theme: 'playfame_birthday' },
  { id: 'figma-wheel', label: 'Figma wheel', theme: 'figma_wheel' },
]

const PRIZE_CONFIG_KEYS: ReadonlyArray<keyof PrizeConfig> = [
  'type',
  'amount',
  'freeSpinsCount',
  'discount',
  'packType',
  'frameId',
  'avatarId',
  'label',
  'weight',
]

function normalizeAnimationTimingMs(value: number, fallback: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

/**
 * Clamps persisted animation defaults before a simulator reward is created.
 */
export function normalizeAnimationSettings(settings: RawAnimationSettings): NormalizedAnimationSettings {
  return {
    revealDelayMs: normalizeAnimationTimingMs(settings.revealDelayMs, DEFAULT_REVEAL_DELAY_MS, 0, 1000),
    showSpinAnimation: settings.showSpinAnimation === true,
    spinDurationMs: normalizeAnimationTimingMs(settings.spinDurationMs, DEFAULT_SPIN_DURATION_MS, 1000, 6000),
  }
}

/**
 * Returns unclaimed, unexpired simulator rewards.
 */
export function getActiveRandomRewardEntries(
  entries: readonly [string, ActiveRandomReward][],
  now: number,
): Array<[string, ActiveRandomReward]> {
  return entries.filter(([, reward]) => {
    const isExpired = now > reward.expiresAt
    const isClaimed = reward.status === 'claimed'
    return !isExpired && !isClaimed
  })
}

/** Returns a defensive copy of a prize config list. */
export function clonePrizes(prizeConfig: readonly PrizeConfig[]): PrizeConfig[] {
  return prizeConfig.map((prize) => ({ ...prize }))
}

function arePrizeConfigsEqual(a: PrizeConfig, b: PrizeConfig): boolean {
  return PRIZE_CONFIG_KEYS.every((key) => a[key] === b[key])
}

function arePrizeListsEqual(a: readonly PrizeConfig[], b: readonly PrizeConfig[]): boolean {
  return (
    a.length === b.length &&
    a.every((prize, index) => {
      const other = b[index]
      return other !== undefined && arePrizeConfigsEqual(prize, other)
    })
  )
}

/**
 * Checks whether the editor values still match a review preset.
 */
export function isRandomRewardPresetActive(
  preset: RandomRewardReviewPreset,
  theme: RandomRewardTheme,
  durationMinutes: number,
  prizes: readonly PrizeConfig[],
): boolean {
  const presetConfig = getDefaultConfigForTheme(preset.theme)
  return (
    theme === preset.theme &&
    durationMinutes === presetConfig.durationMinutes &&
    arePrizeListsEqual(prizes, presetConfig.prizes)
  )
}

/**
 * Builds a simulator config from editor values and normalized animation defaults.
 */
export function buildRandomRewardConfig(
  nextTheme: RandomRewardTheme,
  nextDurationMinutes: number,
  nextPrizes: PrizeConfig[],
  animationSettings: NormalizedAnimationSettings,
): RandomRewardConfig {
  const themeConfig = getDefaultConfigForTheme(nextTheme)
  return {
    theme: nextTheme,
    name: themeConfig.name,
    description: themeConfig.description,
    durationMinutes: nextDurationMinutes,
    prizes: nextPrizes,
    showSpinAnimation: animationSettings.showSpinAnimation,
    spinDurationMs: animationSettings.showSpinAnimation ? animationSettings.spinDurationMs : undefined,
    revealDelayMs: animationSettings.showSpinAnimation ? animationSettings.revealDelayMs : undefined,
  }
}

function themeLabel(theme: RandomRewardTheme): string {
  switch (theme) {
    case 'loyalty_wheel':
      return 'Loyalty'
    case 'playfame_birthday':
      return 'Birthday'
    case 'figma_wheel':
      return 'Figma'
    default:
      return 'Default'
  }
}

interface BuildRandomRewardRowsParams {
  entries: readonly [string, ActiveRandomReward][]
  now: number
  onRemove: (rewardId: string) => void
  onSelect: (rewardId: string) => void
  selectedRewardId: string | null
}

/**
 * Builds StatusTable rows for active simulator reward entries.
 */
export function buildRandomRewardRows({
  entries,
  now,
  onRemove,
  onSelect,
  selectedRewardId,
}: BuildRandomRewardRowsParams): StatusTableRow[] {
  return entries.map(([id, reward], index) => {
    const isExpired = now > reward.expiresAt
    const label = themeLabel(reward.config.theme)
    const rewardLabel = `${reward.config.name} #${String(index + 1)}`
    const status =
      reward.status === 'claimed' ? 'Claimed' : isExpired ? 'Expired' : formatTimeRemaining(reward.expiresAt)

    return {
      id,
      ariaLabel: `Select random reward ${reward.config.name} ${String(index + 1)}, ${label} theme, ${status}`,
      cells: { name: rewardLabel, theme: label, status },
      isSelected: selectedRewardId === id,
      onClick: () => {
        onSelect(id)
      },
      onRemove: () => {
        onRemove(id)
      },
      removeLabel: `Remove random reward ${reward.config.name} ${String(index + 1)}, ${label} theme, ${status}`,
    }
  })
}

/** Default starting duration for random reward review controls. */
export const DEFAULT_RANDOM_REWARD_REVIEW_DURATION_MINUTES = DEFAULT_DURATION_MINUTES
