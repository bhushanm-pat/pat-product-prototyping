/**
 * Lottery Backoffice Types
 * TypeScript interfaces for lottery entities in the backoffice.
 *
 * Architecture:
 * - Lottery: A single campaign instance with its own lifecycle (NOT a reusable template)
 * - LotteryDraw: Draw instance within a lottery
 * - LotteryPrizeBucket: Position-based prize configuration per draw
 * - LotteryParticipation: Player's participation/result in a draw
 *
 * State Model:
 * - Draft: Created but not running. Fully editable.
 * - Active: Running (test or live mode). Locking rules apply.
 * - Ended: Completed naturally. Terminal state.
 * - Cancelled: Admin terminated. Terminal state.
 */

// ============================================================================
// Enums & Status Types
// ============================================================================

export type LotteryType = 'one_time' | 'repeating'

/**
 * Lottery Status per PRD state model:
 * - draft: Created but not running. Fully editable.
 * - active: Running (check testMode for test vs live). Locking rules apply.
 * - ended: Completed naturally (end datetime reached). Terminal state. Read-only.
 * - cancelled: Admin terminated via Cancel Lottery action. Terminal state. Read-only.
 */
export type LotteryStatus = 'draft' | 'active' | 'ended' | 'cancelled'

/** @deprecated Use LotteryStatus instead */
export type LotteryTemplateStatus = LotteryStatus

export type DrawStatus = 'SCHEDULED' | 'COLLECTING' | 'DRAWING' | 'COMPLETED' | 'CANCELLED'

export type PrizeTableStatus = 'PENDING' | 'CONFIGURED' | 'LOCKED'

export type ParticipationResult = 'WON' | 'LOST' | 'PENDING'

export type ClaimStatus = 'claimed' | 'unclaimed' | 'expired'

// ============================================================================
// Ticket Earning Events
// ============================================================================

export type TicketEventType = 'wager_trigger' | 'purchase_trigger'

export interface TicketEarningEvent {
  id: number
  name: string
  type: TicketEventType
  ticketsPerUnit: number
  active: boolean
  gameCodes: string[]
  gameSuppliers: string[]
  gameTypes: string[]
}

// ============================================================================
// Placements Configuration
// ============================================================================

export interface WidgetPlacement {
  defaultIconUrl: string
  drawIconUrl: string | null
  claimIconUrl: string | null
}

export interface InGameIconPlacement {
  frontsideImageUrl: string
  backsideImageUrl: string
  drawImageUrl: string
  claimImageUrl: string
}

export interface InboxNotificationPlacement {
  enabled: boolean
  winNotificationIconUrl: string | null
  lossNotificationIconUrl: string | null
}

export interface TemplatePlacements {
  homeIcon: WidgetPlacement | null
  inGameIcon: InGameIconPlacement | null
  inboxNotification: InboxNotificationPlacement | null
}

// ============================================================================
// Reward Types (Shared Reward Engine)
// ============================================================================

export type RewardType =
  'gc_coin' | 'sc_coin' | 'free_spin' | 'purchase_offer' | 'xp_variant' | 'random_reward' | 'lottery_ticket'

export interface GcCoinReward {
  type: 'gc_coin'
  amount: number
}

export interface ScCoinReward {
  type: 'sc_coin'
  amount: number
}

export interface FreeSpinReward {
  type: 'free_spin'
  gameCode: string
  bonusCodePrefix: string
  count: number
  betValue: number
  betLevel?: number
  fallbackGameCodes?: string[]
}

export interface PurchaseOfferReward {
  type: 'purchase_offer'
  offerCode: string
  discountPercentage: number
}

export interface XpVariantReward {
  type: 'xp_variant'
  variantCode: string
  xpAmount: number
}

export interface RandomRewardReward {
  type: 'random_reward'
  templateCode: string
}

export interface LotteryTicketReward {
  type: 'lottery_ticket'
  lotteryCode: string
  regularTickets: number
  goldenTickets?: number
}

export type RewardConfig =
  | GcCoinReward
  | ScCoinReward
  | FreeSpinReward
  | PurchaseOfferReward
  | XpVariantReward
  | RandomRewardReward
  | LotteryTicketReward

// ============================================================================
// Golden Ticket Multiplier Options
// ============================================================================

export const GOLDEN_TICKET_MULTIPLIER_OPTIONS = [
  { value: '0x', label: '0x (No conversion)' },
  { value: '0.5x', label: '0.5x' },
  { value: '1x', label: '1x (Default)' },
  { value: '1.5x', label: '1.5x' },
  { value: '2x', label: '2x' },
  { value: '2.5x', label: '2.5x' },
  { value: '3x', label: '3x' },
  { value: '4x', label: '4x' },
  { value: '5x', label: '5x' },
  { value: '10x', label: '10x' },
] as const

export type GoldenTicketMultiplier = (typeof GOLDEN_TICKET_MULTIPLIER_OPTIONS)[number]['value']

// ============================================================================
// Lottery (single campaign instance - NOT a reusable template)
// ============================================================================

