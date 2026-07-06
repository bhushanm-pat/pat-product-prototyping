/**
 * Tournament Dialog Constants
 *
 * Shared constants, tokens, and utilities for tournament dialog components.
 */
import type { Tournament } from '@/app/types/tournament'

export type TabId = 'overview' | 'leaderboard' | 'games'

/** Tab configuration for the slider */
export const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'leaderboard', label: 'Prizes' },
  { id: 'games', label: 'Games' },
]

/**
 * CSS variable tokens from tailwind.css / tokens.css
 * All colors now reference theme tokens for easy theming.
 */
export const TOKENS = {
  // Tournament-specific (from --color-tournament-*)
  modalBg: 'var(--color-tournament-modal-bg)',
  cardBorder: 'var(--color-tournament-card-border)',
  limitsBg: 'var(--color-tournament-limits-bg)',
  statsLabel: 'var(--color-tournament-stats-label)',
  statusRunning: 'var(--color-tournament-status-running)',
  statusUpcoming: 'var(--color-tournament-status-upcoming)',
  statusEnded: 'var(--color-tournament-status-ended)',
  timerBg: 'var(--color-tournament-timer-bg)',
  sliderBg: 'var(--color-tournament-slider-bg)',
  sliderActive: 'var(--color-tournament-slider-active)',
  sliderActiveText: 'var(--color-tournament-slider-active-text)',
  leaderHighlighted: 'var(--color-cyan-bright)',
  leaderShadow: 'color-mix(in oklch, var(--color-cyan-bright) 50%, transparent)',
  leaderPoints: 'var(--color-base-70)',
  // General tokens
  accentPrimary: 'var(--color-cyan-bright)',
  accentSecondary: 'var(--color-green-400)',
  tagForeground: 'var(--color-base-5)',
  positionText: 'var(--color-tournament-position-text)',
  textOnStrong: 'var(--color-base-100)',
  subTextLight: 'var(--color-base-60)',
  text: 'var(--color-base-50)',
  lightBorder: 'var(--color-border-default)',
  // Gradients
  actionGradient: 'var(--gradient-action)',
  // Surfaces with alpha
  userRowHighlight: 'color-mix(in oklch, var(--color-green-400) 15%, transparent)',
  buttonDefault: 'color-mix(in oklch, var(--color-base-100) 10%, transparent)',
}

/** Leader place images for podium display (index 0 = 1st place) */
export const LEADER_PLACE_IMAGES = [
  '/assets/images/tournaments/leader-place1.webp',
  '/assets/images/tournaments/leader-place2.webp',
  '/assets/images/tournaments/leader-place3.webp',
]

/** Leader prize/money images for podium display (index 0 = 1st place) */
export const LEADER_PRICE_IMAGES = [
  '/assets/images/tournaments/price-place1.webp',
  '/assets/images/tournaments/price-place2.webp',
  '/assets/images/tournaments/price-place3.webp',
]

/** Random game thumbnails for mock */
export const GAME_THUMBNAILS = [
  '/assets/images/game-thumbnails/oa_aztec_fire.webp',
  '/assets/images/game-thumbnails/oa_black_wolf.webp',
  '/assets/images/game-thumbnails/oa_coin_up_hot_fire.webp',
  '/assets/images/game-thumbnails/oa_hit_more_gold.webp',
  '/assets/images/game-thumbnails/oa_maya_sun.webp',
  '/assets/images/game-thumbnails/pls_book_of_gold.webp',
  '/assets/images/game-thumbnails/pls_diamonds_power_xxl.webp',
  '/assets/images/game-thumbnails/pls_solar_queen.webp',
  '/assets/images/game-thumbnails/pls_tornado_power.webp',
  '/assets/images/game-thumbnails/slot-1.webp',
  '/assets/images/game-thumbnails/slot-2.webp',
  '/assets/images/game-thumbnails/slot-3.webp',
]

/** Get prize amount for a position */
export function getPrizeForPosition(tournament: Tournament, position: number): number {
  for (const prize of tournament.prizes) {
    if (position >= prize.startPosition && position <= prize.endPosition) {
      return prize.scAmount
    }
  }
  return 0
}
