import type { BadgeModel } from '@/backoffice/components/ui/Badge'
import type { LotteryPlayer, LotteryStatus, ParticipantLotteryAssignment } from '@/backoffice/data/games/lotteryTypes'

export interface ParticipantSearchFilters {
  accountId: string
  lotteryId: string
  lotteryCode: string
  dateRange: {
    start: string
    end: string
  }
}

export interface ParticipantSummary {
  accountId: string
  drawsParticipated: number
  lotteriesAssigned: number
  drawsWon: number
  lastTicketEarned: string | null
}

export interface ParticipantSummaryRow {
  accountId: string
  drawsParticipated: string
  lotteriesAssigned: string
  drawsWon: string
  lastTicketEarned: string
}

export type ParticipantLotteryStatusModel = BadgeModel

export interface ParticipantLotteryAssignmentRow {
  lotteryIdValue: number
  lotteryId: string
  lotteryCode: string
  lotteryName: string
  status: ParticipantLotteryStatusModel
  assignedAt: string
  drawsParticipated: string
  ticketsEarned: string
  goldenTicketsEarned: string
  drawsWon: string
}

export interface ParticipantSearchModel {
  summaries: ParticipantSummary[]
  assignmentsByAccount: ReadonlyMap<string, readonly ParticipantLotteryAssignment[]>
}

const LOTTERY_STATUS_MODELS: Record<LotteryStatus, ParticipantLotteryStatusModel> = {
  active: { label: 'Active', variant: 'success' },
  ended: { label: 'Ended', variant: 'secondary' },
  draft: { label: 'Upcoming', variant: 'info' },
  cancelled: { label: 'Cancelled', variant: 'destructive' },
}

/**
 * Builds participant search rows and an account assignment index in one pass.
 */
export const getParticipantSearchModel = (
  players: readonly LotteryPlayer[],
  assignments: readonly ParticipantLotteryAssignment[],
): ParticipantSearchModel => {
  const statsByAccount = new Map<
    string,
    Pick<ParticipantSummary, 'lotteriesAssigned' | 'drawsParticipated' | 'drawsWon'>
  >()
  const assignmentsByAccount = new Map<string, ParticipantLotteryAssignment[]>()

  for (const assignment of assignments) {
    const accountAssignments = assignmentsByAccount.get(assignment.accountId)
    if (accountAssignments) {
      accountAssignments.push(assignment)
    } else {
      assignmentsByAccount.set(assignment.accountId, [assignment])
    }

    const existing = statsByAccount.get(assignment.accountId)
    if (existing) {
      existing.lotteriesAssigned += 1
      existing.drawsParticipated += assignment.drawsParticipated
      existing.drawsWon += assignment.drawsWon
    } else {
      statsByAccount.set(assignment.accountId, {
        lotteriesAssigned: 1,
        drawsParticipated: assignment.drawsParticipated,
        drawsWon: assignment.drawsWon,
      })
    }
  }

  return {
    summaries: players.map((player) => {
      const stats = statsByAccount.get(player.accountId)

      return {
        accountId: player.accountId,
        drawsParticipated: stats?.drawsParticipated ?? player.totalDrawsEntered,
        lotteriesAssigned: stats?.lotteriesAssigned ?? 0,
        drawsWon: stats?.drawsWon ?? player.totalWins,
        lastTicketEarned: player.lastParticipation,
      }
    }),
    assignmentsByAccount,
  }
}

/**
 * Applies participant search filters using a precomputed assignment index.
 */
export const filterParticipantSummaries = (
  model: ParticipantSearchModel,
  filters: ParticipantSearchFilters,
): ParticipantSummary[] => {
  const accountQuery = filters.accountId.trim().toLowerCase()
  const lotteryIdQuery = filters.lotteryId.trim()
  const lotteryCodeQuery = filters.lotteryCode.trim().toLowerCase()
  const startDate = filters.dateRange.start ? new Date(filters.dateRange.start) : null
  const endDate = filters.dateRange.end ? new Date(filters.dateRange.end) : null

  return model.summaries.filter((participant) => {
    if (accountQuery.length > 0 && !participant.accountId.toLowerCase().includes(accountQuery)) return false

    const assignments = model.assignmentsByAccount.get(participant.accountId) ?? []
    if (
      lotteryIdQuery.length > 0 &&
      !assignments.some((assignment) => String(assignment.lotteryId) === lotteryIdQuery)
    ) {
      return false
    }
    if (
      lotteryCodeQuery.length > 0 &&
      !assignments.some((assignment) => assignment.lotteryCode.toLowerCase().includes(lotteryCodeQuery))
    ) {
      return false
    }
    if (startDate !== null || endDate !== null) {
      const hasIntersection = assignments.some((assignment) => {
        const assignedDate = new Date(assignment.assignedAt)
        if (startDate !== null && assignedDate < startDate) return false
        if (endDate !== null && assignedDate > endDate) return false
        return true
      })
      if (!hasIntersection) return false
    }

    return true
  })
}

/**
 * Returns one participant's lottery assignments in newest-first order.
 */
export const getParticipantLotteryAssignments = (
  accountId: string,
  assignments: readonly ParticipantLotteryAssignment[],
): ParticipantLotteryAssignment[] =>
  assignments
    .filter((assignment) => assignment.accountId === accountId)
    .sort((a, b) => new Date(b.assignedAt).getTime() - new Date(a.assignedAt).getTime())

/**
 * Builds display-ready participant search rows.
 */
export const getParticipantSummaryRows = (summaries: readonly ParticipantSummary[]): ParticipantSummaryRow[] =>
  summaries.map((summary) => ({
    accountId: summary.accountId,
    drawsParticipated: String(summary.drawsParticipated),
    lotteriesAssigned: String(summary.lotteriesAssigned),
    drawsWon: String(summary.drawsWon),
    lastTicketEarned: summary.lastTicketEarned ? new Date(summary.lastTicketEarned).toLocaleString() : '-',
  }))

/**
 * Returns lottery assignment status display metadata.
 */
export const getParticipantLotteryStatusModel = (status: LotteryStatus): ParticipantLotteryStatusModel =>
  LOTTERY_STATUS_MODELS[status]

/**
 * Builds display-ready participant lottery assignment rows.
 */
export const getParticipantLotteryAssignmentRows = (
  assignments: readonly ParticipantLotteryAssignment[],
): ParticipantLotteryAssignmentRow[] =>
  assignments.map((assignment) => ({
    lotteryIdValue: assignment.lotteryId,
    lotteryId: String(assignment.lotteryId),
    lotteryCode: assignment.lotteryCode,
    lotteryName: assignment.lotteryName,
    status: getParticipantLotteryStatusModel(assignment.lotteryStatus),
    assignedAt: new Date(assignment.assignedAt).toLocaleString(),
    drawsParticipated: String(assignment.drawsParticipated),
    ticketsEarned: String(assignment.ticketsEarned),
    goldenTicketsEarned: String(assignment.goldenTicketsEarned),
    drawsWon: String(assignment.drawsWon),
  }))
