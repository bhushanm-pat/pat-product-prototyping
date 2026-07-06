/**
 * Random Reward Simulator
 *
 * Complete feature module for simulating random reward mechanics.
 * Includes registry store, selectors, validation, and theme configuration.
 *
 * @example
 * ```tsx
 * import {
 *   useRandomRewardActions,
 *   useRandomRewardViewModel,
 *   DEFAULT_RANDOM_REWARD_CONFIG,
 * } from '@/app/randomreward-simulator'
 *
 * // Create a new reward
 * const { create, claim } = useRandomRewardActions()
 * create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
 *
 * // Get view model for display
 * const viewModel = useRandomRewardViewModel('reward-1')
 * ```
 */

// =============================================================================
// TYPES
// =============================================================================

export type {
  // Configuration types
  RandomRewardTheme,
  RandomRewardStatus,
  PrizeType,
  PrizeConfig,
  RandomRewardConfig,
  // Runtime types
  GeneratedPrize,
  ActiveRandomReward,
  // API types
  ClaimResult,
  ValidationResult,
  RngFunction,
  // View model types
  PrizeViewModel,
  RandomRewardViewModel,
  RandomRewardThemeConfig,
} from './types'

// =============================================================================
// STORES
// =============================================================================

export { useRandomRewardRegistry } from './stores/useRandomRewardRegistry'

export {
  // Entry selectors
  useRandomRewardEntries,
  useRandomRewardIds,
  useRandomReward,
  useRandomRewardsByTheme,
  useAvailableRandomRewards,
  useHasActiveRandomRewards,
  // Icon info selectors
  useRandomRewardIconInfo,
  type RandomRewardIconInfo,
  // Selection selectors
  useSelectedRandomRewardId,
  useIsRandomRewardDialogOpen,
  useIsClaimingInProgress,
  // Action selectors
  useRandomRewardActions,
  useRandomRewardDebugActions,
  useRandomRewardSimulationActions,
  // View model selectors
  useRandomRewardViewModel,
  useSelectedRandomRewardViewModel,
  useSelectedRandomRewardData,
} from './stores/useRandomRewardSelectors'

// =============================================================================
// UTILITIES
// =============================================================================

export { validateConfig, isValidConfig } from './utils/validateConfig'

// =============================================================================
// CONSTANTS
// =============================================================================

export {
  // Duration constants
  DURATION_OPTIONS,
  DEFAULT_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  MAX_DURATION_MINUTES,
  // Prize constants
  MIN_PRIZES,
  MAX_PRIZES,
  DEFAULT_PRIZES,
  DEFAULT_LOYALTY_PRIZES,
  DEFAULT_BIRTHDAY_PRIZES,
  DEFAULT_FIGMA_WHEEL_PRIZES,
  // Theme configs
  DEFAULT_THEME_CONFIG,
  LOYALTY_WHEEL_THEME_CONFIG,
  PLAYFAME_BIRTHDAY_THEME_CONFIG,
  THEME_CONFIGS,
  // Default configs
  DEFAULT_RANDOM_REWARD_CONFIG,
  DEFAULT_LOYALTY_WHEEL_CONFIG,
  DEFAULT_BIRTHDAY_CONFIG,
  DEFAULT_FIGMA_WHEEL_CONFIG,
  // Helper functions
  getDefaultConfigForTheme,
  getThemeConfig,
  getAvailableThemes,
  getIconUrls,
  getPrizeIconUrl,
  PRIZE_ICON_URLS,
} from './constants'
