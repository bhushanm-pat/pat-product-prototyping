/**
 * Questline Simulator Types
 *
 * All TypeScript interfaces for the questline simulator feature.
 * Includes configuration types, runtime state, and view model contracts.
 */

// Re-export shared types
export type { RewardConfig, GeneratedReward, ValidationResult, RngFunction } from '../simulator-shared'

// =============================================================================
// CONFIGURATION TYPES (User Input)
// =============================================================================

import type { RewardConfig, GeneratedReward, ValidationResult } from '../simulator-shared'

/**
 * Visual rendering style for questline dialogs
 * - normal: React component-based rendering
 * - figma: Pre-rendered image-based rendering from Figma exports
 * - sequential_slim: Sequential logic with compact production-style rendering
 */
export type VisualStyle = 'normal' | 'figma' | 'sequential_slim'

/**
 * Progress event types - what user action progresses the quest
 * - PLAY: Count of spins (increments by 1 per spin)
 * - WAGER: Total SC wagered (increments by bet amount)
 * - WIN: Total SC won (increments by win amount, only when > 0)
 */
export type ProgressEvent = 'PLAY' | 'WAGER' | 'WIN'

/**
 * Single quest configuration from the editor
 */
export interface QuestConfig {
  progressEvent: ProgressEvent
  /** Target value for this quest (spins, SC to wager, or SC to win) */
  target: number
  /** Rewards for this quest - ignored for simple quests (1 quest only) */
  rewards: RewardConfig
  /** Custom quest title. Falls back to the generated template title when omitted. */
  title?: string
}

/**
 * Complete questline configuration from the editor
 */
export interface QuestlineConfig {
  visualStyle: VisualStyle
  /** Array of quest configs. Length 1 = simple quest, 2+ = questline */
  quests: QuestConfig[]
  /** Bonus/ultimate reward - always present */
  bonusReward: RewardConfig
  /** Duration in minutes: 5, 15, 30, or 60 */
  durationMinutes: number
  /** Grace period for claiming after completion. 0 = no grace. */
  claimWindowMinutes: number
  /** Display name shown in dialogs and notifications */
  displayName?: string
  /** Description shown in dialogs and notifications */
  displayDescription?: string
  /** Tagline shown on colored background in notifications (e.g., "QUEST") */
  displayTagline?: string
  /** Number of quests initially unlocked for sequential-style questlines. */
  initialUnlockedCount?: number
  /** Main header image shown in questline dialogs. */
  headerImageUrl?: string
  /** Header image shown after all rewards are completed. */
  completedHeaderUrl?: string
  /** Header image shown for failed/lost states. */
  listHeaderImageUrlUserLost?: string
  /** Mock equivalent of production header link-back target template code. */
  linkBackToSelectedQuestlineTemplateCode?: string
  /** Terms URL shown in dialog footer. */
  termsUrl?: string
}

// =============================================================================
// RUNTIME STATE TYPES
// =============================================================================

/**
 * Quest status in the state machine
 * locked → in_progress → unclaimed → completed
 */
export type QuestStatus = 'locked' | 'in_progress' | 'unclaimed' | 'completed'

/**
 * Questline lifecycle phase
 * - active: Can earn progress and claim rewards
 * - claim: Can only claim earned rewards (no new progress)
 * - expired: All actions blocked, unclaimed rewards forfeited
 */
export type QuestlinePhase = 'active' | 'claim' | 'expired'

/**
 * Display status for UI (extends QuestStatus with 'missed')
 * - missed: Was in_progress when time ran out (shows frozen progress)
 */
export type QuestDisplayStatus = QuestStatus | 'missed'

/**
 * Runtime state for a single quest
 */
export interface ActiveQuest {
  progressCurrent: number
  progressTarget: number
  progressEvent: ProgressEvent
  status: QuestStatus
  title: string
  description: string
  /** Generated rewards - empty array for simple quests */
  rewards: GeneratedReward[]
}

/**
 * Complete runtime state for an active questline
 */
export interface ActiveQuestline {
  config: QuestlineConfig
  startedAt: number
  expiresAt: number
  /** When all quests completed (0 if not yet). Triggers early claim phase. */
  allQuestsCompletedAt: number
  quests: ActiveQuest[]
  bonusReward: {
    claimed: boolean
    rewards: GeneratedReward[]
  }
}

// =============================================================================
// STORE API TYPES
// =============================================================================

/**
 * Spin result from the slot machine
 */
export interface SpinResult {
  /** Total bet amount in SC */
  bet: number
  /** Win amount in SC, 0 if no win */
  win: number
}

/**
 * Result of a claim action
 */
export interface ClaimResult {
  success: boolean
  reason?: 'already_claimed' | 'expired' | 'not_ready' | 'quest_locked' | 'claim_phase'
}