export interface Lottery {
  id: number
  code: string
  name: string
  displayName: string
  description: string | null
  displayDescription: string | null
  detailsUrl: string | null

  // Schedule
  type: LotteryType
  startAt: string
  endAt: string | null
  intervalMinutes: number | null

  // Tickets
  normalTicketIconUrl: string
  normalTicketDisplayName: string
  normalTicketParticleFontColor: string
  goldenTicketIconUrl: string
  goldenTicketDisplayName: string
  goldenTicketParticleFontColor: string
  goldenTicketsEnabled: boolean
  goldenTicketThreshold: number | null
  goldenTicketFinalDrawMultiplier: GoldenTicketMultiplier

  // Rewards
  claimExpirationMinutes: number

  // Display
  themeId: number | null
  themeName: string | null

  // Ticket Earning Events
  ticketEarningEvents: TicketEarningEvent[]

  // Placements
  placements: TemplatePlacements

  // Status per PRD state model
  status: LotteryStatus

  /**
   * Test mode flag (only relevant when status = 'active')
   * - true: Only internal users can be assigned as participants
   * - false: Any user can be assigned (live mode)
   */
  testMode: boolean

  // Real participant count (internal test users don't count)
  // Used to determine available actions:
  // - If 0: "Reset to Draft" available
  // - If 1+: Only "Cancel Lottery" available (no reset)
  participantCount: number

  // Cancellation (when status = 'cancelled')
  cancelledAt?: string
  cancelledBy?: string
  cancelType?: CancelType

  // Metadata
  createdAt: string
  modifiedAt: string
}

/** @deprecated Use Lottery instead */
export type LotteryTemplate = Lottery

// ============================================================================
// Lottery Draw
// ============================================================================

export interface LotteryDraw {
  id: number
  code: string
  templateId: number
  templateCode: string
  templateName: string
  drawNumber: number
  index: number // 1-based index ordered by drawAt ascending (earliest = 1)
  collectingStartAt: string
  drawAt: string
  status: DrawStatus
  prizeTableStatus: PrizeTableStatus
  totalTicketsEntered: number
  totalParticipants: number
  winnersCount: number
  completedAt: string | null
  cancelledBy: string | null
  cancellationReason: string | null
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Prize Bucket
// ============================================================================

export interface LotteryPrizeBucket {
  id: number
  code: string
  drawId: number
  drawCode: string
  positionFrom: number
  positionTo: number
  displayName: string
  rewards: RewardConfig[]
  sortOrder: number
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Lottery Participation
// ============================================================================

export interface LotteryParticipation {
  id: number
  code: string
  drawId: number
  drawCode: string
  accountId: string
  email: string
  ticketsUsed: number
  goldenTicketsUsed: number
  result: ParticipationResult
  position: number | null
  prizeBucketCode: string | null
  rewardsGranted: RewardConfig[] | null
  claimed: boolean
  claimedAt: string | null
  expiresAt: string | null
  createdAt: string
}

// ============================================================================
// Lottery Theme
// ============================================================================

export interface LotteryTheme {
  id: number
  code: string
  name: string
  active: boolean

  positionsJson: string
  themeAssetsBaseUrl: string | null

  // Active Mode Assets
  activeBackgroundUrl: string | null
  activeCountdownBgUrl: string | null
  activeHeaderUrl: string | null

  // Draw Mode Assets
  drawBackgroundUrl: string | null
  drawBgUrl: string | null
  drawHeaderUrl: string | null
  drawIconDefaultUrl: string | null
  drawIconFirstUrl: string | null
  drawIconSecondUrl: string | null
  drawIconThirdUrl: string | null

  // Win Mode Assets
  winBackgroundUrl: string | null
  winHeaderUrl: string | null
  winTrophyDefaultUrl: string | null
  winTrophyFirstUrl: string | null
  winTrophySecondUrl: string | null
  winTrophyThirdUrl: string | null
  winWinnerBgUrl: string | null
  winWinnerslistBgUrl: string | null

  // Fail Mode Assets
  failBackgroundUrl: string | null
  failCountdownBgUrl: string | null
  failHeaderUrl: string | null
  failWinnerBgUrl: string | null
  failWinnerslistBgUrl: string | null

  // Ticket Panel Assets
  ticketsNormalBgUrl: string | null
  ticketsNormalCompactBgUrl: string | null
  ticketsGoldenBgUrl: string | null
  ticketsGoldenCompactBgUrl: string | null

  // Countdown Glyph Assets
  countdownGlyph0Url: string | null
  countdownGlyph1Url: string | null
  countdownGlyph2Url: string | null
  countdownGlyph3Url: string | null
  countdownGlyph4Url: string | null
  countdownGlyph5Url: string | null
  countdownGlyph6Url: string | null
  countdownGlyph7Url: string | null
  countdownGlyph8Url: string | null
  countdownGlyph9Url: string | null
  countdownGlyphColonUrl: string | null

