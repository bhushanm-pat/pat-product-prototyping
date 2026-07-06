import type { RewardConfig } from './types'

/**
 * Counts enabled reward toggles in a shared simulator reward config.
 *
 * @param rewards - Reward toggle config to inspect.
 * @returns Number of selected reward types.
 */
export function countEnabledRewards(rewards: RewardConfig): number {
  return (
    Number(rewards.gc) +
    Number(rewards.sc) +
    Number(rewards.freeSpins) +
    Number(rewards.collectiblePack) +
    Number(rewards.avatarFrame === true) +
    Number(rewards.avatar === true)
  )
}

/**
 * Checks whether at least one reward type is selected.
 *
 * @param rewards - Reward toggle config to inspect.
 * @returns True when any reward type is enabled.
 */
export function hasEnabledReward(rewards: RewardConfig): boolean {
  return countEnabledRewards(rewards) > 0
}

/**
 * Checks whether a value is defined, finite, and greater than zero.
 *
 * @param value - Numeric value to inspect.
 * @returns True when value is a positive finite number.
 */
export function isPositiveFiniteNumber(value: number | undefined): value is number {
  return value !== undefined && Number.isFinite(value) && value > 0
}

/**
 * Checks whether a value is a positive finite integer.
 *
 * @param value - Numeric value to inspect.
 * @returns True when value is a positive finite integer.
 */
export function isPositiveFiniteInteger(value: number | undefined): value is number {
  return isPositiveFiniteNumber(value) && Number.isInteger(value)
}

/**
 * Checks whether a value is a positive percent in the 1-100 range.
 *
 * @param value - Percent value to inspect.
 * @returns True when value is finite and between 1 and 100.
 */
export function isPositivePercent(value: number | undefined): value is number {
  return isPositiveFiniteNumber(value) && value <= 100
}

/**
 * Checks whether an optional percent weight is absent or in the 0-100 range.
 *
 * @param value - Weight value to inspect.
 * @returns True when value is undefined or finite and between 0 and 100.
 */
export function isOptionalPercentWeight(value: number | undefined): boolean {
  return value === undefined || (Number.isFinite(value) && value >= 0 && value <= 100)
}
