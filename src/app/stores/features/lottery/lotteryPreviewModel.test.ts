import { describe, expect, it } from 'vitest'
import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import type { LotteryConfig, QualificationPeriod, TicketBalance } from '@/app/types/lottery'
import {
  buildActivePreviewPatch,
  buildClaimPreviewPatch,
  buildDrawPreviewPatch,
  buildFailPreviewPatch,
  buildWinPreviewPatch,
} from './lotteryPreviewModel'

const nowMs = Date.UTC(2026, 6, 5, 12, 30)

const currentPeriod: QualificationPeriod = {
  id: 'period-preview',
  startTime: nowMs - 300000,
  endTime: nowMs + 300000,
}

const tickets: TicketBalance = {
  regularTickets: 7,
  goldenTickets: 2,
  sessionTickets: 7,
  goldenProgress: 0.4,
  progressToNextTicket: 0,
}

function createTickets(overrides: Partial<TicketBalance> = {}): TicketBalance {
  return { ...tickets, ...overrides }
}

describe('lotteryPreviewModel', () => {
  it('builds the active preview patch without draw state', () => {
    expect(buildActivePreviewPatch()).toEqual({
      forceWinPosition: null,
      forceLose: false,
      isAnimationSkipped: false,
      pendingDraw: null,
      isViewingDraw: false,
      drawAnimationPhase: 'idle',
    })
  })

  it('builds the draw preview patch with ticket fallback', () => {
    const patch = buildDrawPreviewPatch({
      config: DEFAULT_LOTTERY_CONFIG,
      tickets: createTickets({ regularTickets: 0 }),
      currentPeriod,
      nowMs,
    })

    expect(patch).toMatchObject({
      forceWinPosition: null,
      forceLose: false,
      isAnimationSkipped: false,
      isViewingDraw: true,
      drawAnimationPhase: 'animating',
    })
    expect(patch?.pendingDraw).toMatchObject({
      periodId: currentPeriod.id,
      drawTime: nowMs,
      ticketsUsed: 10,
      goldenTicketsUsed: 2,
    })
  })

  it('returns null for draw preview without a current period', () => {
    expect(
      buildDrawPreviewPatch({
        config: DEFAULT_LOTTERY_CONFIG,
        tickets,
        currentPeriod: null,
        nowMs,
      }),
    ).toBeNull()
  })

  it('builds the winning result preview patch from the first winner', () => {
    const patch = buildWinPreviewPatch({
      config: DEFAULT_LOTTERY_CONFIG,
      tickets,
      currentPeriod,
      nowMs,
      ticketCount: 12,
    })

    expect(patch).toMatchObject({
      forceWinPosition: null,
      forceLose: false,
      isAnimationSkipped: true,
      isViewingDraw: true,
      drawAnimationPhase: 'results',
    })
    expect(patch?.pendingDraw?.result).toEqual({
      type: 'won',
      position: 1,
      amount: 20000,
      scAmount: 200,
      freeSpins: 10,
    })
    expect(patch?.pendingDraw?.ticketsUsed).toBe(12)
  })

  it('returns null for win preview without a current period', () => {
    expect(
      buildWinPreviewPatch({
        config: DEFAULT_LOTTERY_CONFIG,
        tickets,
        currentPeriod: null,
        nowMs,
        ticketCount: 10,
      }),
    ).toBeNull()
  })

  it('returns null when the winning preview draw cannot be created', () => {
    const configWithoutWinners: LotteryConfig = { ...DEFAULT_LOTTERY_CONFIG, prizeDistribution: [] }

    expect(
      buildWinPreviewPatch({
        config: configWithoutWinners,
        tickets,
        currentPeriod,
        nowMs,
        ticketCount: 10,
      }),
    ).toBeNull()
  })

  it('builds the failing result preview patch', () => {
    const patch = buildFailPreviewPatch({
      config: DEFAULT_LOTTERY_CONFIG,
      tickets,
      currentPeriod,
      nowMs,
      ticketCount: 9,
    })

    expect(patch).toMatchObject({
      forceWinPosition: null,
      forceLose: false,
      isAnimationSkipped: true,
      isViewingDraw: true,
      drawAnimationPhase: 'results',
    })
    expect(patch?.pendingDraw).toMatchObject({
      periodId: currentPeriod.id,
      drawTime: nowMs,
      result: { type: 'lost', ticketsUsed: 9 },
      ticketsUsed: 9,
      goldenTicketsUsed: 2,
    })
  })

  it('builds claim reward preview with fallback period and deterministic expiration', () => {
    const patch = buildClaimPreviewPatch({
      config: DEFAULT_LOTTERY_CONFIG,
      currentPeriod: null,
      nowMs,
    })

    expect(patch).toMatchObject({
      forceWinPosition: null,
      forceLose: false,
      isAnimationSkipped: false,
      pendingDraw: null,
      isViewingDraw: false,
      drawAnimationPhase: 'idle',
    })
    expect(patch.unclaimedReward).toEqual({
      periodId: 'demo-period',
      drawTime: nowMs - 60000,
      result: { type: 'won', position: 1, amount: 20000, scAmount: 200, freeSpins: 10 },
      expirationTime: nowMs + DEFAULT_LOTTERY_CONFIG.claimExpirationMinutes * 60 * 1000,
      currency: 'GC',
    })
  })
})
