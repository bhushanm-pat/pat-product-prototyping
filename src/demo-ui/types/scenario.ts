/**
 * Scenario Types
 *
 * Type definitions for the state snapshot and scenario management system.
 * Used to save/restore entire app state as named scenarios.
 */

import type { AnimationType, AnimationParameters } from '@/app/types/animationParameters'
import type { BrandId } from '@/app/brands'
import type { FreeRewardFeatureKey } from '@/app/config/freeRewardView'
import type { ActiveChainOffer } from '@/app/chainoffer-simulator'
import type { Prize } from '@/app/types/random-reward'
import type { ActiveRandomReward } from '@/app/randomreward-simulator'
import type { ActiveQuestline } from '@/app/questline-simulator'
import type { CardPackPhase, PackItem } from '@/app/stores/cards/useCardPackStore'
import type { DialogState } from '@/app/stores/core/useUIStore'
import type { DrawHistoryEntry, PendingDraw, TicketBalance, UnclaimedReward, WinnerPosition } from '@/app/types/lottery'
import type { Tournament } from '@/app/types/tournament'
import type { FeatureView } from '@/backoffice/stores/boNavigationStore'
import type {
  AccountMainTab,
  GeneralInfoSubTab,
  IntegrationsSubTab,
} from '@/backoffice/stores/boAccountNavigationStore'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import type { ActiveMode, BOCategory, LayoutStore } from '@/stores/layoutStore'
import type {
  QuestState,
  HeaderState,
  RewardsState,
  ButtonState,
} from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

/** Schema version for migration support */
export const SCENARIO_SCHEMA_VERSION = 15

/**
 * Wallet state snapshot
 */
export interface WalletSnapshot {
  gc: number
  sc: number
}

/** Dialog visibility snapshot. */
export type DialogsSnapshot = DialogState

/**
 * UI state snapshot
 */
export interface UISnapshot {
  dialogs: DialogsSnapshot
  sidebar: { isOpen: boolean }
  animation: {
    selectedType: AnimationType
    replayTrigger: number
  }
}

/**
 * Questline state snapshot
 */
export interface QuestlineSnapshot {
  questStates: Record<string, QuestState>
  headerState: HeaderState
  rewardsState: RewardsState
  buttonState: ButtonState
  isAnimating: boolean
}

/**
 * Reward View preview state snapshot.
 */
export interface FreeRewardPreviewSnapshot {
  isOpen: boolean
  enabledTypes: FreeRewardFeatureKey[]
  prizes: Prize[]
}

/**
 * Tournament simulator state snapshot.
 */
export interface TournamentSnapshot {
  activeTournamentCode: string | null
  tournaments: Tournament[]
}

/**
 * Chain Offer simulator registry snapshot.
 */
export interface ChainOffersSnapshot {
  hasInitialized: boolean
  userClearedAll: boolean
  offers: Array<[string, ActiveChainOffer]>
}

/**
 * Random Reward simulator registry snapshot.
 */
export interface RandomRewardsSnapshot {
  hasInitialized: boolean
  selectedRewardId: string | null
  userClearedAll: boolean
  rewards: Array<[string, ActiveRandomReward]>
}

/**
 * Lottery simulator state snapshot.
 */
export interface LotterySnapshot {
  tickets: TicketBalance
  pendingDraw: PendingDraw | null
  unclaimedReward: UnclaimedReward | null
  drawHistory: DrawHistoryEntry[]
  forceWinPosition: WinnerPosition | null
  forceLose: boolean
}

/**
 * Questline simulator registry snapshot.
 */
export interface QuestlinesSnapshot {
  hasInitialized: boolean
  userClearedAll: boolean
  questlines: Array<[string, ActiveQuestline]>
}

/**
 * Collectibles simulator state snapshot.
 */
export interface CollectiblesSnapshot {
  cardPacks: {
    queue: PackItem[]
    activePack: PackItem | null
    phase: Extract<CardPackPhase, 'closed' | 'ready'>
  }
}

/**
 * Loyalty simulator state snapshot.
 */
export interface LoyaltySnapshot {
  xp: number
  isLevelingUp: boolean
  previousLevelRank: number
}

/**
 * Demo harness state snapshot.
 */
export interface HarnessSnapshot {
  brand: BrandId
  routePathname?: string
  layout: {
    activeMode: ActiveMode
    boCategory: BOCategory
    leftPanelTab: LayoutStore['leftPanelTab']
    rightPanelTab: LayoutStore['rightPanelTab']
    showLeftPanel: boolean
    showRightPanel: boolean
    theme: LayoutStore['theme']
    accent: LayoutStore['accent']
  }
  viewport?: {
    mode: LayoutStore['viewportMode']
    selectedDeviceId: LayoutStore['selectedDeviceId']
    selectedFixedWidth: LayoutStore['selectedFixedWidth']
  }
  backoffice: {
    activeView: FeatureView
    accountTab?: AccountMainTab
    generalInfoSubTab?: GeneralInfoSubTab
    integrationsSubTab?: IntegrationsSubTab
    paymentView?: PaymentFeatureView
  }
}

/**
 * Complete store snapshot.
 *
 * Legacy snapshots may omit harness state; loading them keeps current demo layout.
 */
export interface StoreSnapshot {
  schemaVersion: number
  wallet: WalletSnapshot
  ui: UISnapshot
  questline: QuestlineSnapshot
  freeRewardPreview?: FreeRewardPreviewSnapshot
  tournaments?: TournamentSnapshot
  chainOffers?: ChainOffersSnapshot
  randomRewards?: RandomRewardsSnapshot
  lottery?: LotterySnapshot
  questlines?: QuestlinesSnapshot
  collectibles?: CollectiblesSnapshot
  loyalty?: LoyaltySnapshot
  animationParameters: Record<AnimationType, AnimationParameters>
  harness?: HarnessSnapshot
}

/**
 * A saved scenario with metadata
 */
export interface Scenario {
  /** Unique identifier */
  id: string
  /** Display name */
  name: string
  /** Optional description */
  description?: string
  /** Unix timestamp of creation */
  createdAt: number
  /** Unix timestamp of last update */
  updatedAt: number
  /** The captured state snapshot */
  snapshot: StoreSnapshot
}

/**
 * Scenario store state
 */
export interface ScenarioState {
  /** All saved scenarios */
  scenarios: Scenario[]
  /** ID of the currently active/loaded scenario (null if modified) */
  activeScenarioId: string | null
}

/**
 * Import result from file import
 */
export interface ImportResult {
  /** Number of scenarios successfully imported */
  imported: number
  /** Any errors encountered during import */
  errors: string[]
}

/**
 * Scenario store actions
 */
export interface ScenarioActions {
  /** Capture current app state and save as new scenario */
  saveScenario: (name: string, description?: string) => string
  /** Load a scenario by ID, restoring all store states */
  loadScenario: (id: string) => boolean
  /** Delete a scenario */
  deleteScenario: (id: string) => boolean
  /** Rename a scenario */
  renameScenario: (id: string, newName: string) => boolean
  /** Duplicate an existing scenario */
  duplicateScenario: (id: string, newName?: string) => string | null
  /** Clear all scenarios */
  clearAll: () => void
  /** Export all scenarios to a JSON file download */
  exportToFile: () => void
  /** Import scenarios from a JSON file */
  importFromFile: (file: File) => Promise<ImportResult>
}
