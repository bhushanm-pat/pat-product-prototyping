import { formatReward } from '@/backoffice/data'
import type {
  LotteryDraw,
  LotteryParticipation,
  LotteryPrizeBucket,
  RewardConfig,
} from '@/backoffice/data/games/lotteryTypes'
import type { BadgeModel } from '@/backoffice/components/ui/Badge'

export interface DrawDetailSummary {
  drawAt: string
  totalParticipants: string
  totalTicketsEntered: string
  totalWinners: string
}

export type DrawRewardBadgeModel = BadgeModel<'default' | 'secondary' | 'success' | 'info' | 'warning'>

export interface DrawPrizeBucketRow {
  id: number
  rankRange: string
  displayName: string
  rewards: DrawRewardBadgeModel[]
}

export interface DrawWinnerRow {
  id: number
  accountId: string
  rankLabel: string
  totalTickets: string
  rewardText: string | null
  claimedLabel: 'Yes' | 'No'
  claimedClassName: string
}

function getOrdinalSuffix(value: number): string {
  const suffixes = ['th', 'st', 'nd', 'rd']
  const normalized = value % 100
  return suffixes[(normalized - 20) % 10] ?? suffixes[normalized] ?? 'th'
}

/**
 * Builds display values for the draw summary card.
 */
export function getDrawDetailSummary(draw: LotteryDraw): DrawDetailSummary {
  return {
    drawAt: new Date(draw.drawAt).toLocaleString(),
    totalParticipants: String(draw.totalParticipants),
    totalTicketsEntered: draw.totalTicketsEntered.toLocaleString(),
    totalWinners: String(draw.winnersCount),
  }
}

/**
 * Filters draw participations down to winning rows for the selected draw.
 */
export function getDrawWinners(
  drawId: number,
  participations: readonly LotteryParticipation[],
): LotteryParticipation[] {
  return participations.filter((participation) => participation.drawId === drawId && participation.result === 'WON')
}

/**
 * Builds the rank range label for a prize bucket.
 */
export function getPrizeRankRange(bucket: Pick<LotteryPrizeBucket, 'positionFrom' | 'positionTo'>): string {
  if (bucket.positionFrom === bucket.positionTo) {
    return `${String(bucket.positionFrom)}${getOrdinalSuffix(bucket.positionFrom)} place`
  }

  return `${String(bucket.positionFrom)}${getOrdinalSuffix(bucket.positionFrom)} - ${String(
    bucket.positionTo,
  )}${getOrdinalSuffix(bucket.positionTo)} place`
}

/**
 * Builds badge text and classes for a prize reward.
 */
export function getRewardBadgeDisplay(reward: RewardConfig): DrawRewardBadgeModel {
  switch (reward.type) {
    case 'sc_coin':
      return { label: `${reward.amount.toLocaleString()} SC`, variant: 'success' }
    case 'gc_coin':
      return { label: `${reward.amount.toLocaleString()} GC`, variant: 'warning' }
    case 'free_spin':
      return {
        label: `${String(reward.count)} FS (${reward.gameCode})`,
        variant: 'default',
      }
    case 'lottery_ticket':
      return {
        label: `${String(reward.regularTickets)} Tickets`,
        variant: 'info',
      }
    default:
      return { label: 'Unknown', variant: 'secondary' }
  }
}

/**
 * Builds display rows for the read-only prize bucket table.
 */
export function getDrawPrizeBucketRows(prizeBuckets: readonly LotteryPrizeBucket[]): DrawPrizeBucketRow[] {
  return prizeBuckets.map((bucket) => ({
    id: bucket.id,
    rankRange: getPrizeRankRange(bucket),
    displayName: bucket.displayName,
    rewards: bucket.rewards.map(getRewardBadgeDisplay),
  }))
}

/**
 * Builds display rows for completed-draw winners.
 */
export function getDrawWinnerRows(winners: readonly LotteryParticipation[]): DrawWinnerRow[] {
  return winners.map((winner) => ({
    id: winner.id,
    accountId: winner.accountId,
    rankLabel: winner.position != null ? `#${String(winner.position)}` : '-',
    totalTickets: String(winner.ticketsUsed + winner.goldenTicketsUsed),
    rewardText:
      winner.rewardsGranted && winner.rewardsGranted.length > 0
        ? winner.rewardsGranted.map(formatReward).join(', ')
        : null,
    claimedLabel: winner.claimed ? 'Yes' : 'No',
    claimedClassName: winner.claimed ? 'text-bo-success font-medium' : 'text-bo-text-muted',
  }))
}
