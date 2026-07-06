/**
 * rewards-picker — Layer-2 (composite) picker. Composes game-picker,
 * purchase-offer-picker, random-reward-picker, and xp-variant-picker.
 * See docs/adr/0010-picker-layering.md for the layering contract.
 */
export {
  blankFallback,
  blankReward,
  coerceLoadedBundle,
  coerceReward,
  coerceRewardList,
  isRewardType,
  REWARD_TYPE_INFO,
  type AvatarFrameReward,
  type AvatarFrameRewardId,
  type CrossBrandReward,
  type FreeSpinBase,
  type FreeSpinFallback,
  type FreeSpinReward,
  type GameProduct,
  type GcCoinReward,
  type MetaGameProgressReward,
  type NoWinReward,
  type OfferTemplate,
  type PurchaseOfferReward,
  type RandomRewardReward,
  type RandomRewardTemplate,
  type Reward,
  type RewardBase,
  type RewardBundle,
  type RewardType,
  type RewardTypeInfo,
  type SaveRewardBundlePayload,
  type ScCoinReward,
  type ThirdPartyReward,
  type XpVariantReward,
} from './types'

export { ALL_REWARD_TYPES, DEFAULT_REWARD_LIMITS, type RewardCatalogs, type RewardPickerConfig } from './config'

export {
  canonicalizeForSave,
  countOfType,
  rewardOfType,
  removeAt,
  removeType,
  rerank,
  rerankList,
  setExclusive,
  updateAt,
  upsertByType,
} from './helpers'

export { indexRewardsByRewardCode, mergeRewardCodeHydration } from './rewardCodeHydration'

export {
  hasBundleErrors,
  hasRewardListErrors,
  validateBundle,
  validateReward,
  validateRewardList,
  type BundleErrors,
  type RewardErrors,
  type RewardListErrors,
  type RewardListValidationConfig,
} from './validation'

export { RewardPicker, type RewardPickerProps } from './RewardPicker'
