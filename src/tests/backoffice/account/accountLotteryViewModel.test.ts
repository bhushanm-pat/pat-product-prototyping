import { describe, expect, it } from 'vitest'
import { lotteries, lotteryDraws, participantLotteryAssignments } from '@/backoffice/data'
import type {
  Lottery,
  LotteryDraw,
  ParticipantDrawData,
  ParticipantLotteryAssignment,
} from '@/backoffice/data/games/lotteryTypes'
import {
  filterLotteryAssignments,
  filterUserLotteryDraws,
  getLotteryAssignmentRows,
  getLotteryDrawRows,
  formatTotalWins,
  getEnrichedAssignments,
  getUserLotteryDraws,
  mapLotteryStatus,
} from '@/backoffice/components/pages/account/accountLotteryViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseLottery = first(lotteries, 'lottery')
const baseDraw = first(lotteryDraws, 'lotteryDraw')
const baseAssignment = first(participantLotteryAssignments, 'participantLotteryAssignment')

const makeLottery = (overrides: Partial<Lottery>): Lottery => ({
  ...baseLottery,
  id: overrides.id ?? baseLottery.id,
  code: overrides.code ?? baseLottery.code,
  name: overrides.name ?? baseLottery.name,
  displayName: overrides.displayName ?? baseLottery.displayName,
  status: overrides.status ?? baseLottery.status,
  startAt: overrides.startAt ?? baseLottery.startAt,
  endAt: overrides.endAt ?? baseLottery.endAt,
})

const makeDraw = (overrides: Partial<LotteryDraw>): LotteryDraw => ({
  ...baseDraw,
  id: overrides.id ?? baseDraw.id,
  templateId: overrides.templateId ?? baseDraw.templateId,
  drawNumber: overrides.drawNumber ?? baseDraw.drawNumber,
  drawAt: overrides.drawAt ?? baseDraw.drawAt,
  status: overrides.status ?? baseDraw.status,
})

