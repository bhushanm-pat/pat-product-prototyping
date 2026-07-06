/**
 * Questline Simulator Constants
 *
 * Default values, limits, and template strings for the simulator.
 */

import type { ProgressEvent } from './types'

// =============================================================================
// DURATION OPTIONS
// =============================================================================

/**
 * Available duration options in minutes
 * - 0.5 = 30 seconds (quick state transition testing)
 * - 5 = 5 minutes (short testing sessions)
 * - 1440 = 24 hours (UI formatting test)
 * - 4320 = 3 days (UI formatting test)
 */
export const DURATION_OPTIONS = [0.5, 5, 1440, 4320] as const

/** Default duration in minutes (5 min for reasonable testing) */
export const DEFAULT_DURATION_MINUTES = 5

// =============================================================================
// QUEST LIMITS
// =============================================================================

/** Minimum number of quests (simple quest) */
export const MIN_QUESTS = 1

/** Maximum number of quests */
export const MAX_QUESTS = 10

/** Maximum quests for Figma style (limited by theme assets) */
export const MAX_QUESTS_FIGMA = 4

/** Maximum rewards per quest for Sequential Slim cards. */
export const MAX_SEQUENTIAL_SLIM_REWARDS_PER_QUEST = 3

/** Default number of initially unlocked quests for sequential-style questlines. */
export const DEFAULT_INITIAL_UNLOCKED_COUNT = 1

// =============================================================================
// CLAIM WINDOW OPTIONS
// =============================================================================

/**
 * Available claim window options in minutes (0 = no grace period)
 * - 0 = No grace period
 * - 0.5 = 30 seconds (quick claim phase testing)
 * - 5 = 5 minutes (short testing sessions)
 * - 1440 = 24 hours (UI formatting test)
 * - 4320 = 3 days (UI formatting test)
 */
export const CLAIM_WINDOW_OPTIONS = [0, 0.5, 5, 1440, 4320] as const

/** Default claim window in minutes (30 sec for quick testing) */
export const DEFAULT_CLAIM_WINDOW_MINUTES = 0.5

// =============================================================================
// PROGRESS TARGET RANGES
// =============================================================================

/** Target range for PLAY event (spin count) */
export const PLAY_TARGET_RANGE = { min: 20, max: 75 } as const

/** Target range for WAGER event (SC amount) */
export const WAGER_TARGET_RANGE = { min: 200, max: 2000 } as const

/** Target range for WIN event (SC amount) */
export const WIN_TARGET_RANGE = { min: 50, max: 500 } as const

// =============================================================================
// REWARD AMOUNT RANGES
// =============================================================================

/** GC reward amount range */
export const GC_REWARD_RANGE = { min: 500, max: 5000 } as const

/** SC reward amount range */
export const SC_REWARD_RANGE = { min: 25, max: 250 } as const

/** Free spins reward amount range */
export const FREE_SPINS_REWARD_RANGE = { min: 5, max: 20 } as const

/** Available collectible pack types for random selection */
export { AVATAR_FRAME_REWARD_IDS, COLLECTIBLE_PACK_TYPES } from '@/app/simulator-shared'

// =============================================================================
// QUEST TEXT TEMPLATES
// =============================================================================

/**
 * Title templates by progress event type
 */
export const QUEST_TITLE_TEMPLATES: Record<ProgressEvent, string> = {
  PLAY: 'Spin Master',
  WAGER: 'High Roller',
  WIN: 'Lucky Winner',
}

/**
 * Description templates by progress event type
 * {target} will be replaced with the actual target value
 * These are actionable descriptions that tell the user exactly what to do
 */
export const QUEST_DESCRIPTION_TEMPLATES: Record<ProgressEvent, string> = {
  PLAY: 'Spin {target} times in SC mode',
  WAGER: 'Wager SC {target} in SC mode',
  WIN: 'Win SC {target} in SC mode',
}

/**
 * Progress label unit by progress event type
 */
export const PROGRESS_UNITS: Record<ProgressEvent, string> = {
  PLAY: 'spins',
  WAGER: 'SC',
  WIN: 'SC',
}

// =============================================================================
// DEFAULT CONFIGURATIONS
// =============================================================================

/** Default reward config (all disabled) */
export const DEFAULT_REWARD_CONFIG = {
  gc: false,
  sc: false,
  freeSpins: false,
  collectiblePack: false,
} as const

/** Default target values by progress event type */
export const DEFAULT_TARGETS: Record<ProgressEvent, number> = {
  PLAY: 5,
  WAGER: 100,
  WIN: 100,
}

/** Default quest config */
export const DEFAULT_QUEST_CONFIG = {
  progressEvent: 'PLAY' as ProgressEvent,
  target: 5,
  rewards: { ...DEFAULT_REWARD_CONFIG },
} as const

/** Default bonus config (GC enabled) */
export const DEFAULT_BONUS_CONFIG = {
  gc: true,
  sc: false,
  freeSpins: false,
  collectiblePack: false,
} as const

/** Default questline config */
export const DEFAULT_QUESTLINE_CONFIG = {
  visualStyle: 'normal' as const,
  quests: [{ ...DEFAULT_QUEST_CONFIG }],
  bonusReward: { ...DEFAULT_BONUS_CONFIG },
  durationMinutes: DEFAULT_DURATION_MINUTES,
  claimWindowMinutes: DEFAULT_CLAIM_WINDOW_MINUTES,
} as const
