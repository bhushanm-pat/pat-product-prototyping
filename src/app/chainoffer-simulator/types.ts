/**
 * Chain Offer Simulator Types
 *
 * All TypeScript interfaces for the chain offer simulator feature.
 * Includes configuration types, runtime state, and view model contracts.
 */

// Re-export shared types
export type { RewardConfig, GeneratedReward, ValidationResult, RngFunction } from '../simulator-shared'

// =============================================================================
// CONFIGURATION TYPES (User Input)
// =============================================================================

import type { RewardConfig } from '../simulator-shared'

/**
 * Chain offer type
 * - CHAIN_OFFER: Sequential unlocking, mixed FREE/PURCHASE items
 * - MULTIOPTIONAL: All items unlocked, PURCHASE only, one purchase completes
 */
export type ChainOfferType = 'CHAIN_OFFER' | 'MULTIOPTIONAL'

/**
 * Visual style for chain offer display
 * - normal: Standard chain offer dialog
 * - figma: Figma-themed chain offer dialog (classic theme)
 * - figma-dynamic: Figma-themed chain offer dialog (dynamic theme with reward slots)
 */
export type ChainOfferVisualStyle = 'normal' | 'figma' | 'figma-dynamic'

/**
 * Map item type
 * - FREE: User clicks "Claim" to receive rewards
 * - PURCHASE: User clicks "Buy $X.XX" to purchase
 */
export type MapItemType = 'FREE' | 'PURCHASE'

/**
 * Single map item configuration from the editor
 */
export interface MapItemConfig {
  type: MapItemType
  /** Required when type === 'PURCHASE' */
  price?: number
  rewards: RewardConfig
}

/**
 * Complete chain offer configuration from the editor
 */
export interface ChainOfferConfig {
  offerType: ChainOfferType
  /** Duration in minutes */
  durationMinutes: number
  items: MapItemConfig[]
  /** Display name shown in dialogs and notifications */
  displayName?: string
  /** Description shown in dialogs and notifications */
  displayDescription?: string
  /** Tagline shown on colored background in notifications (e.g., "CHAIN OFFERS") */
  displayTagline?: string
  /** Visual style for dialog display (normal or figma-themed) */
  visualStyle?: ChainOfferVisualStyle
}

// =============================================================================
// RUNTIME STATE TYPES
// =============================================================================

/**
 * Map item status in the state machine
 * - LOCKED: Cannot interact yet (sequential chain offers only)
 * - UNLOCKED: User can click claim/purchase button
 * - CLAIMED: Already claimed/purchased
 */
export type MapItemStatus = 'LOCKED' | 'UNLOCKED' | 'CLAIMED'

import type { GeneratedReward } from '../simulator-shared'

/**
 * Runtime state for a single map item
 */
export interface ActiveMapItem {
  id: string
  name: string
  position: number
  type: MapItemType
  status: MapItemStatus
  price?: number
  rewards: GeneratedReward[]
  backgroundImage: string
}

/**
 * Complete runtime state for an active chain offer
 */
export interface ActiveChainOffer {
  config: ChainOfferConfig
  startedAt: number
  expiresAt: number
  items: ActiveMapItem[]
  completed: boolean
}

// =============================================================================
// STORE API TYPES
// =============================================================================

import type { ValidationResult } from '../simulator-shared'

/**
 * Result of a claim action
 */
export interface ClaimResult {
  success: boolean
  reason?: 'already_claimed' | 'expired' | 'not_unlocked' | 'already_completed' | 'invalid_item'
}

/**
 * Active chain offer store interface
 */
export interface ActiveChainOfferStore {
  /** Current active chain offer, or null if none */
  chainOffer: ActiveChainOffer | null

  /** Start a new chain offer with the given configuration */
  start: (config: ChainOfferConfig) => ValidationResult

  /** Reset/clear the active chain offer */
  reset: () => void

  /** Claim/purchase a map item by ID */
  claimItem: (itemId: string) => ClaimResult
}

// =============================================================================
// VIEW MODEL TYPES (Selector Contract)
// =============================================================================

/**
 * View model for a single map item - what UI components can rely on
 */
export interface MapItemViewModel {
  id: string
  name: string
  position: number
  type: MapItemType
  status: MapItemStatus
  price?: number
  rewards: GeneratedReward[]
  backgroundImage: string
  /** True if UNLOCKED and offer not completed */
  canInteract: boolean
  /** "Claim" for FREE, "Buy $X.XX" for PURCHASE */
  buttonLabel: string
}

/**
 * Complete view model for chain offer UI
 */
export interface ChainOfferViewModel {
  /** True if chainOffer !== null */
  isActive: boolean
  /** True if current time > expiresAt */
  isExpired: boolean
  /** True if offer is completed */
  isCompleted: boolean
  /** Unix timestamp for timer display */
  expiresAt: number
  /** Offer type for UI logic */
  offerType: ChainOfferType
  /** Map items for display */
  items: MapItemViewModel[]
  /** Header image URL */
  headerImage: string
  /** Title for dialog */
  title: string
}

/**
 * Info about the active chain offer for UI components
 */
export interface ActiveChainOfferInfo {
  /** Whether there's an active chain offer */
  isActive: boolean
  /** Timer countdown target */
  timerTarget: number
  /** Whether the offer is expired */
  isExpired: boolean
  /** Whether the offer is completed */
  isCompleted: boolean
}

// Note: RngFunction is re-exported from simulator-shared at the top of this file