  // Meta Assets
  metaScUrl: string | null
  metaGcUrl: string | null
  metaFreespinsUrl: string | null
  prizeitemBgUrl: string | null
  closeUrl: string | null
  helpUrl: string | null

  // Standard Modal 9-Slice Assets
  modalTlUrl: string | null
  modalTUrl: string | null
  modalTrUrl: string | null
  modalLUrl: string | null
  modalCUrl: string | null
  modalRUrl: string | null
  modalBlUrl: string | null
  modalBUrl: string | null
  modalBrUrl: string | null
  modalCloseUrl: string | null

  // Particle Assets
  particle1Url: string | null
  particle2Url: string | null
  particle3Url: string | null

  // Metadata
  createdAt: string
  modifiedAt: string
}

// ============================================================================
// Lottery Player (Aggregated Statistics)
// ============================================================================

export interface LotteryPlayer {
  accountId: string
  email: string
  totalDrawsEntered: number
  totalTicketsUsed: number
  totalGoldenTicketsUsed: number
  totalWins: number
  totalAmountWon: number
  lastParticipation: string | null
  lastWin: string | null
}

// ============================================================================
// Participant Lottery Assignment (for CS lookup - PRD Participants Story 2)
// ============================================================================

/**
 * Represents a participant's assignment to a specific lottery.
 * Used for CS agent lookup to see all lotteries a user participated in.
 */
export interface ParticipantLotteryAssignment {
  accountId: string
  lotteryId: number
  lotteryCode: string
  lotteryName: string
  lotteryStatus: LotteryStatus
  assignedAt: string
  drawsParticipated: number
  ticketsEarned: number
  goldenTicketsEarned: number
  drawsWon: number
}

/**
 * Represents a participant's data for a specific draw within a lottery.
 * Used for CS agent lookup to see detailed draw-by-draw participation.
 */
export interface ParticipantDrawData {
  accountId: string
  drawId: number
  drawNumber: number
  drawAt: string
  drawStatus: DrawStatus
  normalTicketsEarned: number
  goldenTicketsEarned: number
  participated: boolean
  won: boolean
  prizeWon: string | null
  claimStatus: 'Claimed' | 'Unclaimed' | 'Expired' | 'N/A'
}

// ============================================================================
// Cancellation (per PRD: Cancel Lottery with soft/hard options)
// ============================================================================

/**
 * Cancel type per PRD Story 5:
 * - soft: Users can still claim existing unclaimed rewards
 * - hard: All unclaimed rewards will be voided
 */
export type CancelType = 'soft' | 'hard'

/** @deprecated Use CancelType instead */
export type RetractionType = CancelType

export interface CancellationLog {
  type: CancelType
  adminUser: string
  timestamp: string
  lotteryCode: string
  lotteryName: string
}

/** @deprecated Use CancellationLog instead */
export type RetractionLog = CancellationLog

// ============================================================================
// Factory Functions
// ============================================================================

/**
 * Provides the create Empty Ticket Earning Event runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyTicketEarningEvent = (): TicketEarningEvent => ({
  id: Date.now(),
  name: '',
  type: 'wager_trigger',
  ticketsPerUnit: 0.001,
  active: true,
  gameCodes: [],
  gameSuppliers: [],
  gameTypes: [],
})

/**
 * Provides the create Empty Widget Placement runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyWidgetPlacement = (): WidgetPlacement => ({
  defaultIconUrl: '',
  drawIconUrl: null,
  claimIconUrl: null,
})

/**
 * Provides the create Empty In Game Icon Placement runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyInGameIconPlacement = (): InGameIconPlacement => ({
  frontsideImageUrl: '',
  backsideImageUrl: '',
  drawImageUrl: '',
  claimImageUrl: '',
})

/**
 * Provides the create Empty Placements runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyPlacements = (): TemplatePlacements => ({
  homeIcon: null,
  inGameIcon: null,
  inboxNotification: null,
})

/**
 * Provides the create Empty Prize Bucket runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyPrizeBucket = (drawId: number, sortOrder: number): LotteryPrizeBucket => ({
  id: Date.now() + sortOrder,
  code: `lpb-${String(Date.now())}-${String(sortOrder)}`,
  drawId,
  drawCode: '',
  positionFrom: 1,
  positionTo: 1,
  displayName: '',
  rewards: [],
  sortOrder,
  createdAt: new Date().toISOString(),
  modifiedAt: new Date().toISOString(),
})

// ============================================================================
// Prize Summary (for draws list display)
// ============================================================================

export interface PrizeSummary {
  totalGC: number
  totalSC: number
  freeSpinsCount: number
  randomRewardsCount: number
  xpVariantsCount: number
  purchaseOffersCount: number
}

/**
 * Provides the create Empty Prize Summary runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyPrizeSummary = (): PrizeSummary => ({
  totalGC: 0,
  totalSC: 0,
  freeSpinsCount: 0,
  randomRewardsCount: 0,
  xpVariantsCount: 0,
  purchaseOffersCount: 0,
})
