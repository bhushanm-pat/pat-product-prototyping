import type {
  Lottery,
  LotteryDraw,
  ParticipantDrawData,
  ParticipantLotteryAssignment,
} from '@/backoffice/data/games/lotteryTypes'
import type { BadgeModel } from '@/backoffice/components/ui/Badge'

export type ViewLotteryStatus = 'Active' | 'Ended' | 'Upcoming'
export type ViewDrawStatus = 'Upcoming' | 'Completed'
export type LotteryStatusFilter = 'all' | 'active' | 'ended' | 'upcoming'
export type DrawStatusFilter = 'all' | 'completed' | 'upcoming'
export type YesNoAllFilter = 'all' | 'yes' | 'no'
export type AccountLotteryBadgeModel = BadgeModel

export interface SelectedLottery {
  id: number
  name: string
}

export interface TotalWinsSummary {
  sc: number
  gc: number
  fs: number
  rr: number
  xp: number
  offers: number
}

export interface EnrichedLotteryAssignment extends ParticipantLotteryAssignment {
  startAt: string
  endAt: string | null
  totalWins: TotalWinsSummary
}

export interface AccountLotteryAssignmentRow {
  lotteryId: number
  lotteryCode: string
  lotteryName: string
  status: AccountLotteryBadgeModel
  startAt: string
  endAt: string
  drawsParticipated: string
  drawsWon: string
  totalTickets: string
  totalGoldenTickets: string
  totalWins: string
}

export interface AccountLotteryDrawRow {
  drawId: number
  drawNumber: number
  drawNumberLabel: string
  drawDateTime: string
  status: AccountLotteryBadgeModel
  normalTickets: string
  goldenTickets: string
  participated: 'Yes' | 'No'
  won: 'Yes' | 'No' | 'N/A'
  prizeWon: string
  claimStatus: AccountLotteryBadgeModel
}

interface LotteryAssignmentFilters {
  searchName: string
  status: LotteryStatusFilter
  now?: Date
}

interface DrawFilters {
  status: DrawStatusFilter
  won: YesNoAllFilter
  participated: YesNoAllFilter
}

interface UserLotteryDrawsInput {
  accountId: string
  lotteryId: number
  lotteries: Lottery[]
  lotteryDraws: LotteryDraw[]
  participantDrawData: ParticipantDrawData[]
  assignments: ParticipantLotteryAssignment[]
}

const emptyWinsSummary = (): TotalWinsSummary => ({ sc: 0, gc: 0, fs: 0, rr: 0, xp: 0, offers: 0 })

/**
 * Builds account lottery win totals from assignment-level mock counters.
 */
export const calculateTotalWins = (
  accountId: string,
  lotteryId: number,
  assignments: ParticipantLotteryAssignment[],
): TotalWinsSummary => {
  const assignment = assignments.find((a) => a.accountId === accountId && a.lotteryId === lotteryId)

  if (!assignment || assignment.drawsWon === 0) {
    return emptyWinsSummary()
  }

  const { drawsWon } = assignment

  return {
    sc: drawsWon * 1500,
    gc: drawsWon * 5000,
    fs: drawsWon > 2 ? drawsWon * 10 : 0,
    rr: drawsWon > 3 ? Math.floor(drawsWon / 2) : 0,
    xp: 0,
    offers: drawsWon > 5 ? Math.floor(drawsWon / 3) : 0,
  }
}

/**
 * Formats non-zero win totals for the account lottery table.
 */
export const formatTotalWins = (wins: TotalWinsSummary): string => {
  const parts: string[] = []

  if (wins.sc > 0) parts.push(`SC: ${wins.sc.toLocaleString()}`)
  if (wins.gc > 0) parts.push(`GC: ${wins.gc.toLocaleString()}`)
  if (wins.fs > 0) parts.push(`FS: ${String(wins.fs)}`)
  if (wins.rr > 0) parts.push(`RR: ${String(wins.rr)}`)
  if (wins.xp > 0) parts.push(`XP: ${String(wins.xp)}`)
  if (wins.offers > 0) parts.push(`Offers: ${String(wins.offers)}`)

  return parts.length > 0 ? parts.join(' | ') : '—'
}

/**
 * Formats account lottery date/time cells with the existing empty-value fallback.
 */
export const formatAccountLotteryDateTime = (value: string | null): string =>
  value ? new Date(value).toLocaleString() : '—'

