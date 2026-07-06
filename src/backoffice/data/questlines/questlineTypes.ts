/**
 * Questline Types
 * TypeScript interfaces based on backend entity models from:
 * - backend/engagement-crm-service/quest/server/server-model/src/main/java/engagement/model/quest/line/QuestlineTemplate.java
 */

export type QuestlineType =
  | 'SIMPLE_QUEST'
  | 'MULTIREWARD_QUEST'
  | 'MULTIPLE_QUESTS'
  | 'SIMPLE_LIST_WITH_BONUS'
  | 'SEQUENTIAL_QUEST'
  | 'SEQUENTIAL_SLIM_QUEST'

export type QuestlineStartTriggerType = 'ASSIGNED' | 'USER_MAKES_ANY_PROGRESS'

export interface QuestlineTemplate {
  id: number
  code: string // UUID
  name: string
  displayName: string
  displayNameShort: string
  displayDescription: string | null
  displayTagline: string | null
  type: QuestlineType
  active: boolean
  test: boolean
  timeLimited: boolean
  startAt: string | null
  endAt: string | null
  minutesToStartExpire: number | null
  minutesToFinishExpire: number | null
  minutesToClaim: number | null
  startTimerTrigger: QuestlineStartTriggerType
  optInRequired: boolean
  questCount: number
  milestoneCount: number
  createdAt: string
  modifiedAt: string
}

export type QuestlineInstanceStatus = 'SCHEDULED' | 'ASSIGNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CLAIMED' | 'EXPIRED'

export interface QuestlineInstance {
  id: number
  code: string // UUID
  templateCode: string
  templateName: string
  accountId: string
  status: QuestlineInstanceStatus
  questsCompleted: number
  questsTotal: number
  progressPercent: number
  availableFrom: string
  expiresAt: string
  createdAt: string
}

/**
 * Reward details for quest rewards
 * Reuses same structure as ChainOfferRewardDetail
 */
export type QuestRewardType =
  | 'gc_coin'
  | 'sc_coin'
  | 'free_spin'
  | 'xp_variant'
  | 'purchase_offer'
  | 'no_win'
  | 'random_reward'
  | 'cards'
  | 'external'

export interface QuestRewardDetail {
  type: QuestRewardType
  // GC/SC fields
  gcAmount?: number
  scAmount?: number
  // Free spin fields
  gameCode?: string
  bonusCodePrefix?: string
  supplierCode?: string
  count?: number
  betValue?: number
  betLevel?: number
  fallbacks?: QuestRewardDetail[] // for free spins fallbacks
  // XP fields
  variantCode?: string
  xpAmount?: number
  // Purchase offer fields
  offerCode?: string
  /** Integer percentage 0-100 (e.g. `25` = 25% off). */
  discountPercentage?: number
  // Random reward fields
  randomRewardCode?: string
  // Cards / external — payload TBD, chips currently render label only
}

/**
 * Progress event types for quests
 * From QLQuestsFormEventDropdown options in QLQuestsFormQuestContainer.rsx
 */
export type QuestProgressEvent =
  | 'PLAY'
  | 'WAGER'
  | 'WIN'
  | 'EARN_LOYALTY_XP'
  | 'PURCHASE'
  | 'PURCHASE_OFFER'
  | 'PASS_KYC'
  | 'DAILY_ACTIVITY_STREAK'
  | 'CONTEST'

/**
 * Smart Action Target types — polymorphic by `type` field.
 * Based on ActionTargetTest.java in engagement-crm-service.
 * Feature-flagged as QuestLinesSmartActionTargetsEnabled.
 * Parsed by QLTemplateEditToggle.js in Retool with priority ordering.
 */
export type ActionTargetType = 'URL' | 'QUESTLINE' | 'CHAIN_OFFER' | 'PURCHASE_OFFER' | 'GAME'

interface ActionTargetBase {
  id: string
  type: ActionTargetType
  priority: number
}

export interface UrlActionTarget extends ActionTargetBase {
  type: 'URL'
  url: string
}

export interface QuestlineActionTarget extends ActionTargetBase {
  type: 'QUESTLINE'
  questlineTemplateCode: string
}

export interface ChainOfferActionTarget extends ActionTargetBase {
  type: 'CHAIN_OFFER'
  chainOfferTemplateCode: string
}

export interface PurchaseOfferActionTarget extends ActionTargetBase {
  type: 'PURCHASE_OFFER'
  purchaseOfferTemplateCode: string
}

export interface GameActionTarget extends ActionTargetBase {
  type: 'GAME'
  gameCodes: string[]
  supplierCodes: string[]
  gameTypes: string[]
}

export type ActionTarget =
  UrlActionTarget | QuestlineActionTarget | ChainOfferActionTarget | PurchaseOfferActionTarget | GameActionTarget