/**
 * Result of recording a spin
 */
export interface RecordSpinResult {
  /** Whether the spin was applied to progress */
  applied: boolean
  /** Reason if not applied */
  reason?: 'no_questline' | 'expired' | 'claim_phase' | 'no_active_quest' | 'invalid_spin'
}

/**
 * Active questline store interface
 */
export interface ActiveQuestlineStore {
  /** Current active questline, or null if none */
  questline: ActiveQuestline | null

  /** Start a new questline with the given configuration */
  start: (config: QuestlineConfig) => ValidationResult

  /** Reset/clear the active questline */
  reset: () => void

  /** Record a spin result from the slot machine */
  recordSpin: (spinResult: SpinResult) => void

  /** Claim reward for a completed quest */
  claimQuestReward: (questIndex: number) => ClaimResult

  /** Claim the bonus/ultimate reward */
  claimBonusReward: () => ClaimResult
}

// =============================================================================
// VIEW MODEL TYPES (Selector Contract)
// =============================================================================

/**
 * View model for a single quest - what UI components can rely on
 */
export interface QuestViewModel {
  index: number
  title: string
  description: string
  /** The type of progress event: PLAY, WAGER, WIN */
  progressEvent: ProgressEvent
  /** Current progress value */
  progress: number
  /** Target progress value */
  target: number
  /** Progress as percentage 0-100 */
  progressPercent: number
  /** Human-readable progress label, e.g., "23/50 spins" */
  progressLabel: string
  /** Internal status */
  status: QuestStatus
  /** UI display status (includes 'missed' for quests that were in_progress when time ran out) */
  displayStatus: QuestDisplayStatus
  /** True if status === 'unclaimed' AND phase !== 'expired' */
  claimable: boolean
  rewards: GeneratedReward[]
}

/**
 * Overall status enum matching production API
 * Used for timer visibility and UI state decisions
 */
export type OverallStatus = 'in_progress' | 'unclaimed' | 'claimed' | 'completed' | 'expired'

/**
 * Complete view model for questline UI - what all UI components can rely on
 */
export interface QuestlineViewModel {
  /** True if questline !== null */
  isActive: boolean
  /** True if phase === 'expired' */
  isExpired: boolean
  /** Current lifecycle phase */
  phase: QuestlinePhase
  /** True only in 'active' phase - can earn progress */
  canEarnProgress: boolean
  /** True in 'active' or 'claim' phase - can claim rewards */
  canClaim: boolean
  /** Overall progress 0-100 percentage */
  overallProgress: number
  /** Unix timestamp for timer display (changes based on phase) */
  expiresAt: number
  /** Timer label: "Time left" or "Claim by" */
  timerLabel: string
  /** Timer target timestamp (expiresAt or claimExpiresAt based on phase) */
  timerTarget: number
  /** Visual style for dialog selection */
  visualStyle: VisualStyle

  /** Quest list for display */
  quests: QuestViewModel[]
  /** Index of first in_progress quest, or null if none */
  activeQuestIndex: number | null

  /** True if all quests completed AND not claimed AND phase !== 'expired' */
  bonusClaimable: boolean
  /** True if bonus has been claimed */
  bonusClaimed: boolean
  /** Bonus reward details */
  bonusRewards: GeneratedReward[]

  /**
   * Overall status matching production API:
   * - 'in_progress': Actively playing/accumulating quest progress
   * - 'unclaimed': 100% progress achieved but rewards not claimed
   * - 'claimed': Bonus claimed but quest rewards still pending
   * - 'completed': All rewards claimed
   * - 'expired': Time ran out
   */
  overallStatus?: OverallStatus

  /**
   * Whether the timer should be displayed in dialogs.
   * True when overallStatus is in_progress, unclaimed, or claimed.
   * False when overallStatus is completed or expired.
   */
  shouldShowTimer?: boolean
  /** Display name copied from the active config. */
  displayName?: string
  /** Display description copied from the active config. */
  displayDescription?: string
  /** Main header image for normal states. */
  headerImageUrl?: string
  /** Header image for completed state. */
  completedHeaderUrl?: string
  /** Header image for failed/lost state. */
  listHeaderImageUrlUserLost?: string
  /** Linked questline template/id opened by the Sequential Slim header. */
  linkBackToSelectedQuestlineTemplateCode?: string
  /** Terms URL copied from the active config. */
  termsUrl?: string
}

// =============================================================================
// UTILITY TYPES
// =============================================================================

/**
 * Asset key for Figma image mapping
 */
export type AssetKey = 'locked' | 'active' | 'unclaimed' | 'completed'

// Note: RngFunction is re-exported from simulator-shared at the top of this file
