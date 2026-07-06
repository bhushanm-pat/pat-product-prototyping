import { describe, expect, it } from 'vitest'
import { lotteryDraws } from '@/backoffice/data'
import type { LotteryDraw, LotteryParticipation, LotteryPrizeBucket } from '@/backoffice/data/games/lotteryTypes'
import {
  getDrawDetailSummary,
  getDrawPrizeBucketRows,
  getDrawWinnerRows,
  getDrawWinners,
  getPrizeRankRange,
  getRewardBadgeDisplay,
} from '@/backoffice/components/pages/lotteries/drawDetailViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const makeDraw = (overrides: Partial<LotteryDraw> = {}): LotteryDraw => ({
  ...first(lotteryDraws, 'lotteryDraw'),
  id: 77,
  drawAt: '2026-06-07T12:00:00.000Z',
  totalParticipants: 12,
  totalTicketsEntered: 1234,
  winnersCount: 2,
  ...overrides,
})

const makeParticipation = (overrides: Partial<LotteryParticipation> = {}): LotteryParticipation => ({
  id: 1,
  code: 'participation-1',
  drawId: 77,
  drawCode: 'draw-77',
  accountId: 'acct-1',
  email: 'player@example.com',
  ticketsUsed: 10,
  goldenTicketsUsed: 2,
  result: 'WON',
  position: 1,
  prizeBucketCode: 'bucket-1',
  rewardsGranted: [{ type: 'gc_coin', amount: 2500 }],
  claimed: true,
  claimedAt: '2026-06-07T13:00:00.000Z',
  expiresAt: '2026-06-08T13:00:00.000Z',
  createdAt: '2026-06-07T12:00:00.000Z',
  ...overrides,
})

const makeBucket = (overrides: Partial<LotteryPrizeBucket> = {}): LotteryPrizeBucket => ({
  id: 1,
  code: 'bucket-1',
  drawId: 77,
  drawCode: 'draw-77',
  positionFrom: 1,
  positionTo: 1,
  displayName: 'First place',
  rewards: [{ type: 'gc_coin', amount: 2500 }],
  sortOrder: 1,
  createdAt: '2026-06-07T12:00:00.000Z',
  modifiedAt: '2026-06-07T12:00:00.000Z',
  ...overrides,
})

describe('drawDetailViewModel', () => {
  it('builds draw summary display values', () => {
    const draw = makeDraw()

    expect(getDrawDetailSummary(draw)).toEqual({
      drawAt: new Date(draw.drawAt).toLocaleString(),
      totalParticipants: '12',
      totalTicketsEntered: '1,234',
      totalWinners: '2',
    })
  })

  it('filters winning participations for a selected draw', () => {
    const winners = getDrawWinners(77, [
      makeParticipation({ id: 1, drawId: 77, result: 'WON' }),
      makeParticipation({ id: 2, drawId: 77, result: 'LOST' }),
      makeParticipation({ id: 3, drawId: 88, result: 'WON' }),
    ])

    expect(winners).toEqual([makeParticipation({ id: 1, drawId: 77, result: 'WON' })])
  })

  it('formats prize rank ranges with ordinal suffixes', () => {
    expect({
      first: getPrizeRankRange({ positionFrom: 1, positionTo: 1 }),
      secondToFifth: getPrizeRankRange({ positionFrom: 2, positionTo: 5 }),
      eleventhToThirteenth: getPrizeRankRange({ positionFrom: 11, positionTo: 13 }),
      twentyFirst: getPrizeRankRange({ positionFrom: 21, positionTo: 21 }),
    }).toEqual({
      first: '1st place',
      secondToFifth: '2nd - 5th place',
      eleventhToThirteenth: '11th - 13th place',
      twentyFirst: '21st place',
    })
  })

  it('keeps reward badge display parity with the existing draw table', () => {
    expect({
      scCoin: getRewardBadgeDisplay({ type: 'sc_coin', amount: 1500 }),
      gcCoin: getRewardBadgeDisplay({ type: 'gc_coin', amount: 2500 }),
      freeSpin: getRewardBadgeDisplay({
        type: 'free_spin',
        gameCode: 'slot-1',
        bonusCodePrefix: 'BONUS',
        count: 10,
        betValue: 0.1,
      }),
      lotteryTicket: getRewardBadgeDisplay({ type: 'lottery_ticket', lotteryCode: 'daily', regularTickets: 3 }),
      unsupported: getRewardBadgeDisplay({ type: 'purchase_offer', offerCode: 'WIN50', discountPercentage: 50 }),
    }).toEqual({
      scCoin: { label: '1,500 SC', variant: 'success' },
      gcCoin: { label: '2,500 GC', variant: 'warning' },
      freeSpin: { label: '10 FS (slot-1)', variant: 'default' },
      lotteryTicket: { label: '3 Tickets', variant: 'info' },
      unsupported: { label: 'Unknown', variant: 'secondary' },
    })
  })

  it('builds prize bucket rows', () => {
    expect(
      getDrawPrizeBucketRows([
        makeBucket({
          positionFrom: 2,
          positionTo: 3,
          displayName: 'Runner up',
          rewards: [{ type: 'sc_coin', amount: 7 }],
        }),
      ]),
    ).toEqual([
      {
        id: 1,
        rankRange: '2nd - 3rd place',
        displayName: 'Runner up',
        rewards: [{ label: '7 SC', variant: 'success' }],
      },
    ])
  })

  it('builds winner rows with total tickets, reward text, and claim labels', () => {
    expect(
      getDrawWinnerRows([
        makeParticipation({
          id: 1,
          ticketsUsed: 10,
          goldenTicketsUsed: 2,
          rewardsGranted: [
            { type: 'sc_coin', amount: 7 },
            { type: 'purchase_offer', offerCode: 'WIN50', discountPercentage: 50 },
          ],
          claimed: true,
        }),
        makeParticipation({
          id: 2,
          accountId: 'acct-2',
          position: null,
          ticketsUsed: 4,
          goldenTicketsUsed: 0,
          rewardsGranted: null,
          claimed: false,
        }),
      ]),
    ).toEqual([
      {
        id: 1,
        accountId: 'acct-1',
        rankLabel: '#1',
        totalTickets: '12',
        rewardText: '7 SC, 50% Off (WIN50)',
        claimedLabel: 'Yes',
        claimedClassName: 'text-bo-success font-medium',
      },
      {
        id: 2,
        accountId: 'acct-2',
        rankLabel: '-',
        totalTickets: '4',
        rewardText: null,
        claimedLabel: 'No',
        claimedClassName: 'text-bo-text-muted',
      },
    ])
  })
})
