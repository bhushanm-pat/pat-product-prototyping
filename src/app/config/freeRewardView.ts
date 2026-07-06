/**
 * Free Reward View feature contract.
 *
 * Shared by app stores, demo controls, and reward-view components that need the
 * supported free-prize feature key set without depending on component barrels.
 */

import type { PrizeFeatureKey } from '@/app/types/random-reward'

/**
 * Feature keys the free reward preview/view is designed to render first-class.
 * Other keys (`purchase_offer`, `no_win`) are intentionally out of scope.
 */
export const FREE_REWARD_FEATURE_KEYS = [
  'gc',
  'sc',
  'free_spin',
  'xp_variant',
  'collectible_pack',
  'avatar',
  'random_reward',
] as const satisfies readonly PrizeFeatureKey[]

/** Narrow union of feature keys handled first-class by the free reward view. */
export type FreeRewardFeatureKey = (typeof FREE_REWARD_FEATURE_KEYS)[number]
