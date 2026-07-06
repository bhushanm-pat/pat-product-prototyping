import type { Tournament } from '@/app/types/tournament'
import { formatAmount } from '@/app/utils/tournament/formatters'
import {
  getTournamentStatusText,
  getTournamentStatusTone,
  type TournamentStatusTone,
} from '@/app/utils/tournament/display'

export interface TournamentCardActionModel {
  label: 'Open' | 'Join'
  disabled: boolean
}

export interface TournamentCardModel {
  isRunning: boolean
  isUpcoming: boolean
  isFinished: boolean
  statusText: string
  statusTone: TournamentStatusTone
  showCurrentPlace: boolean
  currentPlaceText: string
  minSpinText: string
  spinLimitText: string | null
  totalEntriesText: string
  prizePoolText: string
  action: TournamentCardActionModel
}

/** Build all display-only values used by the tournament swimlane card. */
export function buildTournamentCardModel(tournament: Tournament): TournamentCardModel {
  const isRunning = tournament.status === 'RUNNING'
  const isUpcoming = tournament.status === 'UPCOMING'
  const isFinished = tournament.status === 'ENDED'
  const hasSpinLimit = tournament.config.maxAmountOfRounds != null && tournament.config.maxAmountOfRounds > 0
  return {
    isRunning,
    isUpcoming,
    isFinished,
    statusText: getTournamentStatusText(tournament),
    statusTone: getTournamentStatusTone(tournament.status),
    showCurrentPlace: isRunning && tournament.joined && tournament.currentPlace !== null,
    currentPlaceText: tournament.currentPlace === null ? '' : `#${String(tournament.currentPlace)}`,
    minSpinText: `Min spin: ${tournament.config.currency} ${String(tournament.config.minBetAmount)}`,
    spinLimitText: hasSpinLimit ? `Spin limit: ${String(tournament.config.maxAmountOfRounds)}` : null,
    totalEntriesText: tournament.totalJoins.toLocaleString(),
    prizePoolText: `SC ${formatAmount(tournament.prizePool.sc)}`,
    action: tournament.joined
      ? { label: 'Open', disabled: !isRunning }
      : { label: 'Join', disabled: !isRunning && !isUpcoming },
  }
}
