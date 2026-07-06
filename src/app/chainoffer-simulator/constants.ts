/**
 * Chain Offer Simulator Constants
 *
 * Configuration constants for the chain offer simulator.
 */

import type { RewardConfig, MapItemConfig, ChainOfferConfig } from './types'

// =============================================================================
// DURATION OPTIONS
// =============================================================================

/** Available duration options in minutes */
export const DURATION_OPTIONS = [5, 15, 30, 60] as const

/** Default duration in minutes */
export const DEFAULT_DURATION_MINUTES = 15

// =============================================================================
// ITEM LIMITS
// =============================================================================

/** Minimum number of items */
export const MIN_ITEMS = 1

/** Maximum number of items */
export const MAX_ITEMS = 8

/** Minimum items for multioptional offers */
export const MIN_ITEMS_MULTIOPTIONAL = 2

// =============================================================================
// REWARD RANGES
// =============================================================================

/** GC reward amount range [min, max] */
export const GC_REWARD_RANGE: [number, number] = [10000, 100000]

/** SC reward amount range [min, max] */
export const SC_REWARD_RANGE: [number, number] = [0.1, 5]

/** Free spins reward amount range [min, max] */
export const FREE_SPINS_REWARD_RANGE: [number, number] = [5, 50]

/** Available collectible pack and avatar-frame types for random selection */
export { AVATAR_FRAME_REWARD_IDS, COLLECTIBLE_PACK_TYPES } from '@/app/simulator-shared'

// =============================================================================
// PRICE RANGES
// =============================================================================

/** Default price options for purchase items */
export const PRICE_OPTIONS = [1.99, 4.99, 9.99, 19.99, 49.99] as const

/** Default price for new purchase items */
export const DEFAULT_PRICE = 9.99

// =============================================================================
// DEFAULT CONFIGURATIONS
// =============================================================================

/** Default reward configuration (all enabled) */
export const DEFAULT_REWARD_CONFIG: RewardConfig = {
  gc: true,
  sc: true,
  freeSpins: false,
  collectiblePack: false,
}

/** Default FREE item configuration */
export const DEFAULT_FREE_ITEM_CONFIG: MapItemConfig = {
  type: 'FREE',
  rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
}

/** Default PURCHASE item configuration */
export const DEFAULT_PURCHASE_ITEM_CONFIG: MapItemConfig = {
  type: 'PURCHASE',
  price: DEFAULT_PRICE,
  rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
}

/** Default chain offer configuration */
export const DEFAULT_CHAIN_OFFER_CONFIG: ChainOfferConfig = {
  offerType: 'CHAIN_OFFER',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  items: [
    { type: 'PURCHASE', price: 4.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
    { type: 'FREE', rewards: { gc: false, sc: false, freeSpins: true, collectiblePack: false } },
    { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
  ],
}

/** Default multioptional offer configuration */
export const DEFAULT_MULTIOPTIONAL_CONFIG: ChainOfferConfig = {
  offerType: 'MULTIOPTIONAL',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  items: [
    { type: 'PURCHASE', price: 4.99, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    { type: 'PURCHASE', price: 9.99, rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false } },
    { type: 'PURCHASE', price: 19.99, rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: false } },
  ],
}

// =============================================================================
// ASSETS
// =============================================================================

/** Background images for map items (cycle through these) */
export const BACKGROUND_IMAGES = [
  '/assets/images/chain-offers/background-1.webp',
  '/assets/images/chain-offers/background-2.webp',
  '/assets/images/chain-offers/background-3.webp',
] as const

/** Header image for chain offer dialog */
export const HEADER_IMAGE = '/images/chain-offer-header.png'

/** Default title for chain offer */
export const DEFAULT_TITLE = 'Limited Time Offer'
