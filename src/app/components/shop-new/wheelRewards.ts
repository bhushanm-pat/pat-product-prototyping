/**
 * Shared helpers for the post-purchase random reward model (`WheelReward`).
 * Used by every reveal presentation (bonus wheel, MegaBonanza chest) so the
 * payout behavior cannot drift between presentations.
 */

import type { WheelReward } from '@/app/types/shopNew'

type RngFunction = () => number

/**
 * Picks a random reward weighted by each segment's probability.
 *
 * @param rewards - Non-empty reward list whose probabilities sum to 1.
 * @param rng - Random number generator, injected by tests and replay tooling.
 * @returns The picked reward and its index in the input list.
 * @throws Error when `rewards` is empty.
 * @example pickWeightedWheelReward(rewards).reward.label // '+5 Free SC Spins'
 */
export function pickWeightedWheelReward(
  rewards: readonly WheelReward[],
  rng: RngFunction = Math.random,
): { reward: WheelReward; index: number } {
  const rand = rng()
  let cumulative = 0
  for (let i = 0; i < rewards.length; i++) {
    const r = rewards[i]
    if (!r) continue
    cumulative += r.probability
    if (rand <= cumulative) return { reward: r, index: i }
  }
  const last = rewards[rewards.length - 1]
  if (!last) throw new Error('pickWeightedWheelReward called with empty rewards array')
  return { reward: last, index: rewards.length - 1 }
}