/**
 * Maps lottery lifecycle state to the CS-facing account lottery status.
 */
export const mapLotteryStatus = (lottery: Lottery, now = new Date()): ViewLotteryStatus => {
  if (lottery.status === 'ended' || lottery.status === 'cancelled') return 'Ended'
  if (lottery.status === 'draft') return 'Upcoming'

  return new Date(lottery.startAt) > now ? 'Upcoming' : 'Active'
}

/**
 * Maps an account lottery lifecycle status to its table badge model.
 */
export const getLotteryStatusBadge = (status: ViewLotteryStatus): AccountLotteryBadgeModel => ({
  label: status,
  variant: status === 'Active' ? 'success' : status === 'Ended' ? 'secondary' : 'info',
})

/**
 * Builds display-ready table row values for account lottery assignments.
 */
export const getLotteryAssignmentRows = (
  assignments: EnrichedLotteryAssignment[],
  lotteries: Lottery[],
  now?: Date,
): AccountLotteryAssignmentRow[] =>
  assignments.map((assignment) => {
    const lottery = lotteries.find((l) => l.id === assignment.lotteryId)
    const status = lottery ? mapLotteryStatus(lottery, now) : 'Active'

    return {
      lotteryId: assignment.lotteryId,
      lotteryCode: assignment.lotteryCode,
      lotteryName: assignment.lotteryName,
      status: getLotteryStatusBadge(status),
      startAt: formatAccountLotteryDateTime(assignment.startAt),
      endAt: formatAccountLotteryDateTime(assignment.endAt),
      drawsParticipated: String(assignment.drawsParticipated),
      drawsWon: String(assignment.drawsWon),
      totalTickets: String(assignment.ticketsEarned),
      totalGoldenTickets: String(assignment.goldenTicketsEarned),
      totalWins: formatTotalWins(assignment.totalWins),
    }
  })

/**
 * Joins account lottery assignments with lottery schedule metadata.
 */
export const getEnrichedAssignments = (
  accountId: string,
  lotteries: Lottery[],
  assignments: ParticipantLotteryAssignment[],
): EnrichedLotteryAssignment[] =>
  assignments
    .filter((assignment) => assignment.accountId === accountId)
    .map((assignment) => {
      const lottery = lotteries.find((l) => l.id === assignment.lotteryId)

      return {
        ...assignment,
        startAt: lottery?.startAt || '',
        endAt: lottery?.endAt || null,
        totalWins: calculateTotalWins(accountId, assignment.lotteryId, assignments),
      }
    })

/**
 * Applies account lottery list search and status filters.
 */
export const filterLotteryAssignments = (
  assignments: EnrichedLotteryAssignment[],
  lotteries: Lottery[],
  { searchName, status, now }: LotteryAssignmentFilters,
): EnrichedLotteryAssignment[] =>
  assignments.filter((assignment) => {
    if (searchName && !assignment.lotteryName.toLowerCase().includes(searchName.toLowerCase())) {
      return false
    }

    if (status === 'all') return true

    const lottery = lotteries.find((l) => l.id === assignment.lotteryId)
    if (!lottery) return false

    return mapLotteryStatus(lottery, now).toLowerCase() === status
  })

const isUpcomingDraw = (draw: LotteryDraw): boolean => draw.status === 'SCHEDULED' || draw.status === 'COLLECTING'

const isUpcomingParticipantDraw = (draw: ParticipantDrawData): boolean =>
  draw.drawStatus === 'SCHEDULED' || draw.drawStatus === 'COLLECTING'

const getDrawStatusBadge = (status: ViewDrawStatus): AccountLotteryBadgeModel => ({
  label: status,
  variant: status === 'Upcoming' ? 'info' : 'secondary',
})

const getClaimStatusBadge = (claimStatus: string): AccountLotteryBadgeModel => {
  if (claimStatus === 'Claimed') return { label: claimStatus, variant: 'success' }
  if (claimStatus === 'Unclaimed') return { label: claimStatus, variant: 'warning' }
  if (claimStatus === 'Expired') return { label: claimStatus, variant: 'destructive' }

  return { label: claimStatus, variant: 'secondary' }
}

const matchesDrawStatusFilter = (draw: ParticipantDrawData, status: DrawStatusFilter): boolean => {
  if (status === 'all') return true

  const completed = draw.drawStatus === 'COMPLETED'
  return status === 'completed' ? completed : !completed
}

