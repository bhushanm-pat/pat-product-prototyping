/**
 * Chain Offer Simulator
 *
 * Public exports for the chain offer simulator feature.
 * Uses registry-based multi-offer architecture.
 */

// Types
export type {
  ChainOfferType,
  ChainOfferVisualStyle,
  MapItemType,
  RewardConfig,
  MapItemConfig,
  ChainOfferConfig,
  MapItemStatus,
  GeneratedReward,
  ActiveMapItem,
  ActiveChainOffer,
  ValidationResult,
  ClaimResult,
  ActiveChainOfferStore,
  MapItemViewModel,
  ChainOfferViewModel,
  ActiveChainOfferInfo,
  RngFunction,
} from './types'

// Constants
export {
  DURATION_OPTIONS,
  DEFAULT_DURATION_MINUTES,
  MIN_ITEMS,
  MAX_ITEMS,
  MIN_ITEMS_MULTIOPTIONAL,
  GC_REWARD_RANGE,
  SC_REWARD_RANGE,
  FREE_SPINS_REWARD_RANGE,
  PRICE_OPTIONS,
  DEFAULT_PRICE,
  DEFAULT_REWARD_CONFIG,
  DEFAULT_FREE_ITEM_CONFIG,
  DEFAULT_PURCHASE_ITEM_CONFIG,
  DEFAULT_CHAIN_OFFER_CONFIG,
  DEFAULT_MULTIOPTIONAL_CONFIG,
  BACKGROUND_IMAGES,
  HEADER_IMAGE,
  DEFAULT_TITLE,
} from './constants'

// Utilities
export { validateConfig, isMultioptionalOffer } from './utils/validateConfig'
export {
  initializeItemStatuses,
  shouldUnlockNextItem,
  areAllItemsClaimed,
  findFirstUnlockedIndex,
} from './utils/stateTransitions'
export { generateRewards } from './utils/generators'

// Registry Store (new multi-offer architecture)
export { useChainOfferRegistry } from './stores/useChainOfferRegistry'

// ID-Aware Selectors (new)
export {
  useChainOffer,
  useChainOfferViewModel,
  useChainOfferIconInfo,
  useAllChainOffers,
  useChainOfferIds,
  useChainOfferEntries,
  useChainOfferExists,
  useChainOfferCount,
  useChainOfferInitFlags,
  useChainOfferConfig,
  useChainOfferActions,
} from './stores/useChainOfferSelectors'

export type { ChainOfferIconInfo } from './stores/useChainOfferSelectors'
