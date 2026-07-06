/**
 * Lottery Types
 *
 * Type definitions for the lottery promotional feature.
 * Designed to match eventual backend API contracts.
 *
 * KEY CONCEPTS:
 * - Qualification periods loop continuously (10 min each)
 * - Users collect tickets during qualification periods
 * - At period end: draw runs on server, result stored as "pending"
 * - User can view draw animation whenever they choose
 * - Golden tickets from one period become normal tickets in the next
 */

/**
 * Three-state model for UI (matches Home Feature Icon states):
 * - collecting: User is collecting tickets, no pending draw, no unclaimed rewards
 * - draw_available: A draw result is pending and user hasn't viewed it yet
 * - claim_available: User has viewed the draw, won something, and hasn't claimed yet
 */
export type LotteryUIState = 'collecting' | 'draw_available' | 'claim_available'

/**
 * Unclaimed reward from a viewed draw.
 * Created when user finishes viewing a winning draw but hasn't claimed yet.
 */
export interface UnclaimedReward {
  /** ID of the period this reward is from */
  periodId: string
  /** When the draw occurred */
  drawTime: number
  /** User's winning result */
  result: Extract<UserDrawResult, { type: 'won' }>
  /** When the reward expires (Unix timestamp) */
  expirationTime: number
  /** Currency type */
  currency: 'SC' | 'GC'
}

/** Valid winner positions (1st through 10th place) */
export type WinnerPosition = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10

/** Result of user's participation in a draw */
export type UserDrawResult =
  | { type: 'won'; position: WinnerPosition; amount: number; scAmount: number; freeSpins: number }
  | { type: 'lost'; ticketsUsed: number }
  | { type: 'not_participated' }

/** Winner information */
export interface Winner {
  /** Winner's position (1st through 10th place) */
  position: WinnerPosition
  /** Anonymized username (e.g., "Maria L.") - format: First name + last initial + period. If first name > 9 chars, truncate to 7 + "..." */
  displayName: string
  /** Prize amount won (GC - main currency) */
  amount: number
  /** Secondary prize amount (SC) */
  scAmount: number
  /** Free spins won */
  freeSpins: number
  /** Whether this is the current user */
  isCurrentUser: boolean
  /** User's location (optional, for display) */
  location?: string
}

/**
 * A qualification period - the time window during which users collect tickets.
 * When a period ends, the next begins immediately.
 */
export interface QualificationPeriod {
  /** Unique identifier for this period */
  id: string
  /** Unix timestamp when this period started */
  startTime: number
  /** Unix timestamp when this period ends */
  endTime: number
}

/**
 * A pending draw that the user hasn't viewed yet.
 * Created automatically when a qualification period ends.
 * Cleared when user views the draw results.
 */
export interface PendingDraw {
  /** ID of the qualification period this draw is for */
  periodId: string
  /** When the draw was generated (period end time) */
  drawTime: number
  /** User's result (win/loss/not participated) */
  result: UserDrawResult
  /** All winners for this draw */
  winners: Winner[]
  /** Total prize pool for this draw (GC - main currency) */
  prizePool: number
  /** Secondary prize pool (SC) */
  scPrizePool: number
  /** Free spins per winner */
  freeSpinsPerWinner: number
  /** Currency type for main prize */
  currency: 'SC' | 'GC'
  /** How many tickets user had when draw occurred */
  ticketsUsed: number
  /** How many golden tickets user had (for display) */
  goldenTicketsUsed: number
}

/**
 * User's ticket balance.
 *
 * Ticket behavior at qualification period boundary:
 * - Regular tickets: Used in draw, then reset to 0
 * - Golden tickets: Become regular tickets for next period
 * - Golden progress: Resets when golden tickets convert
 */
export interface TicketBalance {
  /** Regular tickets for current qualification period */
  regularTickets: number
  /** Golden tickets (10 regular = 1 golden) */
  goldenTickets: number
  /** Tickets earned in current session (for display) */
  sessionTickets: number
  /** Progress toward next golden ticket (0-1, based on regularTickets % 10) */
  goldenProgress: number
  /** Progress toward next regular ticket (0-1, for fractional earning) */
  progressToNextTicket: number
}

/** Entry in draw history */
export interface DrawHistoryEntry {
  periodId: string
  drawTime: number
  prizePool: number
  scPrizePool: number
  freeSpinsPerWinner: number
  currency: 'SC' | 'GC'
  userTickets: number
  userGoldenTickets: number
  result: UserDrawResult
  winners: Winner[]
}

/** Configuration for lottery system */
export interface LotteryConfig {
  /** Minutes per qualification period (default: 10) */
  periodMinutes: number
  /** Duration of draw animation in ms (default: 15000) */
  animationDurationMs: number
  /** Default prize pool amount (GC - main currency) */
  defaultPrizePool: number
  /** Secondary prize pool (SC) - same for all winners */
  scPrizePool: number
  /** Free spins per winner */
  freeSpinsPerWinner: number
  /** Prize distribution percentages [1st, 2nd, 3rd, ..., 10th] - must sum to 100 */
  prizeDistribution: number[]
  /** Ticket earning rate per SC wagered (0.01 = 1 ticket per 100 SC) */
  ticketsPerSC: number
  /** Regular tickets needed for 1 golden ticket (default: 10) */
  ticketsPerGolden: number
  /** Minutes before unclaimed rewards expire (default: 60) */
  claimExpirationMinutes: number
}