const matchesBooleanFilter = (filter: YesNoAllFilter, value: boolean): boolean => {
  if (filter === 'all') return true

  return filter === 'yes' ? value : !value
}

const distributeCount = (total: number, slots: number, index: number): number => {
  if (slots <= 0) return 0

  const base = Math.floor(total / slots)
  const remainder = total % slots
  return base + (index < remainder ? 1 : 0)
}

const buildFallbackDraws = ({
  accountId,
  lotteryId,
  lotteryDraws,
  assignments,
}: UserLotteryDrawsInput): ParticipantDrawData[] => {
  const assignment = assignments.find((a) => a.accountId === accountId && a.lotteryId === lotteryId)
  if (!assignment) return []

  const draws = lotteryDraws.filter((draw) => draw.templateId === lotteryId).sort((a, b) => b.drawNumber - a.drawNumber)

  const participatedSlots = Math.min(draws.length, assignment.drawsParticipated)
  const winnerDrawIndexes = draws
    .map((draw, index) => ({ draw, index }))
    .filter(({ draw, index }) => index < participatedSlots && !isUpcomingDraw(draw) && draw.status === 'COMPLETED')
    .map(({ index }) => index)
  const wonSlots = Math.min(winnerDrawIndexes.length, assignment.drawsWon)

  return draws.map((draw, index) => {
    const participated = index < participatedSlots
    const winnerRank = winnerDrawIndexes.indexOf(index)
    const won = winnerRank >= 0 && winnerRank < wonSlots

    return {
      accountId,
      drawId: draw.id,
      drawNumber: draw.drawNumber,
      drawAt: draw.drawAt,
      drawStatus: draw.status,
      normalTicketsEarned: participated ? distributeCount(assignment.ticketsEarned, participatedSlots, index) : 0,
      goldenTicketsEarned: participated ? distributeCount(assignment.goldenTicketsEarned, participatedSlots, index) : 0,
      participated,
      won,
      prizeWon: won ? `${String((winnerRank + 1) * 1000)} SC` : null,
      claimStatus: isUpcomingDraw(draw) || !won ? 'N/A' : winnerRank % 3 === 2 ? 'Unclaimed' : 'Claimed',
    }
  })
}

/**
 * Returns selected-lottery draw rows for an account, using deterministic fallback rows when fixture rows are absent.
 */
export const getUserLotteryDraws = (input: UserLotteryDrawsInput): ParticipantDrawData[] => {
  const lottery = input.lotteries.find((l) => l.id === input.lotteryId)
  if (!lottery) return []

  const lotteryDrawIds = new Set(input.lotteryDraws.filter((d) => d.templateId === input.lotteryId).map((d) => d.id))
  const existingDraws = input.participantDrawData
    .filter((d) => d.accountId === input.accountId && lotteryDrawIds.has(d.drawId))
    .sort((a, b) => b.drawNumber - a.drawNumber)

  return existingDraws.length > 0 ? existingDraws : buildFallbackDraws(input)
}

/**
 * Applies account lottery draw table filters.
 */
export const filterUserLotteryDraws = (draws: ParticipantDrawData[], filters: DrawFilters): ParticipantDrawData[] =>
  draws.filter(
    (draw) =>
      matchesDrawStatusFilter(draw, filters.status) &&
      matchesBooleanFilter(filters.won, draw.won) &&
      matchesBooleanFilter(filters.participated, draw.participated),
  )

/**
 * Builds display-ready table row values for account lottery draws.
 */
export const getLotteryDrawRows = (draws: ParticipantDrawData[]): AccountLotteryDrawRow[] =>
  draws.map((draw) => {
    const upcoming = isUpcomingParticipantDraw(draw)
    const status = upcoming ? 'Upcoming' : 'Completed'

    return {
      drawId: draw.drawId,
      drawNumber: draw.drawNumber,
      drawNumberLabel: `#${String(draw.drawNumber)}`,
      drawDateTime: formatAccountLotteryDateTime(draw.drawAt),
      status: getDrawStatusBadge(status),
      normalTickets: String(draw.normalTicketsEarned),
      goldenTickets: String(draw.goldenTicketsEarned),
      participated: draw.participated ? 'Yes' : 'No',
      won: upcoming ? 'N/A' : draw.won ? 'Yes' : 'No',
      prizeWon: draw.prizeWon || '—',
      claimStatus: getClaimStatusBadge(draw.claimStatus),
    }
  })