/**
 * Individual quest within a questline template
 * Structure based on QLQuestsFormQuestContainer.rsx
 */
export interface QuestlineQuest {
  id: string
  ranking: number // position in list (0-indexed)
  name: string
  displayName: string
  displayDescription: string | null
  // Progress event configuration
  progressEvent: QuestProgressEvent
  unitsToCompletion: number // how much for 100% progress
  // Currency/game filters (for PLAY, WAGER, WIN events)
  currencyFilter?: 'GC' | 'SC' | null
  minWager?: number
  gameCodes?: string[]
  suppliers?: string[]
  gameTypes?: string[]
  // XP variant (for EARN_LOYALTY_XP event)
  xpVariantCode?: string | null
  // Purchase (for PURCHASE event)
  purchaseCurrency?: string
  minAmount?: number
  // Purchase offer (for PURCHASE_OFFER event)
  purchaseOfferTemplateCode?: string | null
  // Contest (for CONTEST event)
  contestName?: string | null
  // Smart Action Targets (feature-flagged as QuestLinesSmartActionTargetsEnabled)
  actionTargets: ActionTarget[]
  // Icons (translatable)
  iconSmall: string | null
  iconLarge: string | null
  iconInbox: string | null
  iconHome: string | null
  iconActiveUrl: string | null
  iconLockedUrl: string | null
  iconCompletedUrl: string | null
  iconUnclaimedUrl: string | null
  rewardIconUrl?: string | null
  // URLs (translatable)
  termUrl: string | null
  actionUrl: string | null
  // Rewards for completing this quest
  rewardDetails: QuestRewardDetail[]
  randomRewardDetails?: QuestRewardDetail[]
}

/**
 * Milestone/reward schedule within a questline
 * Structure based on QLQuestsFormMLContainer.rsx
 * For SIMPLE_QUEST, SIMPLE_LIST_WITH_BONUS, and SEQUENTIAL_SLIM_QUEST: only 1 milestone allowed
 * For SEQUENTIAL_QUEST: up to 8 milestones
 */
export interface QuestlineMilestone {
  id: string
  progressRequiredPercentage: number // 1-100, when this percentage is reached, reward is given
  rewardIconUrl: string | null
  rewardDetails: QuestRewardDetail[]
  randomRewardDetails?: QuestRewardDetail[]
}

/**
 * Detail view configuration for questline
 * From QLTemplateDetailsViewForm in QLFormsContainer.rsx
 */
export interface QuestlineDetailView {
  type:
    | 'SIMPLE_QUEST_POPUP'
    | 'SIMPLE_LIST_WITH_BONUS'
    | 'FIGMA_SIMPLE_LIST'
    | 'LOCKED_SHOW_REWARD'
    | 'DONT_SHOW_REWARD'
    | null
  theme: string | null
  // Translatable image URLs
  listHeaderImageUrl: string | null
  listHeaderImageUrlUserLost: string | null
  completedHeaderUrl: string | null
  figmaBackgroundImage: string | null
  figmaHeaderImageActive: string | null
  figmaHeaderImageSuccess: string | null
  figmaHeaderImageFail: string | null
  figmaRewardsImageActive: string | null
  figmaRewardsImageClaimed: string | null
  figmaRewardsImageFail: string | null
  figmaRewardsImageUnclaimed: string | null
  figmaJsonConfig?: string | null
  linkBackToSelectedQuestlineTemplateCode?: string | null
}

/**
 * Progress display mode
 */
export type QuestlineProgressDisplayMode = 'PERCENTAGE' | 'ABSOLUTE'

/**
 * Extended Questline Template with full quest and milestone details
 * Structure based on QLFormsContainer.rsx tabs
 */
export interface QuestlineTemplateDetail extends QuestlineTemplate {
  // Display fields (extended from General Info tab)
  displayDescriptionShort: string | null
  termUrl: string | null
  // Icons (translatable)
  iconSmall: string | null
  iconLarge: string | null
  iconInbox: string | null
  iconHome: string | null
  // Progress configuration (from Progress tab)
  progressTimersUnit: 'hours' | 'minutes'
  hoursToStart?: number | null
  hoursToComplete?: number | null
  hoursToClaimRewards?: number | null
  minutesToStart?: number | null
  minutesToComplete?: number | null
  minutesToClaimRewards?: number | null
  progressDisplayMode: QuestlineProgressDisplayMode
  initialUnlockedCount?: number // for SEQUENTIAL_QUEST and SEQUENTIAL_SLIM_QUEST
  // Placements (from Placements tab)
  placements: Array<{ placementTemplateId: number; name?: string }>
  // Details View (from Details View tab)
  detailView: QuestlineDetailView
  // Quests (from Quests tab)
  quests: QuestlineQuest[]
  // Milestones/Rewards Schedule (from Rewards Schedule tab)
  milestones: QuestlineMilestone[]
}
