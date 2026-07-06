import type { LotteryDraw, LotteryParticipation } from '@/backoffice/data/games/lotteryTypes'

export interface TemplateParticipantStats {
  uniqueParticipants: number
  totalEntries: number
  totalTicketsUsed: number
  totalGoldenTicketsUsed: number
  totalWinners: number
  claimedWins: number
  unclaimedWins: number
}

export interface TopTemplateParticipant {
  accountId: string
  email: string
  entries: number
  tickets: number
  wins: number
}

export interface TemplateParticipantSummary {
  hasDraws: boolean
  stats: TemplateParticipantStats
  topParticipants: TopTemplateParticipant[]
}

export interface TemplateParticipantStatCard {
  key: string
  label: string
  value: string
  className: string
  valueClassName: string
}

export interface TopTemplateParticipantDisplayRow {
  rank: string
  accountId: string
  email: string
  entries: string
  tickets: string
  wins: string
  winsClassName: string
}

export interface TemplateParticipantDisplayModel {
  statCards: TemplateParticipantStatCard[]
  bonusStatCards: TemplateParticipantStatCard[]
  topParticipantRows: TopTemplateParticipantDisplayRow[]
}

const emptyStats = (): TemplateParticipantStats => ({
  uniqueParticipants: 0,
  totalEntries: 0,
  totalTicketsUsed: 0,
  totalGoldenTicketsUsed: 0,
  totalWinners: 0,
  claimedWins: 0,
  unclaimedWins: 0,
})

/**
 * Aggregates draw participation stats and top participants for a lottery template.
 */
export const getTemplateParticipantSummary = (
  templateId: number,
  draws: LotteryDraw[],
  participations: LotteryParticipation[],
  topLimit = 5,
): TemplateParticipantSummary => {
  const templateDrawIds = new Set(draws.filter((draw) => draw.templateId === templateId).map((draw) => draw.id))
  const templateParticipations = participations.filter((participation) => templateDrawIds.has(participation.drawId))
  const winners = templateParticipations.filter((participation) => participation.result === 'WON')
  const claimedWins = winners.filter((participation) => participation.claimed)

  const participantMap = new Map<string, TopTemplateParticipant>()

  for (const participation of templateParticipations) {
    const existing = participantMap.get(participation.accountId)
    const tickets = participation.ticketsUsed + participation.goldenTicketsUsed
    const wins = participation.result === 'WON' ? 1 : 0

    if (existing) {
      existing.entries += 1
      existing.tickets += tickets
      existing.wins += wins
    } else {
      participantMap.set(participation.accountId, {
        accountId: participation.accountId,
        email: participation.email,
        entries: 1,
        tickets,
        wins,
      })
    }
  }

  return {
    hasDraws: templateDrawIds.size > 0,
    stats: {
      ...emptyStats(),
      uniqueParticipants: participantMap.size,
      totalEntries: templateParticipations.length,
      totalTicketsUsed: templateParticipations.reduce((sum, p) => sum + p.ticketsUsed, 0),
      totalGoldenTicketsUsed: templateParticipations.reduce((sum, p) => sum + p.goldenTicketsUsed, 0),
      totalWinners: winners.length,
      claimedWins: claimedWins.length,
      unclaimedWins: winners.length - claimedWins.length,
    },
    topParticipants: Array.from(participantMap.values())
      .sort((a, b) => b.tickets - a.tickets)
      .slice(0, topLimit),
  }
}

/**
 * Builds display-ready cards and rows for the lottery participant section.
 */
export const getTemplateParticipantDisplayModel = (
  summary: TemplateParticipantSummary,
): TemplateParticipantDisplayModel => ({
  statCards: [
    {
      key: 'uniqueParticipants',
      label: 'Unique Players',
      value: summary.stats.uniqueParticipants.toLocaleString(),
      className: 'bg-bo-blue-50 rounded-lg p-4',
      valueClassName: 'text-2xl font-bold text-bo-primary',
    },
    {
      key: 'totalEntries',
      label: 'Total Entries',
      value: summary.stats.totalEntries.toLocaleString(),
      className: 'bg-bo-gray-50 rounded-lg p-4',
      valueClassName: 'text-2xl font-bold text-bo-text-primary',
    },
    {
      key: 'totalTicketsUsed',
      label: 'Tickets Used',
      value: summary.stats.totalTicketsUsed.toLocaleString(),
      className: 'bg-bo-amber-500/10 rounded-lg p-4',
      valueClassName: 'text-2xl font-bold text-bo-amber-500',
    },
    {
      key: 'totalWinners',
      label: 'Total Winners',
      value: summary.stats.totalWinners.toLocaleString(),
      className: 'bg-bo-success/10 rounded-lg p-4',
      valueClassName: 'text-2xl font-bold text-bo-success',
    },
  ],
  bonusStatCards:
    summary.stats.totalGoldenTicketsUsed > 0
      ? [
          {
            key: 'totalGoldenTicketsUsed',
            label: 'Golden Tickets Used',
            value: summary.stats.totalGoldenTicketsUsed.toLocaleString(),
            className: 'bg-bo-amber-500/10 rounded-lg p-4',
            valueClassName: 'text-xl font-bold text-bo-amber-500',
          },
          {
            key: 'claimedWins',
            label: 'Claimed / Total Wins',
            value: `${String(summary.stats.claimedWins)} / ${String(summary.stats.totalWinners)}`,
            className: 'bg-bo-primary/10 rounded-lg p-4',
            valueClassName: 'text-xl font-bold text-bo-primary',
          },
        ]
      : [],
  topParticipantRows: summary.topParticipants.map((participant, index) => ({
    rank: String(index + 1),
    accountId: participant.accountId,
    email: participant.email,
    entries: String(participant.entries),
    tickets: participant.tickets.toLocaleString(),
    wins: String(participant.wins),
    winsClassName: participant.wins > 0 ? 'text-bo-success font-medium' : 'text-bo-text-muted',
  })),
})
