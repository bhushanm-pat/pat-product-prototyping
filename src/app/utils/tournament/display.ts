import type { Tournament, TournamentStatus } from '@/app/types/tournament'

const FALLBACK_GAME_CODE = 'fruit-frenzy'

export type TournamentStatusTone = 'ended' | 'inactive' | 'running' | 'upcoming'

/**
 * Maps API tournament status to a UI tone shared by cards, badges, and dialogs.
 */
export function getTournamentStatusTone(status: TournamentStatus): TournamentStatusTone {
  switch (status) {
    case 'RUNNING':
      return 'running'
    case 'UPCOMING':
      return 'upcoming'
    case 'ENDED':
      return 'ended'
    default:
      return 'inactive'
  }
}

/**
 * Returns production-style status copy for tournament surfaces.
 */
export function getTournamentStatusText(tournament: Pick<Tournament, 'startDate' | 'status'>): string {
  switch (tournament.status) {
    case 'RUNNING':
      return 'Running'
    case 'UPCOMING':
      try {
        const date = new Date(tournament.startDate)
        return (
          date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
          ', ' +
          date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
        )
      } catch {
        return 'Upcoming'
      }
    case 'ENDED':
      return 'Ended'
    default:
      return tournament.status
  }
}

/**
 * Picks the first eligible game, matching production's direct play behavior.
 */
export function getTournamentDefaultGameCode(tournament: Pick<Tournament, 'eligibleGameCodes'>): string {
  return tournament.eligibleGameCodes[0] ?? FALLBACK_GAME_CODE
}
