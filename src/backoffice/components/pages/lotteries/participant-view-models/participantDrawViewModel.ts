import type { BadgeModel } from '@/backoffice/components/ui/Badge'
import type { LotteryDraw, ParticipantDrawData } from '@/backoffice/data/games/lotteryTypes'

export type ParticipantDrawStatusFilter = 'All' | 'Completed' | 'Upcoming'
export type ParticipantDrawBooleanFilter = 'All' | 'Yes' | 'No'

export interface ParticipantDrawRow {
  drawId: number
  drawNumber: number
  drawAt: string
  status: 'Completed' | 'Upcoming'
  normalTicketsEarned: number
  goldenTicketsEarned: number
  participated: boolean
  won: boolean
  prizeWon: string | null
  claimStatus: ParticipantDrawData['claimStatus']
}

export type ParticipantDrawBadgeModel = BadgeModel

export interface ParticipantDrawBooleanModel {
  label: 'Yes' | 'No'
  className: string
}

export interface ParticipantDrawDisplayRow {
  drawIdValue: number
  drawNumber: string
  drawAt: string
  status: ParticipantDrawBadgeModel
  normalTicketsEarned: string
  goldenTicketsEarned: string
  participated: ParticipantDrawBooleanModel
  won: ParticipantDrawBooleanModel
  prizeWon: string
  claimStatus: ParticipantDrawBadgeModel
}

export interface ParticipantDrawFilters {
  status: ParticipantDrawStatusFilter
  won: ParticipantDrawBooleanFilter
  participated: ParticipantDrawBooleanFilter
}

const PARTICIPANT_DRAW_CLAIM_STATUS_MODELS: Record<string, ParticipantDrawBadgeModel> = {
  Claimed: { label: 'Claimed', variant: 'success' },
  Unclaimed: { label: 'Unclaimed', variant: 'warning' },
  Expired: { label: 'Expired', variant: 'destructive' },
  'N/A': { label: 'N/A', variant: 'secondary' },
}

const isUpcomingDraw = (draw: LotteryDraw): boolean => draw.status === 'SCHEDULED' || draw.status === 'COLLECTING'

/**
 * Joins lottery draws with account participation data for the participant draw table.
 */
export const getParticipantDrawRows = (
  accountId: string,
  lotteryId: number,
  draws: LotteryDraw[],
  drawData: ParticipantDrawData[],
): ParticipantDrawRow[] => {
  const participantDataByDrawId = new Map(
    drawData.filter((data) => data.accountId === accountId).map((data) => [data.drawId, data]),
  )

  return draws
    .filter((draw) => draw.templateId === lotteryId)
    .sort((a, b) => b.drawNumber - a.drawNumber)
    .map((draw) => {
      const participantData = participantDataByDrawId.get(draw.id)

      return {
        drawId: draw.id,
        drawNumber: draw.drawNumber,
        drawAt: draw.drawAt,
        status: isUpcomingDraw(draw) ? 'Upcoming' : 'Completed',
        normalTicketsEarned: participantData?.normalTicketsEarned ?? 0,
        goldenTicketsEarned: participantData?.goldenTicketsEarned ?? 0,
        participated: participantData?.participated ?? false,
        won: participantData?.won ?? false,
        prizeWon: participantData?.prizeWon ?? null,
        claimStatus: participantData?.claimStatus ?? 'N/A',
      }
    })
}

/**
 * Applies participant draw table filters.
 */
export const filterParticipantDrawRows = (
  rows: ParticipantDrawRow[],
  filters: ParticipantDrawFilters,
): ParticipantDrawRow[] =>
  rows.filter((row) => {
    if (filters.status !== 'All' && row.status !== filters.status) return false
    if (filters.won === 'Yes' && !row.won) return false
    if (filters.won === 'No' && row.won) return false
    if (filters.participated === 'Yes' && !row.participated) return false
    if (filters.participated === 'No' && row.participated) return false

    return true
  })

/**
 * Returns participant draw status display metadata.
 */
export const getParticipantDrawStatusModel = (status: ParticipantDrawRow['status']): ParticipantDrawBadgeModel =>
  status === 'Upcoming' ? { label: status, variant: 'info' } : { label: status, variant: 'secondary' }

/**
 * Returns participant draw claim-status display metadata.
 */
export const getParticipantDrawClaimStatusModel = (
  status: ParticipantDrawData['claimStatus'],
): ParticipantDrawBadgeModel => PARTICIPANT_DRAW_CLAIM_STATUS_MODELS[status] ?? { label: status, variant: 'secondary' }

/**
 * Returns yes/no display metadata.
 */
export const getParticipantDrawBooleanModel = (value: boolean): ParticipantDrawBooleanModel =>
  value ? { label: 'Yes', className: 'text-bo-success font-medium' } : { label: 'No', className: 'text-bo-text-muted' }

/**
 * Builds display-ready participant draw rows.
 */
export const getParticipantDrawDisplayRows = (rows: readonly ParticipantDrawRow[]): ParticipantDrawDisplayRow[] =>
  rows.map((row) => ({
    drawIdValue: row.drawId,
    drawNumber: `#${String(row.drawNumber)}`,
    drawAt: new Date(row.drawAt).toLocaleString(),
    status: getParticipantDrawStatusModel(row.status),
    normalTicketsEarned: String(row.normalTicketsEarned),
    goldenTicketsEarned: String(row.goldenTicketsEarned),
    participated: getParticipantDrawBooleanModel(row.participated),
    won: getParticipantDrawBooleanModel(row.won),
    prizeWon: row.prizeWon ?? '-',
    claimStatus: getParticipantDrawClaimStatusModel(row.claimStatus),
  }))
