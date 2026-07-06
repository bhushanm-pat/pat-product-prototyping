import type { Tournament } from '@/app/types/tournament'
import { formatAmount } from '@/app/utils/tournament/formatters'

interface TournamentWidgetPrizeTier {
  endPosition: number
  scAmount: number
  startPosition: number
}

export interface TournamentWidgetViewModel {
  minBetLabel: string
  placeLabel: string
  prizeLabel: string
  scoreLabel: string
  tournamentCode: string
}

/**
 * Returns whether the in-game widget should render for a tournament.
 */
export function shouldRenderTournamentWidget(tournament: Tournament | null | undefined): tournament is Tournament {
  return Boolean(tournament && tournament.status === 'RUNNING')
}

/**
 * Returns the SC prize amount for the user's current tournament position.
 */
export function getTournamentWidgetPrizeForPosition(
  currentPlace: number | null,
  prizes: readonly TournamentWidgetPrizeTier[],
): number {
  if (currentPlace === null) return 0

  const prize = prizes.find((tier) => currentPlace >= tier.startPosition && currentPlace <= tier.endPosition)
  return prize?.scAmount ?? 0
}

/**
 * Builds display labels used by the in-game tournament widget.
 */
export function createTournamentWidgetViewModel(tournament: Tournament): TournamentWidgetViewModel {
  const prizeAmount = getTournamentWidgetPrizeForPosition(tournament.currentPlace, tournament.prizes)

  return {
    minBetLabel: getTournamentWidgetMinBetLabel(tournament.config.minBetAmount),
    placeLabel: `#${String(tournament.currentPlace ?? '-')}`,
    prizeLabel: `SC ${formatAmount(prizeAmount)}`,
    scoreLabel: `${tournament.currentScore.toLocaleString()} pts`,
    tournamentCode: tournament.code,
  }
}

function getTournamentWidgetMinBetLabel(minBetAmount: number): string {
  const normalizedMinBet = Number.isFinite(minBetAmount) ? minBetAmount : 0.1
  return `SC ${String(normalizedMinBet)}`
}