const makeAssignment = (overrides: Partial<ParticipantLotteryAssignment>): ParticipantLotteryAssignment => ({
  ...baseAssignment,
  accountId: overrides.accountId ?? baseAssignment.accountId,
  lotteryId: overrides.lotteryId ?? baseAssignment.lotteryId,
  lotteryCode: overrides.lotteryCode ?? baseAssignment.lotteryCode,
  lotteryName: overrides.lotteryName ?? baseAssignment.lotteryName,
  drawsParticipated: overrides.drawsParticipated ?? baseAssignment.drawsParticipated,
  ticketsEarned: overrides.ticketsEarned ?? baseAssignment.ticketsEarned,
  goldenTicketsEarned: overrides.goldenTicketsEarned ?? baseAssignment.goldenTicketsEarned,
  drawsWon: overrides.drawsWon ?? baseAssignment.drawsWon,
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

describe('accountLotteryViewModel', () => {
  it('maps and filters account lottery assignments from supplied fixtures', () => {
    const active = makeLottery({
      id: 10,
      displayName: 'Active Jackpot',
      status: 'active',
      startAt: '2024-01-01T00:00:00Z',
    })
    const upcoming = makeLottery({
      id: 20,
      displayName: 'Future Draw',
      status: 'active',
      startAt: '2025-01-01T00:00:00Z',
    })
    const ended = makeLottery({ id: 30, displayName: 'Past Draw', status: 'ended' })
    const assignments = [
      makeAssignment({ accountId: 'ACC-TEST', lotteryId: 10, lotteryName: 'Active Jackpot', drawsWon: 3 }),
      makeAssignment({ accountId: 'ACC-TEST', lotteryId: 20, lotteryName: 'Future Draw', drawsWon: 0 }),
      makeAssignment({ accountId: 'ACC-OTHER', lotteryId: 30, lotteryName: 'Past Draw', drawsWon: 1 }),
    ]

    const enriched = getEnrichedAssignments('ACC-TEST', [active, upcoming, ended], assignments)

    expect(enriched.map((assignment) => assignment.lotteryId)).toEqual([10, 20])
    expect(formatTotalWins(enriched[0]?.totalWins ?? { sc: 0, gc: 0, fs: 0, rr: 0, xp: 0, offers: 0 })).toBe(
      'SC: 4,500 | GC: 15,000 | FS: 30',
    )
    expect(mapLotteryStatus(upcoming, new Date('2024-06-01T00:00:00Z'))).toBe('Upcoming')
    expect(
      filterLotteryAssignments(enriched, [active, upcoming, ended], {
        searchName: 'future',
        status: 'upcoming',
        now: new Date('2024-06-01T00:00:00Z'),
      }).map((assignment) => assignment.lotteryId),
    ).toEqual([20])
  })

  it('returns only selected-lottery draw data when account has multiple lottery draws', () => {
    const firstLottery = makeLottery({ id: 10 })
    const secondLottery = makeLottery({ id: 20 })
    const firstDraw = makeDraw({ id: 1010, templateId: 10, drawNumber: 1 })
    const secondDraw = makeDraw({ id: 2020, templateId: 20, drawNumber: 2 })
    const drawData = [
      makeParticipantDraw({ accountId: 'ACC-TEST', drawId: 1010, drawNumber: 1, normalTicketsEarned: 5 }),
      makeParticipantDraw({ accountId: 'ACC-TEST', drawId: 2020, drawNumber: 2, normalTicketsEarned: 99 }),
    ]

    expect(
      getUserLotteryDraws({
        accountId: 'ACC-TEST',
        lotteryId: 10,
        lotteries: [firstLottery, secondLottery],
        lotteryDraws: [firstDraw, secondDraw],
        participantDrawData: drawData,
        assignments: [],
      }),
    ).toEqual([drawData[0]])
  })

  it('builds deterministic fallback draw rows from lottery draws and assignment totals', () => {
    const lottery = makeLottery({ id: 10 })
    const draws = [
      makeDraw({ id: 1001, templateId: 10, drawNumber: 1, status: 'COMPLETED' }),
      makeDraw({ id: 1002, templateId: 10, drawNumber: 2, status: 'COMPLETED' }),
      makeDraw({ id: 1003, templateId: 10, drawNumber: 3, status: 'SCHEDULED' }),
    ]
    const assignments = [
      makeAssignment({
        accountId: 'ACC-TEST',
        lotteryId: 10,
        drawsParticipated: 2,
        ticketsEarned: 5,
        goldenTicketsEarned: 1,
        drawsWon: 1,
      }),
    ]

    const input = {
      accountId: 'ACC-TEST',
      lotteryId: 10,
      lotteries: [lottery],
      lotteryDraws: draws,
      participantDrawData: [],
      assignments,
    }
    const firstResult = getUserLotteryDraws(input)
    const secondResult = getUserLotteryDraws(input)

    expect(firstResult).toEqual(secondResult)
    expect(firstResult.map((draw) => draw.drawNumber)).toEqual([3, 2, 1])
    expect(firstResult.reduce((sum, draw) => sum + draw.normalTicketsEarned, 0)).toBe(5)
    expect(firstResult.reduce((sum, draw) => sum + draw.goldenTicketsEarned, 0)).toBe(1)
    expect(firstResult.filter((draw) => draw.won)).toHaveLength(1)
  })

  it('filters draw rows by status, win state, and participation state', () => {
    const draws = [
      makeParticipantDraw({ drawId: 1, drawStatus: 'COMPLETED', participated: true, won: true }),
      makeParticipantDraw({ drawId: 2, drawStatus: 'SCHEDULED', participated: false, won: false }),
      makeParticipantDraw({ drawId: 3, drawStatus: 'COMPLETED', participated: true, won: false }),
    ]

    expect(filterUserLotteryDraws(draws, { status: 'completed', won: 'no', participated: 'yes' })).toEqual([draws[2]])
  })

  it('builds display row values for lottery assignments', () => {
    const lottery = makeLottery({
      id: 10,
      status: 'active',
      startAt: '2025-01-01T00:00:00Z',
      endAt: null,
    })
    const [row] = getLotteryAssignmentRows(
      [
        {
          ...makeAssignment({
            accountId: 'ACC-TEST',
            lotteryId: 10,
            lotteryCode: 'LT-10',
            lotteryName: 'Future Jackpot',
            drawsWon: 0,
          }),
          startAt: '2025-01-01T00:00:00Z',
          endAt: null,
          totalWins: { sc: 0, gc: 0, fs: 0, rr: 0, xp: 0, offers: 0 },
        },
      ],
      [lottery],
      new Date('2024-06-01T00:00:00Z'),
    )

    expect(row).toMatchObject({
      lotteryId: 10,
      lotteryCode: 'LT-10',
      status: { label: 'Upcoming', variant: 'info' },
      endAt: '—',
      drawsWon: '0',
      totalWins: '—',
    })
  })

  it('builds display row values for lottery draws', () => {
    const rows = getLotteryDrawRows([
      makeParticipantDraw({
        drawId: 1,
        drawNumber: 12,
        drawStatus: 'SCHEDULED',
        participated: false,
        won: false,
        claimStatus: 'N/A',
      }),
      makeParticipantDraw({
        drawId: 2,
        drawNumber: 11,
        drawStatus: 'COMPLETED',
        participated: true,
        won: true,
        prizeWon: '500 SC',
        claimStatus: 'Unclaimed',
      }),
    ])

    expect(
      rows.map((row) => ({ status: row.status.label, won: row.won, claimVariant: row.claimStatus.variant })),
    ).toEqual([
      { status: 'Upcoming', won: 'N/A', claimVariant: 'secondary' },
      { status: 'Completed', won: 'Yes', claimVariant: 'warning' },
    ])
    expect(rows[1]?.drawNumberLabel).toBe('#11')
    expect(rows[1]?.prizeWon).toBe('500 SC')
  })
})
