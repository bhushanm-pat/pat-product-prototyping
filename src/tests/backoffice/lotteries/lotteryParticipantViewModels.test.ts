import { describe, expect, it } from 'vitest'
import { lotteryDraws, lotteryParticipations, lotteryPlayers, participantLotteryAssignments } from '@/backoffice/data'
import type {
  LotteryDraw,
  LotteryPlayer,
  LotteryParticipation,
  LotteryStatus,
  ParticipantDrawData,
  ParticipantLotteryAssignment,
} from '@/backoffice/data/games/lotteryTypes'
import {
  filterParticipantDrawRows,
  filterParticipantSummaries,
  getParticipantDrawClaimStatusModel,
  getParticipantDrawDisplayRows,
  getParticipantDrawRows,
  getParticipantLotteryAssignments,
  getParticipantLotteryAssignmentRows,
  getParticipantLotteryStatusModel,
  getParticipantSearchModel,
  getParticipantSummaryRows,
  getTemplateParticipantDisplayModel,
  getTemplateParticipantSummary,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseDraw = first(lotteryDraws, 'lotteryDraw')
const basePlayer = first(lotteryPlayers, 'lotteryPlayer')
const baseParticipation = first(lotteryParticipations, 'lotteryParticipation')
const baseAssignment = first(participantLotteryAssignments, 'participantLotteryAssignment')

const makeDraw = (overrides: Partial<LotteryDraw>): LotteryDraw => ({
  ...baseDraw,
  id: overrides.id ?? baseDraw.id,
  templateId: overrides.templateId ?? baseDraw.templateId,
  drawNumber: overrides.drawNumber ?? baseDraw.drawNumber,
  status: overrides.status ?? baseDraw.status,
})

const makeParticipantDraw = (overrides: Partial<ParticipantDrawData>): ParticipantDrawData => ({
  accountId: overrides.accountId ?? 'ACC-TEST',
  drawId: overrides.drawId ?? 1,
  drawNumber: overrides.drawNumber ?? 1,
  drawAt: overrides.drawAt ?? '2024-01-01T00:00:00Z',
  drawStatus: overrides.drawStatus ?? 'COMPLETED',
  normalTicketsEarned: overrides.normalTicketsEarned ?? 0,
  goldenTicketsEarned: overrides.goldenTicketsEarned ?? 0,
  participated: overrides.participated ?? false,
  won: overrides.won ?? false,
  prizeWon: overrides.prizeWon ?? null,
  claimStatus: overrides.claimStatus ?? 'N/A',
})

const makePlayer = (overrides: Partial<LotteryPlayer>): LotteryPlayer => ({
  ...basePlayer,
  accountId: overrides.accountId ?? 'ACC-TEST',
  email: overrides.email ?? 'test@example.com',
  totalDrawsEntered: overrides.totalDrawsEntered ?? 0,
  totalWins: overrides.totalWins ?? 0,
  lastParticipation: overrides.lastParticipation ?? null,
})

const makeAssignment = (overrides: Partial<ParticipantLotteryAssignment>): ParticipantLotteryAssignment => ({
  ...baseAssignment,
  accountId: 'ACC-TEST',
  lotteryId: 1,
  lotteryCode: 'lt-test',
  lotteryName: 'Test Lottery',
  assignedAt: '2024-01-01T00:00:00Z',
  drawsParticipated: 0,
  drawsWon: 0,
  ...overrides,
})

const makeParticipation = (overrides: Partial<LotteryParticipation>): LotteryParticipation => ({
  ...baseParticipation,
  id: overrides.id ?? baseParticipation.id,
  drawId: overrides.drawId ?? baseParticipation.drawId,
  accountId: overrides.accountId ?? baseParticipation.accountId,
  email: overrides.email ?? baseParticipation.email,
  ticketsUsed: overrides.ticketsUsed ?? baseParticipation.ticketsUsed,
  goldenTicketsUsed: overrides.goldenTicketsUsed ?? baseParticipation.goldenTicketsUsed,
  result: overrides.result ?? baseParticipation.result,
  claimed: overrides.claimed ?? baseParticipation.claimed,
})

describe('lotteryParticipantViewModels', () => {
  it('builds participant search summaries and assignment index in one pass', () => {
    const players = [
      makePlayer({
        accountId: 'ACC-A',
        totalDrawsEntered: 99,
        totalWins: 9,
        lastParticipation: '2024-03-01T00:00:00Z',
      }),
      makePlayer({ accountId: 'ACC-B', totalDrawsEntered: 4, totalWins: 1 }),
    ]
    const assignments = [
      makeAssignment({ accountId: 'ACC-A', lotteryId: 10, drawsParticipated: 2, drawsWon: 1 }),
      makeAssignment({ accountId: 'ACC-A', lotteryId: 11, drawsParticipated: 3, drawsWon: 0 }),
    ]

    const model = getParticipantSearchModel(players, assignments)

    expect(model.summaries).toEqual([
      {
        accountId: 'ACC-A',
        drawsParticipated: 5,
        lotteriesAssigned: 2,
        drawsWon: 1,
        lastTicketEarned: '2024-03-01T00:00:00Z',
      },
      {
        accountId: 'ACC-B',
        drawsParticipated: 4,
        lotteriesAssigned: 0,
        drawsWon: 1,
        lastTicketEarned: null,
      },
    ])
    expect(model.assignmentsByAccount.get('ACC-A')).toHaveLength(2)
  })

  it('filters participant summaries by account, lottery, code, and assignment date', () => {
    const model = getParticipantSearchModel(
      [makePlayer({ accountId: 'ACC-A' }), makePlayer({ accountId: 'ACC-B' })],
      [
        makeAssignment({
          accountId: 'ACC-A',
          lotteryId: 10,
          lotteryCode: 'lt-daily-jackpot',
          assignedAt: '2024-01-15T00:00:00Z',
        }),
        makeAssignment({
          accountId: 'ACC-B',
          lotteryId: 20,
          lotteryCode: 'lt-weekly-mega',
          assignedAt: '2024-02-10T00:00:00Z',
        }),
      ],
    )
    const baseFilters = {
      accountId: '',
      lotteryId: '',
      lotteryCode: '',
      dateRange: { start: '', end: '' },
    }

    expect(
      filterParticipantSummaries(model, { ...baseFilters, accountId: ' acc-a ' }).map((row) => row.accountId),
    ).toEqual(['ACC-A'])
    expect(filterParticipantSummaries(model, { ...baseFilters, lotteryId: '20' }).map((row) => row.accountId)).toEqual([
      'ACC-B',
    ])
    expect(
      filterParticipantSummaries(model, { ...baseFilters, lotteryCode: 'MEGA' }).map((row) => row.accountId),
    ).toEqual(['ACC-B'])
    expect(
      filterParticipantSummaries(model, {
        ...baseFilters,
        dateRange: { start: '2024-02-01', end: '2024-02-28' },
      }).map((row) => row.accountId),
    ).toEqual(['ACC-B'])
  })

  it('filters participant summaries with one-sided assignment date ranges', () => {
    const model = getParticipantSearchModel(
      [makePlayer({ accountId: 'ACC-A' }), makePlayer({ accountId: 'ACC-B' })],
      [
        makeAssignment({ accountId: 'ACC-A', lotteryId: 10, assignedAt: '2024-01-15T00:00:00Z' }),
        makeAssignment({ accountId: 'ACC-B', lotteryId: 20, assignedAt: '2024-02-10T00:00:00Z' }),
      ],
    )
    const baseFilters = {
      accountId: '',
      lotteryId: '',
      lotteryCode: '',
      dateRange: { start: '', end: '' },
    }

    expect(
      filterParticipantSummaries(model, { ...baseFilters, dateRange: { start: '2024-02-01', end: '' } }).map(
        (row) => row.accountId,
      ),
    ).toEqual(['ACC-B'])
    expect(
      filterParticipantSummaries(model, { ...baseFilters, dateRange: { start: '', end: '2024-01-31' } }).map(
        (row) => row.accountId,
      ),
    ).toEqual(['ACC-A'])
  })

  it('returns participant lottery assignments newest first', () => {
    const assignments = [
      makeAssignment({ accountId: 'ACC-A', lotteryId: 10, assignedAt: '2024-01-01T00:00:00Z' }),
      makeAssignment({ accountId: 'ACC-B', lotteryId: 20, assignedAt: '2024-03-01T00:00:00Z' }),
      makeAssignment({ accountId: 'ACC-A', lotteryId: 11, assignedAt: '2024-02-01T00:00:00Z' }),
    ]

    expect(getParticipantLotteryAssignments('ACC-A', assignments).map((assignment) => assignment.lotteryId)).toEqual([
      11, 10,
    ])
  })

  it('builds display rows for participant search summaries', () => {
    const lastTicketEarned = '2024-03-01T12:00:00Z'

    expect(
      getParticipantSummaryRows([
        {
          accountId: 'ACC-A',
          drawsParticipated: 5,
          lotteriesAssigned: 2,
          drawsWon: 1,
          lastTicketEarned,
        },
        {
          accountId: 'ACC-B',
          drawsParticipated: 0,
          lotteriesAssigned: 0,
          drawsWon: 0,
          lastTicketEarned: null,
        },
      ]),
    ).toEqual([
      {
        accountId: 'ACC-A',
        drawsParticipated: '5',
        lotteriesAssigned: '2',
        drawsWon: '1',
        lastTicketEarned: new Date(lastTicketEarned).toLocaleString(),
      },
      {
        accountId: 'ACC-B',
        drawsParticipated: '0',
        lotteriesAssigned: '0',
        drawsWon: '0',
        lastTicketEarned: '-',
      },
    ])
  })

  it('returns participant lottery status badge models for every status', () => {
    const expectedStatusModels: Record<LotteryStatus, ReturnType<typeof getParticipantLotteryStatusModel>> = {
      active: { label: 'Active', variant: 'success' },
      ended: { label: 'Ended', variant: 'secondary' },
      draft: { label: 'Upcoming', variant: 'info' },
      cancelled: { label: 'Cancelled', variant: 'destructive' },
    }

    for (const [status, expected] of Object.entries(expectedStatusModels) as Array<
      [LotteryStatus, ReturnType<typeof getParticipantLotteryStatusModel>]
    >) {
      expect(getParticipantLotteryStatusModel(status)).toEqual(expected)
    }
  })

  it('builds display rows for participant lottery assignments', () => {
    const assignedAt = '2024-04-10T12:00:00Z'

    expect(
      getParticipantLotteryAssignmentRows([
        makeAssignment({
          lotteryId: 55,
          lotteryCode: 'lt-spring',
          lotteryName: 'Spring Lottery',
          lotteryStatus: 'draft',
          assignedAt,
          drawsParticipated: 3,
          ticketsEarned: 12,
          goldenTicketsEarned: 2,
          drawsWon: 1,
        }),
      ]),
    ).toEqual([
      {
        lotteryIdValue: 55,
        lotteryId: '55',
        lotteryCode: 'lt-spring',
        lotteryName: 'Spring Lottery',
        status: { label: 'Upcoming', variant: 'info' },
        assignedAt: new Date(assignedAt).toLocaleString(),
        drawsParticipated: '3',
        ticketsEarned: '12',
        goldenTicketsEarned: '2',
        drawsWon: '1',
      },
    ])
  })

  it('joins template draws with participant data and defaults missing rows', () => {
    const draws = [
      makeDraw({ id: 1, templateId: 10, drawNumber: 1, status: 'COMPLETED' }),
      makeDraw({ id: 2, templateId: 10, drawNumber: 2, status: 'COLLECTING' }),
      makeDraw({ id: 3, templateId: 20, drawNumber: 3, status: 'COMPLETED' }),
    ]
    const drawData = [
      makeParticipantDraw({
        accountId: 'ACC-TEST',
        drawId: 1,
        drawNumber: 1,
        normalTicketsEarned: 7,
        participated: true,
        won: true,
        claimStatus: 'Claimed',
      }),
      makeParticipantDraw({ accountId: 'ACC-OTHER', drawId: 2, drawNumber: 2, normalTicketsEarned: 99 }),
    ]

    const rows = getParticipantDrawRows('ACC-TEST', 10, draws, drawData)

    expect(rows.map((row) => row.drawId)).toEqual([2, 1])
    expect(rows[0]).toMatchObject({ status: 'Upcoming', participated: false, claimStatus: 'N/A' })
    expect(rows[1]).toMatchObject({ status: 'Completed', participated: true, won: true, normalTicketsEarned: 7 })
  })

  it('filters participant draw rows by all controls', () => {
    const rows = getParticipantDrawRows(
      'ACC-TEST',
      10,
      [
        makeDraw({ id: 1, templateId: 10, drawNumber: 1, status: 'COMPLETED' }),
        makeDraw({ id: 2, templateId: 10, drawNumber: 2, status: 'SCHEDULED' }),
      ],
      [
        makeParticipantDraw({ accountId: 'ACC-TEST', drawId: 1, drawNumber: 1, participated: true, won: false }),
        makeParticipantDraw({ accountId: 'ACC-TEST', drawId: 2, drawNumber: 2, participated: false, won: false }),
      ],
    )

    expect(filterParticipantDrawRows(rows, { status: 'Completed', won: 'No', participated: 'Yes' })).toEqual([rows[1]])
  })

  it('returns participant draw claim-status badges with secondary fallback for unknown statuses', () => {
    expect(getParticipantDrawClaimStatusModel('Claimed')).toEqual({ label: 'Claimed', variant: 'success' })
    expect(getParticipantDrawClaimStatusModel('Unclaimed')).toEqual({ label: 'Unclaimed', variant: 'warning' })
    expect(getParticipantDrawClaimStatusModel('Expired')).toEqual({ label: 'Expired', variant: 'destructive' })
    expect(getParticipantDrawClaimStatusModel('N/A')).toEqual({ label: 'N/A', variant: 'secondary' })
    expect(getParticipantDrawClaimStatusModel('Pending Review' as ParticipantDrawData['claimStatus'])).toEqual({
      label: 'Pending Review',
      variant: 'secondary',
    })
  })

  it('builds display rows for participant draws', () => {
    const drawAt = '2024-05-10T12:00:00Z'

    expect(
      getParticipantDrawDisplayRows([
        {
          drawId: 91,
          drawNumber: 4,
          drawAt,
          status: 'Upcoming',
          normalTicketsEarned: 8,
          goldenTicketsEarned: 1,
          participated: true,
          won: false,
          prizeWon: null,
          claimStatus: 'N/A',
        },
      ]),
    ).toEqual([
      {
        drawIdValue: 91,
        drawNumber: '#4',
        drawAt: new Date(drawAt).toLocaleString(),
        status: { label: 'Upcoming', variant: 'info' },
        normalTicketsEarned: '8',
        goldenTicketsEarned: '1',
        participated: { label: 'Yes', className: 'text-bo-success font-medium' },
        won: { label: 'No', className: 'text-bo-text-muted' },
        prizeWon: '-',
        claimStatus: { label: 'N/A', variant: 'secondary' },
      },
    ])
  })

  it('aggregates template participant stats and top participants', () => {
    const draws = [
      makeDraw({ id: 1, templateId: 10 }),
      makeDraw({ id: 2, templateId: 10 }),
      makeDraw({ id: 3, templateId: 20 }),
    ]
    const participations = [
      makeParticipation({
        id: 1,
        drawId: 1,
        accountId: 'ACC-A',
        email: 'a@example.com',
        ticketsUsed: 5,
        goldenTicketsUsed: 1,
        result: 'WON',
        claimed: true,
      }),
      makeParticipation({
        id: 2,
        drawId: 2,
        accountId: 'ACC-A',
        email: 'a@example.com',
        ticketsUsed: 4,
        goldenTicketsUsed: 0,
        result: 'LOST',
      }),
      makeParticipation({
        id: 3,
        drawId: 2,
        accountId: 'ACC-B',
        email: 'b@example.com',
        ticketsUsed: 3,
        goldenTicketsUsed: 2,
        result: 'WON',
        claimed: false,
      }),
      makeParticipation({ id: 4, drawId: 3, accountId: 'ACC-C', ticketsUsed: 100, result: 'WON' }),
    ]

    expect(getTemplateParticipantSummary(999, draws, participations).hasDraws).toBe(false)

    const summary = getTemplateParticipantSummary(10, draws, participations)

    expect(summary.stats).toEqual({
      uniqueParticipants: 2,
      totalEntries: 3,
      totalTicketsUsed: 12,
      totalGoldenTicketsUsed: 3,
      totalWinners: 2,
      claimedWins: 1,
      unclaimedWins: 1,
    })
    expect(summary.topParticipants.map((participant) => participant.accountId)).toEqual(['ACC-A', 'ACC-B'])
    expect(summary.topParticipants[0]).toMatchObject({ entries: 2, tickets: 10, wins: 1 })
  })

  it('limits top template participants after sorting by tickets', () => {
    const draws = [makeDraw({ id: 1, templateId: 10 })]
    const participations = [
      makeParticipation({
        id: 1,
        drawId: 1,
        accountId: 'ACC-A',
        email: 'a@example.com',
        ticketsUsed: 10,
        goldenTicketsUsed: 0,
        result: 'LOST',
      }),
      makeParticipation({
        id: 2,
        drawId: 1,
        accountId: 'ACC-B',
        email: 'b@example.com',
        ticketsUsed: 7,
        goldenTicketsUsed: 0,
        result: 'LOST',
      }),
      makeParticipation({
        id: 3,
        drawId: 1,
        accountId: 'ACC-C',
        email: 'c@example.com',
        ticketsUsed: 3,
        goldenTicketsUsed: 0,
        result: 'LOST',
      }),
    ]

    expect(getTemplateParticipantSummary(10, draws, participations, 2).topParticipants).toMatchObject([
      { accountId: 'ACC-A', tickets: 10 },
      { accountId: 'ACC-B', tickets: 7 },
    ])
  })

  it('builds template participant display cards and rows', () => {
    const displayModel = getTemplateParticipantDisplayModel({
      hasDraws: true,
      stats: {
        uniqueParticipants: 2,
        totalEntries: 3,
        totalTicketsUsed: 1234,
        totalGoldenTicketsUsed: 5,
        totalWinners: 2,
        claimedWins: 1,
        unclaimedWins: 1,
      },
      topParticipants: [
        {
          accountId: 'ACC-A',
          email: 'a@example.com',
          entries: 2,
          tickets: 1200,
          wins: 1,
        },
        {
          accountId: 'ACC-B',
          email: 'b@example.com',
          entries: 1,
          tickets: 4,
          wins: 0,
        },
      ],
    })

    expect(displayModel).toEqual({
      statCards: [
        {
          key: 'uniqueParticipants',
          label: 'Unique Players',
          value: '2',
          className: 'bg-bo-blue-50 rounded-lg p-4',
          valueClassName: 'text-2xl font-bold text-bo-primary',
        },
        {
          key: 'totalEntries',
          label: 'Total Entries',
          value: '3',
          className: 'bg-bo-gray-50 rounded-lg p-4',
          valueClassName: 'text-2xl font-bold text-bo-text-primary',
        },
        {
          key: 'totalTicketsUsed',
          label: 'Tickets Used',
          value: '1,234',
          className: 'bg-bo-amber-500/10 rounded-lg p-4',
          valueClassName: 'text-2xl font-bold text-bo-amber-500',
        },
        {
          key: 'totalWinners',
          label: 'Total Winners',
          value: '2',
          className: 'bg-bo-success/10 rounded-lg p-4',
          valueClassName: 'text-2xl font-bold text-bo-success',
        },
      ],
      bonusStatCards: [
        {
          key: 'totalGoldenTicketsUsed',
          label: 'Golden Tickets Used',
          value: '5',
          className: 'bg-bo-amber-500/10 rounded-lg p-4',
          valueClassName: 'text-xl font-bold text-bo-amber-500',
        },
        {
          key: 'claimedWins',
          label: 'Claimed / Total Wins',
          value: '1 / 2',
          className: 'bg-bo-primary/10 rounded-lg p-4',
          valueClassName: 'text-xl font-bold text-bo-primary',
        },
      ],
      topParticipantRows: [
        {
          rank: '1',
          accountId: 'ACC-A',
          email: 'a@example.com',
          entries: '2',
          tickets: '1,200',
          wins: '1',
          winsClassName: 'text-bo-success font-medium',
        },
        {
          rank: '2',
          accountId: 'ACC-B',
          email: 'b@example.com',
          entries: '1',
          tickets: '4',
          wins: '0',
          winsClassName: 'text-bo-text-muted',
        },
      ],
    })

    expect(
      getTemplateParticipantDisplayModel({
        hasDraws: true,
        stats: {
          uniqueParticipants: 0,
          totalEntries: 0,
          totalTicketsUsed: 0,
          totalGoldenTicketsUsed: 0,
          totalWinners: 0,
          claimedWins: 0,
          unclaimedWins: 0,
        },
        topParticipants: [],
      }).bonusStatCards,
    ).toEqual([])
  })
})
