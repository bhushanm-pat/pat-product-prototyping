import type { StatusTableColumn, StatusTableRow } from '@/demo-ui/components/ui/feedback/StatusTable'
import { formatTimeRemaining } from '@/app/utils/tournament/formatters'
import { getTimeDiff } from '@/app/utils/timeFormatters'
import type { Tournament } from '@/app/types/tournament'

export const TOURNAMENT_COLUMNS: StatusTableColumn[] = [
  { key: 'title', label: 'Tournament' },
  { key: 'status', label: 'Status' },
  { key: 'time', label: 'Time Left' },
]

const TOURNAMENT_TITLE_CELL_MAX_LENGTH = 18
const SCORE_PRESET_TARGET = 5000

function formatTournamentTimeRemaining(endDate: string, now: number): string {
  return formatTimeRemaining(getTimeDiff(endDate, now))
}

function getTournamentTitleCounts(tournaments: Tournament[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const tournament of tournaments) {
    counts.set(tournament.title, (counts.get(tournament.title) ?? 0) + 1)
  }
  return counts
}

function formatTournamentTitleCell(title: string, suffix: string): string {
  if (title.length <= TOURNAMENT_TITLE_CELL_MAX_LENGTH) return `${title}${suffix}`

  const maxBaseLength =
    suffix.length > 0 ? Math.max(8, TOURNAMENT_TITLE_CELL_MAX_LENGTH - suffix.length) : TOURNAMENT_TITLE_CELL_MAX_LENGTH
  return `${title.slice(0, maxBaseLength)}...${suffix}`
}

function getTournamentStatusLabel(tournament: Tournament, isActive: boolean): string {
  if (tournament.status !== 'RUNNING') return tournament.status
  if (!tournament.joined) return 'Open'
  return isActive ? 'Active' : 'Joined'
}

/** Returns score needed to reach the simulator's 5K scored-state preset. */
export function getScorePresetDelta(tournament: Tournament | undefined): number {
  return Math.max(0, SCORE_PRESET_TARGET - (tournament?.currentScore ?? 0))
}

/** Builds selectable tournament rows for the simulator status table. */
export function buildTournamentRows({
  activeTournament,
  now,
  onSelectTournament,
  selectedTournamentCode,
  tournaments,
}: {
  activeTournament: Tournament | null
  now: number
  onSelectTournament: (code: string) => void
  selectedTournamentCode: string | null
  tournaments: Tournament[]
}): StatusTableRow[] {
  const titleCounts = getTournamentTitleCounts(tournaments)
  const titlePositions = new Map<string, number>()

  return tournaments.map((tournament) => {
    const isActive = activeTournament?.code === tournament.code
    const timeRemaining = formatTournamentTimeRemaining(tournament.endDate, now)
    const statusLabel = getTournamentStatusLabel(tournament, isActive)
    const titlePosition = (titlePositions.get(tournament.title) ?? 0) + 1
    titlePositions.set(tournament.title, titlePosition)
    const duplicateSuffix = (titleCounts.get(tournament.title) ?? 0) > 1 ? ` #${String(titlePosition)}` : ''
    const ariaTitle = `${tournament.title}${duplicateSuffix}`

    return {
      id: tournament.code,
      ariaLabel: `Select tournament ${ariaTitle}, ${statusLabel}, ${timeRemaining}`,
      cells: {
        title: formatTournamentTitleCell(tournament.title, duplicateSuffix),
        status: statusLabel,
        time: timeRemaining,
      },
      isSelected: selectedTournamentCode === tournament.code,
      onClick: () => {
        onSelectTournament(tournament.code)
      },
    }
  })
}
