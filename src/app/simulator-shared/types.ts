import type { SeriesFrameId } from '@/app/data/prototypes/seriesFrames'
import { CARD_PACK_TYPES } from '@/shared/gamification/cardCollections'
import type { PackType } from '@/shared/gamification/cardCollections'

/**
 * Shared Types for Offer and Questline Simulators
 *
 * Common type definitions used by both chainoffer-simulator and questline-simulator.
 * These types represent the core domain concepts shared across different offer types.
 */

// =============================================================================
// REWARD TYPES
// =============================================================================

/**
 * Reward type configuration (checkboxes in UI)
 * Used to specify which reward types should be generated.
 */
export interface RewardConfig {
  gc: boolean
  sc: boolean
  freeSpins: boolean
  collectiblePack: boolean
  avatarFrame?: boolean
  avatar?: boolean
}

/**
 * Generated reward with calculated amount
 * The concrete reward after applying RNG to RewardConfig.
 */
export interface GeneratedReward {
  type: 'GC' | 'SC' | 'FREE_SPINS' | 'COLLECTIBLE_PACK' | 'AVATAR_FRAME' | 'AVATAR'
  amount: number
  /** Pack type for COLLECTIBLE_PACK rewards */
  packType?: PackType
  /** Avatar frame id for AVATAR_FRAME rewards */
  frameId?: SeriesFrameId
  /** Avatar catalog id for AVATAR rewards */
  avatarId?: string
}

// =============================================================================
// VALIDATION TYPES
// =============================================================================

/**
 * Result of config validation
 * Common return type for all simulator validation functions.
 */
export interface ValidationResult {
  success: boolean
  errors: string[]
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * RNG function type for injectable randomness
 * Allows deterministic testing by injecting custom random functions.
 */
export type RngFunction = () => number

// =============================================================================
// COLLECTIBLE PACK TYPES
// =============================================================================

/** Available collectible pack types for random selection (shared across all simulators) */
export const COLLECTIBLE_PACK_TYPES = CARD_PACK_TYPES

/** Available avatar-frame reward ids for generators. */
export const AVATAR_FRAME_REWARD_IDS = ['finisher', 'top10', 'champion'] as const satisfies readonly SeriesFrameId[]

// =============================================================================
// REWARD GENERATION CONSTANTS
// =============================================================================

/**
 * Reward amount range configuration
 * Defines min/max for reward generation.
 */
export interface RewardRange {
  min: number
  max: number
}

/**
 * Reward ranges for all reward types
 */
export interface RewardRanges {
  gc: RewardRange
  sc: RewardRange
  freeSpins: RewardRange
}
