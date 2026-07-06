/**
 * Free Reward View — public entry.
 * Baseline component + shared contract/helpers used by feature variants.
 */

export { FreeRewardView } from './FreeRewardView'
export { FREE_REWARD_FEATURE_KEYS } from './types'
export type { FreeRewardViewProps, FreeRewardFeatureKey } from './types'
export {
  filterToFreePrizes,
  toPresentation,
  toPresentations,
  isFreeRewardKey,
  type PrizePresentation,
} from './rewardViewShared'
