/**
 * Backoffice Mock Data Types
 * Barrel re-export of domain-specific type files plus shared types.
 */

// Domain type re-exports
export * from './random-rewards/randomRewardTypes'
export * from './offers/offerChainTypes'
export * from './questlines/questlineTypes'
export * from './loyalty/loyaltyTypes'
export * from './games/jackpotTypes'

// ============================================================================
// Shared Types (used across multiple domains)
// ============================================================================

/**
 * Mini Game Type option for dropdowns
 */
export interface MiniGameType {
  id: number
  code: string
  name: string
  featureKey: string
}

/**
 * Mini Game Theme option for dropdowns
 */
export interface MiniGameTheme {
  id: number
  code: string
  name: string
  miniGameTypeId: number
}

/**
 * Detailed Mini Game Theme with all Figma Wheel configuration
 * From: GetRandomRewardBrandMiniGameThemeDetailsV2.sql
 */
export interface MiniGameThemeDetail {
  id: number
  code: string
  name: string
  featureKey: string
  miniGameTypeId: number
  miniGameTypeFeatureKey: string
  version: number
  createdAt: string
  modifiedAt: string
  // Figma Wheel specific fields (null for non-figma themes)
  figmaWheelThemeId: number | null
  figmaWheelThemeJson: string | null
  figmaWheelBackgroundImage: string | null
  figmaWheelHeaderActiveImage: string | null
  figmaWheelHeaderSuccessImage: string | null
  figmaWheelHeaderFailImage: string | null
  figmaWheelWheelBgImage: string | null
  figmaWheelWheelTop1Image: string | null
  figmaWheelWheelTop2Image: string | null
  figmaWheelButtonSpinDefaultImage: string | null
  figmaWheelButtonSpinSpinningImage: string | null
  figmaWheelPointerImage: string | null
  figmaWheelPurchaseIconImage: string | null
  figmaWheelGcIconImage: string | null
  figmaWheelScIconImage: string | null
  // Generic theme JSON (for non-figma themes)
  detailsJson: string | null
}

/**
 * Placement Type option for multi-select
 */
export interface PlacementType {
  id: number
  code: string
  name: string
}

// ============================================================================
// Reward Templates (from RewardTemplatesContainer.rsx)
// ============================================================================

/**
 * Reward Template
 * Columns from RewardTemplatesTable in RewardTemplatesContainer.rsx (lines 172-274):
 * - id, code, name, active, created_at, modified_at, reward_types, rewards_count
 */
export interface RewardTemplate {
  id: number
  code: string // UUID
  name: string
  active: boolean
  rewardTypes: string[] // e.g., ['gc_coin', 'sc_coin', 'free_spin']
  rewardsCount: number
  createdAt: string
  modifiedAt: string
}
