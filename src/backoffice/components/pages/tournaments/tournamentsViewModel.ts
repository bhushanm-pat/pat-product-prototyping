import type { TournamentBoStatus, TournamentBoTemplate } from '@/backoffice/data/games/tournamentMockData'
import type { BadgeModel } from '@/backoffice/components/ui/Badge'

export interface TournamentFilters {
  currency: string
  search: string
  status: string
}

export const DEFAULT_TOURNAMENT_FILTERS: TournamentFilters = {
  currency: '',
  search: '',
  status: '',
}

export interface TournamentSummary {
  entrants: number
  runningCount: number
  templateCount: number
  totalScPrizePool: number
}

export type TournamentBadgeModel = BadgeModel

const STATUS_BADGES: Record<TournamentBoStatus, TournamentBadgeModel> = {
  ENDED: { label: 'Ended', variant: 'secondary' },
  RUNNING: { label: 'Running', variant: 'success' },
  UPCOMING: { label: 'Upcoming', variant: 'info' },
}

/** Returns the BO badge label and visual tone for a tournament lifecycle status. */
export function getTournamentStatusBadge(status: TournamentBoStatus): TournamentBadgeModel {
  return STATUS_BADGES[status]
}

/** Builds high-level metrics for the visible tournament setup rows. */
export function getTournamentSummary(rows: readonly TournamentBoTemplate[]): TournamentSummary {
  return {
    entrants: rows.reduce((total, row) => total + row.totalJoins, 0),
    runningCount: rows.filter((row) => row.status === 'RUNNING').length,
    templateCount: rows.length,
    totalScPrizePool: rows.reduce((total, row) => total + row.prizePool.sc, 0),
  }
}

/** Applies search, status, and currency filters to tournament setup rows. */
export function filterTournamentTemplates(
  rows: readonly TournamentBoTemplate[],
  filters: TournamentFilters,
): TournamentBoTemplate[] {
  const search = filters.search.trim().toLowerCase()
  return rows.filter((row) => {
    const matchesStatus = filters.status === '' || row.status === filters.status
    const matchesCurrency = filters.currency === '' || row.currency === filters.currency
    const matchesSearch =
      search === '' ||
      row.title.toLowerCase().includes(search) ||
      row.code.toLowerCase().includes(search) ||
      row.eligibleGameCodes.some((code) => code.toLowerCase().includes(search))
    return matchesStatus && matchesCurrency && matchesSearch
  })
}
