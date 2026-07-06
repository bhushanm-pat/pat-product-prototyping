/**
 * Reward Generation Utilities
 *
 * Generates reward amounts from RewardConfig using RNG.
 */

import type { RewardConfig, GeneratedReward, RngFunction } from '@/app/chainoffer-simulator/types'
import { GC_REWARD_RANGE, SC_REWARD_RANGE, FREE_SPINS_REWARD_RANGE } from '@/app/chainoffer-simulator/constants'
import { appendRandomItemRewards } from '@/app/simulator-shared'

/**
 * Generates a random integer within a range (inclusive)
 */
function randomInRange(min: number, max: number, rng: RngFunction): number {
  return Math.floor(rng() * (max - min + 1)) + min
}

/**
 * Generates a random float within a range, rounded to 2 decimal places
 */
function randomFloatInRange(min: number, max: number, rng: RngFunction): number {
  const value = rng() * (max - min) + min
  return Math.round(value * 100) / 100
}

/**
 * Generates reward amounts from a RewardConfig.
 *
 * @param config - The reward configuration (which rewards are enabled)
 * @param rng - Random number generator function (defaults to Math.random)
 * @returns Array of generated rewards with amounts
 */
export function generateRewards(config: RewardConfig, rng: RngFunction = Math.random): GeneratedReward[] {
  const rewards: GeneratedReward[] = []

  if (config.gc) {
    rewards.push({
      type: 'GC',
      amount: randomInRange(GC_REWARD_RANGE[0], GC_REWARD_RANGE[1], rng),
    })
  }

  if (config.sc) {
    rewards.push({
      type: 'SC',
      amount: randomFloatInRange(SC_REWARD_RANGE[0], SC_REWARD_RANGE[1], rng),
    })
  }

  if (config.freeSpins) {
    rewards.push({
      type: 'FREE_SPINS',
      amount: randomInRange(FREE_SPINS_REWARD_RANGE[0], FREE_SPINS_REWARD_RANGE[1], rng),
    })
  }

  appendRandomItemRewards(rewards, config, rng)

  return rewards
}
