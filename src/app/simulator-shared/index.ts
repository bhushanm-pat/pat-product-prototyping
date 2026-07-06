/**
 * Simulator Shared Module
 *
 * Common types and utilities shared between chainoffer-simulator, questline-simulator,
 * and randomreward-simulator.
 */

// Types
export type { RewardConfig, GeneratedReward, ValidationResult, RngFunction, RewardRange, RewardRanges } from './types'
export { AVATAR_FRAME_REWARD_IDS, COLLECTIBLE_PACK_TYPES } from './types'

// Validation predicates
export {
  countEnabledRewards,
  hasEnabledReward,
  isPositiveFiniteInteger,
  isPositiveFiniteNumber,
  isPositivePercent,
  isOptionalPercentWeight,
} from './validation'
export { appendRandomItemRewards } from './rewardGeneration'

// Store factories
export {
  createRegistryStore,
  createSelectorHooks,
  useSelectorClock,
  type BaseActiveItem,
  type BaseRegistryState,
  type BaseRegistryActions,
  type UpdateItemFn,
  type ExtendedActionHelpers,
  type CreateRegistryStoreOptions,
  type CreateSelectorHooksOptions,
  type SelectorHooks,
} from './stores'
