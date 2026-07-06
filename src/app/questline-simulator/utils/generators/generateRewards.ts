/**
 * Reward Amount Generators
 *
 * Generates random reward amounts based on reward configuration.
 * All generators accept an optional RNG function for deterministic testing.
 */

import type { GeneratedReward, RewardConfig, RngFunction } from '@/app/questline-simulator/types'
import { GC_REWARD_RANGE, SC_REWARD_RANGE, FREE_SPINS_REWARD_RANGE } from '@/app/questline-simulator/constants'
import { appendRandomItemRewards } from '@/app/simulator-shared'
import { randomInt } from './createRng'

/**
 * Generates a GC reward amount.
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns GC amount (500-5000)
 */
export function generateGcAmount(rng: RngFunction = Math.random): number {
  return randomInt(GC_REWARD_RANGE.min, GC_REWARD_RANGE.max, rng)
}

/**
 * Generates an SC reward amount.
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns SC amount (25-250)
 */
export function generateScAmount(rng: RngFunction = Math.random): number {
  return randomInt(SC_REWARD_RANGE.min, SC_REWARD_RANGE.max, rng)
}

/**
 * Generates a free spins reward amount.
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns Free spins count (5-20)
 */
export function generateFreeSpinsAmount(rng: RngFunction = Math.random): number {
  return randomInt(FREE_SPINS_REWARD_RANGE.min, FREE_SPINS_REWARD_RANGE.max, rng)
}

/**
 * Generates an array of rewards based on the reward configuration.
 *
 * @param config - Reward configuration with enabled types
 * @param rng - RNG function (defaults to Math.random)
 * @returns Array of generated rewards
 *
 * @example
 * ```ts
 * const rewards = generateRewards({ gc: true, sc: true, freeSpins: false })
 * // Returns: [{ type: 'GC', amount: 2500 }, { type: 'SC', amount: 150 }]
 * ```
 */
export function generateRewards(config: RewardConfig, rng: RngFunction = Math.random): GeneratedReward[] {
  const rewards: GeneratedReward[] = []

  if (config.gc) {
    rewards.push({ type: 'GC', amount: generateGcAmount(rng) })
  }

  if (config.sc) {
    rewards.push({ type: 'SC', amount: generateScAmount(rng) })
  }

  if (config.freeSpins) {
    rewards.push({ type: 'FREE_SPINS', amount: generateFreeSpinsAmount(rng) })
  }

  appendRandomItemRewards(rewards, config, rng)

  return rewards
}
