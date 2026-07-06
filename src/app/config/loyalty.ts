/**
 * Loyalty System Configuration
 *
 * Configuration constants for the loyalty/rewards system.
 * Separated from stores for clean architecture.
 */

/**
 * XP Variant display information.
 * Controls how XP points are labeled in the UI.
 */
export const XP_VARIANT = {
  variantName: 'FamePoints',
  variantAbbreviation: 'FP',
} as const

/**
 * Animation duration for level-up effects (milliseconds).
 * Used by useLevelUpAnimation and related components.
 * Matches production useLevelUpAnimation.ts default: speed = 1 second
 */
export const LEVEL_UP_ANIMATION_DURATION_MS = 1000

/**
 * XP earned per SC wagered ratio.
 * Currently 1:1 but configurable for future adjustments.
 */
export const XP_PER_SC_WAGERED = 1
