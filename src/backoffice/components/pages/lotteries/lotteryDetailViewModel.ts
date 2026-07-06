import type { Lottery, LotteryDraw } from '@/backoffice/data/games/lotteryTypes'

export interface LotteryDrawStats {
  drawCount: number
  activeDrawCount: number
}

export interface LotteryStateFlags {
  isDraft: boolean
  isActive: boolean
  isEnded: boolean
  isCancelled: boolean
  isTerminalState: boolean
  hasRealParticipants: boolean
  canCancel: boolean
}

export interface LotteryDetailDates {
  cancelledAt: string
  startAt: string
  endAt: string
  createdAt: string
  modifiedAt: string
}

export interface CancelImpactSummary {
  activeDraws: string
  participants: string
  shouldWarnUnclaimedRewards: boolean
}

/**
 * Counts total and not-completed draws for a lottery.
 */
export function getLotteryDrawStats(lotteryId: number, draws: readonly LotteryDraw[]): LotteryDrawStats {
  const lotteryDraws = draws.filter((draw) => draw.templateId === lotteryId)

  return {
    drawCount: lotteryDraws.length,
    activeDrawCount: lotteryDraws.filter((draw) => draw.status !== 'COMPLETED').length,
  }
}

/**
 * Builds action/rendering flags for lottery lifecycle state.
 */
export function getLotteryStateFlags(lottery: Lottery): LotteryStateFlags {
  const isDraft = lottery.status === 'draft'
  const isActive = lottery.status === 'active'
  const isEnded = lottery.status === 'ended'
  const isCancelled = lottery.status === 'cancelled'
  const hasRealParticipants = lottery.participantCount > 0

  return {
    isDraft,
    isActive,
    isEnded,
    isCancelled,
    isTerminalState: isEnded || isCancelled,
    hasRealParticipants,
    canCancel: isActive && !lottery.testMode && hasRealParticipants,
  }
}

/**
 * Formats lottery date fields for the detail view.
 */
export function getLotteryDetailDates(lottery: Lottery): LotteryDetailDates {
  return {
    cancelledAt: lottery.cancelledAt ? new Date(lottery.cancelledAt).toLocaleString() : '',
    startAt: new Date(lottery.startAt).toLocaleString(),
    endAt: lottery.endAt ? new Date(lottery.endAt).toLocaleString() : 'No end date (indefinite)',
    createdAt: new Date(lottery.createdAt).toLocaleString(),
    modifiedAt: new Date(lottery.modifiedAt).toLocaleString(),
  }
}

/**
 * Formats the cancellation type label used in the cancelled banner.
 */
export function getCancelTypeLabel(cancelType: Lottery['cancelType']): string {
  return cancelType === 'hard' ? 'Hard Cancel (rewards voided)' : 'Soft Cancel (rewards claimable)'
}

/**
 * Formats the golden-ticket conversion threshold.
 */
export function getGoldenTicketThresholdLabel(threshold: Lottery['goldenTicketThreshold']): string {
  return threshold != null ? `${String(threshold)} normal = 1 golden` : 'Not set'
}

/**
 * Formats claim expiration minutes with rounded hours.
 */
export function getClaimExpirationLabel(minutes: number): string {
  return `${String(minutes)} minutes (${String(Math.round(minutes / 60))} hours)`
}

/**
 * Builds cancel modal impact labels.
 */
export function getCancelImpactSummary(
  lottery: Lottery,
  activeDrawCount: number,
  cancelType: 'soft' | 'hard',
): CancelImpactSummary {
  return {
    activeDraws: `${String(activeDrawCount)} active draw${activeDrawCount !== 1 ? 's' : ''} will be cancelled`,
    participants: `${lottery.participantCount.toLocaleString()} participant${
      lottery.participantCount !== 1 ? 's' : ''
    } affected`,
    shouldWarnUnclaimedRewards: cancelType === 'hard',
  }
}
