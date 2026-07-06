/**
 * Lottery Configuration
 *
 * Runtime configuration for the lottery feature.
 */

import type { LotteryConfig } from '@/app/types/lottery'
import type { LotteryPrize } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'

/** Default lottery configuration */
export const DEFAULT_LOTTERY_CONFIG: LotteryConfig = {
  periodMinutes: 10, // 10-minute qualification periods
  animationDurationMs: 15000, // 15s draw animation
  defaultPrizePool: 50000, // GC (main prize pool)
  scPrizePool: 200, // SC (secondary prize - same for all winners)
  freeSpinsPerWinner: 10, // Free spins per winner
  // Prize distribution for 10 winners (percentages):
  // 1st: 40%, 2nd: 20%, 3rd: 10%, 4th: 6%, 5th-6th: 5%, 7th-8th: 4%, 9th-10th: 3%
  prizeDistribution: [40, 20, 10, 6, 5, 5, 4, 4, 3, 3],
  ticketsPerSC: 0.01, // 1 ticket per 100 SC wagered
  ticketsPerGolden: 10, // 10 regular tickets = 1 golden ticket
  claimExpirationMinutes: 60, // 1 hour to claim rewards
}

/** Animation timing configuration */
export const DRAW_ANIMATION_TIMING = {
  /** Total animation duration (ms) */
  totalDuration: 15000,
  /** When skip button appears (ms) */
  skipButtonDelay: 5000,
  /** Time to show "collecting tickets" (ms) */
  collectingPhase: 3000,
  /** Time per winner reveal (ms) */
  revealDuration: 3000,
  /** Delay between winner reveals (ms) */
  revealStagger: 500,
} as const

/** UI state colors */
export const LOTTERY_COLORS = {
  /** Default collecting state - green */
  collecting: 'var(--color-draw-countdown-green)',
  /** Draw available to view - gold */
  drawAvailable: 'var(--color-gold)',
  /** Viewing animation - gold */
  viewing: 'var(--color-draw-live)',
  /** Success/win - green */
  success: 'var(--color-success)',
  /** Inactive - gray */
  inactive: 'var(--color-base-30)',
} as const

/** Legacy phase colors for backwards compatibility */
export const PHASE_COLORS = {
  countdown: 'var(--color-draw-countdown-green)',
  approaching: 'var(--color-draw-countdown-yellow)',
  imminent: 'var(--color-draw-countdown-red)',
  cutoff: 'var(--color-draw-countdown-red)',
  drawing: 'var(--color-draw-live)',
  results: 'var(--color-success)',
  idle: 'var(--color-base-30)',
} as const

/**
 * Mock winner name pool for simulation.
 * Format: First name + last initial + period (e.g., "Maria L.")
 * Truncation: If first name > 9 chars, truncate to 7 chars + "..." (e.g., "Christo... B.")
 */
export const MOCK_WINNER_NAMES = [
  'Maria L.',
  'John S.',
  'Sarah K.',
  'Michael B.',
  'Emily R.',
  'David M.',
  'Jessica T.',
  'Chris W.',
  'Amanda P.',
  'James H.',
  'Ashley C.',
  'Robert D.',
  'Nicole F.',
  'William G.',
  'Stephanie N.',
  'Christo... B.', // Truncated from "Christopher"
]

/** Mock locations for winners */
export const MOCK_LOCATIONS = [
  'Texas',
  'California',
  'Florida',
  'New York',
  'Nevada',
  'Arizona',
  'Colorado',
  'Michigan',
  'Ohio',
  'Pennsylvania',
]

/** Prize icon mapping */
export const PRIZE_ICONS = {
  SC: '/assets/images/icons/sc.webp',
  GC: '/assets/images/icons/goldcoins.webp',
} as const

/**
 * Mock available prizes for lottery (active/draw modes).
 * These are the prizes that can be won.
 * Order: GC -> SC -> Free Spins -> Random Rewards -> XP
 */
export const MOCK_AVAILABLE_PRIZES: LotteryPrize[] = [
  { type: 'GC', amount: 50000 },
  { type: 'SC', amount: 200 },
  { type: 'FREE_SPINS', amount: 10 },
  { type: 'RANDOM_REWARD', amount: 1, displayName: 'Mystery Wheel' },
]

/**
 * Mock user won prizes for lottery (win mode).
 * Subset of available prizes the user actually won.
 * Order: GC -> SC -> Free Spins -> Random Rewards -> XP
 */
export const MOCK_USER_WON_PRIZES: LotteryPrize[] = [
  { type: 'GC', amount: 20000 },
  { type: 'SC', amount: 200 },
  { type: 'FREE_SPINS', amount: 10 },
]
