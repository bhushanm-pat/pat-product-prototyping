import { describe, expect, it } from 'vitest'

import type { PendingDraw, TicketBalance } from '@/app/types/lottery'
import {
  generateDrawTargetResult,
  getLotteryButtonText,
  getLotteryDisplayPrizeAmount,
  getLotteryDisplayTicketCounts,
  getLotterySecondaryPrizeText,
  getLotteryViewerMode,
  getLotteryViewerWinners,
} from './figmaLotteryDialogModel'

const ZERO_RNG = () => 0

describe('figmaLotteryDialogModel', () => {
  it('maps podium wins to matching reel icons', () => {
    expect(generateDrawTargetResult('won', 1, ZERO_RNG)).toEqual(['first', 'first', 'first'])
    expect(generateDrawTargetResult('won', 2, ZERO_RNG)).toEqual(['second', 'second', 'second'])
    expect(generateDrawTargetResult('won', 3, ZERO_RNG)).toEqual(['third', 'third', 'third'])
    expect(generateDrawTargetResult('won', 4, ZERO_RNG)).toEqual(['default', 'default', 'default'])
  })

  it('creates deterministic near-miss draw targets for non-winners', () => {
    expect(generateDrawTargetResult('lost', undefined, ZERO_RNG)).toEqual(['default', 'default', 'first'])
  })

  it('returns primary CTA text for each lottery mode', () => {
    expect(getLotteryButtonText('active')).toBe('PLAY NOW')
    expect(getLotteryButtonText('win')).toBe('CLAIM PRIZE')
    expect(getLotteryButtonText('fail')).toBe('TRY AGAIN')
    expect(getLotteryButtonText('draw')).toBe('PLAY NOW')
  })

  it('maps draw viewing phase to viewer mode', () => {
    expect(getLotteryViewerMode(false, 'idle', undefined)).toBe('active')
    expect(getLotteryViewerMode(true, 'animating', undefined)).toBe('draw')
    expect(getLotteryViewerMode(true, 'results', 'won')).toBe('win')
    expect(getLotteryViewerMode(true, 'results', 'lost')).toBe('fail')
  })

  it('maps store winners and falls back to demo podium rows', () => {
    expect(getLotteryViewerWinners(undefined).map((winner) => winner.displayName)).toEqual([
      'Maria L.',
      'John S.',
      'Sarah K.',
    ])
    expect(
      getLotteryViewerWinners([
        {
          position: 2,
          displayName: 'Demo Winner',
          amount: 100,
          scAmount: 10,
          freeSpins: 5,
          isCurrentUser: true,
        },
      ]),
    ).toEqual([
      {
        position: 2,
        displayName: 'Demo Winner',
        amount: 100,
        scAmount: 10,
        freeSpins: 5,
        isCurrentUser: true,
      },
    ])
  })

  it('selects displayed prize and secondary prize copy by mode', () => {
    const pendingDraw = createPendingDraw()

    expect(getLotteryDisplayPrizeAmount({ mode: 'active', pendingDraw: undefined, defaultPrizePool: 9000 })).toBe(9000)
    expect(getLotteryDisplayPrizeAmount({ mode: 'draw', pendingDraw, defaultPrizePool: 9000 })).toBe(5000)
    expect(getLotteryDisplayPrizeAmount({ mode: 'win', pendingDraw, defaultPrizePool: 9000 })).toBe(300)
    expect(getLotteryDisplayPrizeAmount({ mode: 'fail', pendingDraw, defaultPrizePool: 9000 })).toBe(0)
    expect(getLotterySecondaryPrizeText({ mode: 'fail', scPrizePool: 250, freeSpinsPerWinner: 8 })).toBe(
      'Better Luck Next Time',
    )
    expect(getLotterySecondaryPrizeText({ mode: 'active', scPrizePool: 2500, freeSpinsPerWinner: 8 })).toBe(
      'FREE SC 2.5k + 8 Free Spins',
    )
  })

  it('shows historical draw tickets only while viewing draw modes', () => {
    const pendingDraw = createPendingDraw()
    const ticketBalance: TicketBalance = {
      regularTickets: 11,
      goldenTickets: 2,
      sessionTickets: 3,
      goldenProgress: 0.4,
      progressToNextTicket: 0.2,
    }

    expect(getLotteryDisplayTicketCounts({ mode: 'active', pendingDraw, ticketBalance })).toEqual({
      regularTickets: 11,
      goldenTickets: 2,
    })
    expect(getLotteryDisplayTicketCounts({ mode: 'win', pendingDraw, ticketBalance })).toEqual({
      regularTickets: 7,
      goldenTickets: 1,
    })
  })
})

function createPendingDraw(): PendingDraw {
  return {
    periodId: 'period-1',
    drawTime: 1000,
    result: { type: 'won', position: 1, amount: 300, scAmount: 30, freeSpins: 4 },
    winners: [],
    prizePool: 5000,
    scPrizePool: 250,
    freeSpinsPerWinner: 8,
    currency: 'GC',
    ticketsUsed: 7,
    goldenTicketsUsed: 1,
  }
}
