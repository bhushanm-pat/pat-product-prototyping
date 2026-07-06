import { describe, expect, it } from 'vitest'
import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import type { PendingDraw, TicketBalance, Winner } from '@/app/types/lottery'
import {
  buildDrawFromState,
  createClaimPreviewReward,
  createCurrentPeriod,
  createHistoryEntry,
  createPreviewDraw,
  createUnclaimedReward,
  createWonPreviewDraw,
} from './lotteryDrawModel'

const drawTime = Date.UTC(2026, 6, 5, 12, 30)

const tickets: TicketBalance = {
  regularTickets: 7,
  goldenTickets: 2,
  sessionTickets: 7,
  goldenProgress: 0.4,
  progressToNextTicket: 0,
}

const winningResult = {
  type: 'won',
  position: 1,
  amount: 20000,
  scAmount: 200,
  freeSpins: 10,
} as const

const winners: Winner[] = [
  {
    position: 1,
    displayName: 'You',
    amount: 20000,
    scAmount: 200,
    freeSpins: 10,
    isCurrentUser: true,
  },
]

function createPendingDraw(overrides: Partial<PendingDraw> = {}): PendingDraw {
  return {
    periodId: 'period-test',
    drawTime,
    result: winningResult,
    winners,
    prizePool: DEFAULT_LOTTERY_CONFIG.defaultPrizePool,
    scPrizePool: DEFAULT_LOTTERY_CONFIG.scPrizePool,
    freeSpinsPerWinner: DEFAULT_LOTTERY_CONFIG.freeSpinsPerWinner,
    currency: 'GC',
    ticketsUsed: tickets.regularTickets,
    goldenTicketsUsed: tickets.goldenTickets,
    ...overrides,
  }
}

describe('lotteryDrawModel', () => {
  it('creates a current period from explicit time and ID inputs', () => {
    const nowMs = DEFAULT_LOTTERY_CONFIG.periodMinutes * 60 * 1000 * 3 + 1234

    expect(createCurrentPeriod(DEFAULT_LOTTERY_CONFIG, 'period-explicit', nowMs)).toEqual({
      id: 'period-explicit',
      startTime: 1800000,
      endTime: 2400000,
    })
  })

  it('builds a pending period draw with regular and golden ticket math preserved', () => {
    const draw = buildDrawFromState(
      {
        config: DEFAULT_LOTTERY_CONFIG,
        tickets,
        forceWinPosition: null,
        forceLose: true,
      },
      drawTime,
      'period-built',
    )

    expect(draw.totalTicketsForDraw).toBe(9)
    expect(draw.userResult).toEqual({ type: 'lost', ticketsUsed: 9 })
    expect(draw.pendingDraw).toMatchObject({
      periodId: 'period-built',
      drawTime,
      result: { type: 'lost', ticketsUsed: 9 },
      prizePool: DEFAULT_LOTTERY_CONFIG.defaultPrizePool,
      scPrizePool: DEFAULT_LOTTERY_CONFIG.scPrizePool,
      freeSpinsPerWinner: DEFAULT_LOTTERY_CONFIG.freeSpinsPerWinner,
      currency: 'GC',
      ticketsUsed: 7,
      goldenTicketsUsed: 2,
    })
    expect(draw.pendingDraw.winners).toHaveLength(DEFAULT_LOTTERY_CONFIG.prizeDistribution.length)
  })

  it('creates draw history entries from pending draws without changing result shape', () => {
    const pendingDraw = createPendingDraw()

    expect(createHistoryEntry(pendingDraw)).toEqual({
      periodId: pendingDraw.periodId,
      drawTime: pendingDraw.drawTime,
      prizePool: pendingDraw.prizePool,
      scPrizePool: pendingDraw.scPrizePool,
      freeSpinsPerWinner: pendingDraw.freeSpinsPerWinner,
      currency: pendingDraw.currency,
      userTickets: pendingDraw.ticketsUsed,
      userGoldenTickets: pendingDraw.goldenTicketsUsed,
      result: pendingDraw.result,
      winners: pendingDraw.winners,
    })
  })

  it('creates unclaimed rewards with deterministic claim expiration', () => {
    const pendingDraw = createPendingDraw()
    const nowMs = Date.UTC(2026, 6, 5, 13)

    expect(createUnclaimedReward(pendingDraw, winningResult, 30, nowMs)).toEqual({
      periodId: pendingDraw.periodId,
      drawTime: pendingDraw.drawTime,
      result: winningResult,
      expirationTime: nowMs + 30 * 60 * 1000,
      currency: 'GC',
    })
  })

  it('creates fail preview draws with preview ticket result semantics', () => {
    const previewDraw = createPreviewDraw({
      config: DEFAULT_LOTTERY_CONFIG,
      tickets,
      periodId: 'period-preview',
      drawTime,
      ticketCount: 10,
      forceWinPosition: null,
      forceLose: true,
    })

    expect(previewDraw).toMatchObject({
      periodId: 'period-preview',
      drawTime,
      result: { type: 'lost', ticketsUsed: 10 },
      ticketsUsed: 10,
      goldenTicketsUsed: 2,
    })
  })

  it('creates the won preview result from the first generated winner', () => {
    const previewDraw = createWonPreviewDraw({
      config: DEFAULT_LOTTERY_CONFIG,
      tickets,
      periodId: 'period-win-preview',
      drawTime,
      ticketCount: 10,
    })

    if (!previewDraw) throw new Error('Expected won preview draw')

    expect(previewDraw.result).toEqual(winningResult)
    expect(previewDraw.ticketsUsed).toBe(10)
    expect(previewDraw.goldenTicketsUsed).toBe(2)
    expect(previewDraw.winners[0]).toMatchObject({
      displayName: 'You',
      isCurrentUser: true,
      location: undefined,
    })
  })

  it('creates the claim preview reward with matching result and expiration', () => {
    const nowMs = Date.UTC(2026, 6, 5, 14)

    expect(
      createClaimPreviewReward({
        config: DEFAULT_LOTTERY_CONFIG,
        periodId: 'period-claim-preview',
        nowMs,
      }),
    ).toEqual({
      periodId: 'period-claim-preview',
      drawTime: nowMs - 60000,
      result: winningResult,
      expirationTime: nowMs + DEFAULT_LOTTERY_CONFIG.claimExpirationMinutes * 60 * 1000,
      currency: 'GC',
    })
  })
})
