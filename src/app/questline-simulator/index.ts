/**
 * Questline Simulator
 *
 * Public exports for the questline simulator feature.
 * Uses registry-based multi-questline architecture.
 */

// Types
export type {
  VisualStyle,
  ProgressEvent,
  RewardConfig,
  QuestConfig,
  QuestlineConfig,
  QuestStatus,
  QuestlinePhase,
  QuestDisplayStatus,
  GeneratedReward,
  ActiveQuest,
  ActiveQuestline,
  SpinResult,
  ValidationResult,
  ClaimResult,
  RecordSpinResult,
  ActiveQuestlineStore,
  QuestViewModel,
  QuestlineViewModel,
  AssetKey,
  RngFunction,
} from './types'

// Constants
export {
  DURATION_OPTIONS,
  DEFAULT_DURATION_MINUTES,
  MIN_QUESTS,
  MAX_QUESTS,
  MAX_QUESTS_FIGMA,
  CLAIM_WINDOW_OPTIONS,
  DEFAULT_CLAIM_WINDOW_MINUTES,
  PLAY_TARGET_RANGE,
  WAGER_TARGET_RANGE,
  WIN_TARGET_RANGE,
  GC_REWARD_RANGE,
  SC_REWARD_RANGE,
  FREE_SPINS_REWARD_RANGE,
  QUEST_TITLE_TEMPLATES,
  QUEST_DESCRIPTION_TEMPLATES,
  PROGRESS_UNITS,
  DEFAULT_REWARD_CONFIG,
  DEFAULT_QUEST_CONFIG,
  DEFAULT_BONUS_CONFIG,
  DEFAULT_TARGETS,
  DEFAULT_QUESTLINE_CONFIG,
} from './constants'

// Utilities
export { createRng } from './utils/generators/createRng'
export { generatePlayTarget, generateWagerTarget, generateWinTarget } from './utils/generators/generateTargets'
export { generateRewards } from './utils/generators/generateRewards'
export { generateQuestTitle, generateQuestDescription, generateProgressLabel } from './utils/generators/generateText'
export { calculateProgress } from './utils/progressCalculator'
export { initializeQuestStatuses, getNextQuestStatus, shouldUnlockNextQuest } from './utils/stateTransitions'
export { validateConfig } from './utils/validateConfig'
export { calculatePhase, getTimerTarget, getTimerLabel } from './utils/calculatePhase'
export { getDisplayStatus, isQuestClaimable } from './utils/getDisplayStatus'
export { getQuestlineEntryStatus, shouldShowQuestlineIcon } from './utils/getQuestlineEntryStatus'
export type { QuestlineEntryStatus } from './utils/getQuestlineEntryStatus'

// Registry Store (new multi-questline architecture)
export { useQuestlineRegistry } from './stores/useQuestlineRegistry'

// ID-Aware Selectors (new)
export {
  useQuestline,
  useQuestlineViewModel,
  useQuestlineIconInfo,
  useAllQuestlines,
  useQuestlineIds,
  useQuestlineEntries,
  useQuestlineExists,
  useQuestlineCount,
  useQuestlineInitFlags,
  useQuestlineConfig,
  useQuestlineActions,
  statusToAssetKey,
  getDialogType,
} from './stores/useQuestlineSelectors'

export type { QuestlineIconInfo } from './stores/useQuestlineSelectors'
