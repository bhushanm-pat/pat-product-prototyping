/**
 * Tournament Types
 *
 * Type definitions for the tournament feature.
 * Simplified from production for mock playground use.
 *
 * @see native/playfame-app/src/features/tournaments/api/types/core.ts
 */

/** Tournament lifecycle status */
export type TournamentStatus = 'RUNNING' | 'UPCOMING' | 'ENDED'

/** Tournament configuration for betting limits */
export interface TournamentConfig {
  /** Minimum bet amount to qualify for scoring */
  minBetAmount: number
  /** Maximum spins allowed (null = unlimited) */
  maxAmountOfRounds: number | null
  /** Currency type for the tournament */
  currency: 'SC' | 'GC'
}

/** Prize tier definition */
export interface TournamentPrize {
  /** Starting rank for this prize tier */
  startPosition: number
  /** Ending rank for this prize tier */
  endPosition: number
  /** SC reward amount */
  scAmount: number
  /** GC reward amount */
  gcAmount: number
}

/** Total prize pool summary */
export interface PrizePool {
  /** Total SC in prize pool */
  sc: number
  /** Total GC in prize pool */
  gc: number
  /** Total free spins in prize pool */
  freeSpins: number
}

/** Leaderboard entry for a player */
export interface LeaderboardEntry {
  /** Player rank (1-based) */
  rank: number
  /** Display name */
  displayName: string
  /** Total score */
  score: number
  /** Whether this is the current user */
  isYou: boolean
}

/** Main tournament data structure */
export interface Tournament {
  /** Unique tournament identifier */
  code: string
  /** Display title */
  title: string
  /** Tournament icon/banner image URL */
  icon: string
  /** Start date ISO string */
  startDate: string
  /** End date ISO string */
  endDate: string
  /** Current tournament status */
  status: TournamentStatus
  /** Whether user has joined */
  joined: boolean
  /** Total number of participants */
  totalJoins: number
  /** User's current position (null if not joined) */
  currentPlace: number | null
  /** User's current score */
  currentScore: number
  /** Tournament betting configuration */
  config: TournamentConfig
  /** Prize tier definitions */
  prizes: TournamentPrize[]
  /** Total prize pool */
  prizePool: PrizePool
  /** Game codes eligible for this tournament */
  eligibleGameCodes: string[]
}

/** Tournament store state */
export interface TournamentState {
  /** All tournaments by code */
  tournaments: Map<string, Tournament>
  /** Currently active tournament for gameplay */
  activeTournamentCode: string | null
  /** Mock leaderboard entries */
  leaderboard: LeaderboardEntry[]
}

/** Tournament store actions */
export interface TournamentActions {
  /** Join a tournament */
  joinTournament: (code: string) => void
  /** Record a spin result for scoring */
  recordSpin: (bet: number, win: number) => void
  /** Set the active tournament for gameplay */
  setActiveTournament: (code: string | null) => void
  /** Manually add score (for testing) */
  addScore: (code: string, points: number) => void
  /** End a tournament early (for testing) */
  endTournament: (code: string) => void
  /** Reset all tournament state */
  reset: () => void
  /** Load initial tournament data */
  loadTournaments: (tournaments: Tournament[]) => void
}
