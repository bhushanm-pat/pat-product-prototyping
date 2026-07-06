/**
 * Random Reward Simulator Types
 *
 * All TypeScript interfaces for the random reward simulator feature.
 * Includes configuration types, runtime state, and view model contracts.
 */

import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'

// Re-export shared types
export type { RewardConfig, GeneratedReward, ValidationResult, RngFunction } from '../simulator-shared'

// =============================================================================
// CONFIGURATION TYPES (User Input)
// =============================================================================

/**
 * Random reward theme
 * - default: Standard wheel of fortune styling
 * - loyalty_wheel: Loyalty program wheel styling
 * - playfame_birthday: Birthday celebration styling
 * - figma_wheel: Figma-exported theme with custom visuals from wheel-theme.zip
 */
export type RandomRewardTheme = 'default' | 'loyalty_wheel' | 'playfame_birthday' | 'figma_wheel'

/**
 * Random reward status
 * - available: Can be claimed
 * - claimed: Already claimed
 * - expired: No longer available
 */
export type RandomRewardStatus = 'available' | 'claimed' | 'expired'

/**
 * Prize type for random rewards
 * - GC: Gold coins
 * - SC: Sweepstake coins
 * - FREE_SPINS: Free spins bonus
 * - XP: Experience points / stars
 * - PURCHASE_OFFER: Discount on next purchase
 * - NO_WIN: No prize (for wheel probability)
 */
export type PrizeType =
  'GC' | 'SC' | 'FREE_SPINS' | 'XP' | 'PURCHASE_OFFER' | 'NO_WIN' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'

/**
 * Prize configuration for editor input
 */
export interface PrizeConfig {
  type: PrizeType
  /** Amount for GC, SC, XP */
  amount?: number
  /** Free spins count for FREE_SPINS */
  freeSpinsCount?: number
  /** Discount percentage for PURCHASE_OFFER */
  discount?: number
  /** Pack type for COLLECTIBLE_PACK (e.g. 'basic', 'gold', 'diamond') */
  packType?: string
  /** Frame id for AVATAR_FRAME rewards */
  frameId?: SeriesFrameId
  /** Avatar catalog id for AVATAR rewards */
  avatarId?: string
  /** Display label override */
  label?: string
  /** Probability weight for this prize (for wheel) */
  weight?: number
}

/**
 * Complete random reward configuration from the editor
 */
export interface RandomRewardConfig {
  /** Theme for visual styling */
  theme: RandomRewardTheme
  /** Display name shown in dialogs */
  name: string
  /** Description shown in dialogs */
  description?: string
  /** Duration in minutes before expiration */
  durationMinutes: number
  /** Possible prizes for wheel segments */
  prizes: PrizeConfig[]
  /** Whether to show spin animation (wheel) vs reveal animation (box) */
  showSpinAnimation?: boolean
  /** Spin animation duration in milliseconds (default: 3000) */
  spinDurationMs?: number
  /** Reveal delay after spin in milliseconds (default: 200) */
  revealDelayMs?: number
  /** Custom icon URLs */
  iconClosedUrl?: string
  iconOpenUrl?: string
}

// =============================================================================
// RUNTIME STATE TYPES
// =============================================================================

/**
 * A generated prize with resolved values
 */
export interface GeneratedPrize {
  type: PrizeType
  amount?: number
  freeSpinsCount?: number
  discount?: number
  packType?: string
  frameId?: SeriesFrameId
  avatarId?: string
  label: string
  iconUrl?: string
}

/**
 * Runtime state for an active random reward
 */
export interface ActiveRandomReward {
  /** Unique identifier */
  id: string
  /** Configuration used to create this reward */
  config: RandomRewardConfig
  /** When the reward was created */
  createdAt: number
  /** When the reward expires */
  expiresAt: number
  /** Current status */
  status: RandomRewardStatus
  /** All possible prizes for this reward */
  prizes: GeneratedPrize[]
  /** The won prize (set after claim) */
  wonPrize?: GeneratedPrize
  /** Index of won prize in prizes array */
  wonPrizeIndex?: number
}

// =============================================================================
// STORE API TYPES
// =============================================================================

/**
 * Result of a claim action
 */
export interface ClaimResult {
  success: boolean
  reason?: 'already_claimed' | 'expired' | 'not_found'
  wonPrize?: GeneratedPrize
}

// =============================================================================
// VIEW MODEL TYPES (Selector Contract)
// =============================================================================

/**
 * View model for a prize display
 */
export interface PrizeViewModel {
  type: PrizeType
  label: string
  iconUrl?: string
  amount?: number
  freeSpinsCount?: number
  discount?: number
  isWon: boolean
}

/**
 * Complete view model for random reward UI
 */
export interface RandomRewardViewModel {
  /** True if reward exists and is not expired */
  isActive: boolean
  /** True if current time > expiresAt */
  isExpired: boolean
  /** True if reward has been claimed */
  isClaimed: boolean
  /** Unix timestamp for timer display */
  expiresAt: number
  /** Theme for styling */
  theme: RandomRewardTheme
  /** Display name */
  name: string
  /** Description */
  description: string
  /** All possible prizes */
  prizes: PrizeViewModel[]
  /** The won prize if claimed */
  wonPrize?: PrizeViewModel
  /** Icon URLs */
  iconClosedUrl: string
  iconOpenUrl: string
  /** Whether to show spin animation */
  showSpinAnimation: boolean
}

/**
 * Theme configuration for UI styling
 */
export interface RandomRewardThemeConfig {
  id: RandomRewardTheme
  name: string
  shortName?: string
  headerImageUrl: string
  backgroundColor: string
  accentColor: string
  secondaryColor: string
  textColor: string
  segmentColors: string[]
  celebrationImageUrl?: string
  animatedTitle?: boolean
}
