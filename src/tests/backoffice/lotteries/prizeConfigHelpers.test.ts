import { describe, expect, it } from 'vitest'
import type { LotteryPrizeBucket, RewardConfig } from '@/backoffice/data/games/lotteryTypes'
import {
  getDefaultPrizeReward,
  getPrizeBucketSummary,
  getPrizeReward,
  hasPrizeReward,
  togglePrizeReward,
  updatePrizeRewardField,
} from '@/backoffice/components/pages/lotteries/components/prizeConfigHelpers'

const makeBucket = (overrides: Partial<LotteryPrizeBucket> = {}): LotteryPrizeBucket => ({
  id: 1,
  code: 'bucket-1',
  drawId: 10,
  drawCode: 'draw-10',
  positionFrom: 2,
  positionTo: 5,
  displayName: 'Second through fifth',
  rewards: [],
  sortOrder: 1,
  createdAt: '2026-06-01T00:00:00.000Z',
  modifiedAt: '2026-06-01T00:00:00.000Z',
  ...overrides,
})

describe('prizeConfigHelpers', () => {
  it('builds default reward payloads for editable prize buckets', () => {
    expect({
      gcCoin: getDefaultPrizeReward('gc_coin'),
      freeSpin: getDefaultPrizeReward('free_spin'),
      lotteryTicket: getDefaultPrizeReward('lottery_ticket'),
      purchaseOffer: getDefaultPrizeReward('purchase_offer'),
    }).toEqual({
      gcCoin: { type: 'gc_coin', amount: 1000 },
      freeSpin: { type: 'free_spin', gameCode: '', bonusCodePrefix: '', count: 10, betValue: 0.1 },
      lotteryTicket: { type: 'lottery_ticket', lotteryCode: '', regularTickets: 10 },
      purchaseOffer: { type: 'purchase_offer', offerCode: '', discountPercentage: 50 },
    })
  })

  it('finds selected rewards by type', () => {
    const rewards: RewardConfig[] = [
      { type: 'gc_coin', amount: 100 },
      { type: 'sc_coin', amount: 2 },
    ]

    expect({
      hasGc: hasPrizeReward(rewards, 'gc_coin'),
      hasFreeSpin: hasPrizeReward(rewards, 'free_spin'),
      scCoin: getPrizeReward(rewards, 'sc_coin'),
      missing: getPrizeReward(rewards, 'random_reward'),
    }).toEqual({
      hasGc: true,
      hasFreeSpin: false,
      scCoin: { type: 'sc_coin', amount: 2 },
      missing: undefined,
    })
  })

  it('toggles non-exclusive rewards without disturbing existing rewards', () => {
    const rewards = togglePrizeReward([{ type: 'gc_coin', amount: 100 }], 'lottery_ticket')

    expect(rewards).toEqual([
      { type: 'gc_coin', amount: 100 },
      { type: 'lottery_ticket', lotteryCode: '', regularTickets: 10 },
    ])
  })

  it('removes an already-selected reward type', () => {
    const rewards = togglePrizeReward(
      [
        { type: 'gc_coin', amount: 100 },
        { type: 'sc_coin', amount: 2 },
      ],
      'gc_coin',
    )

    expect(rewards).toEqual([{ type: 'sc_coin', amount: 2 }])
  })

  it('enforces purchase offer exclusivity in both toggle directions', () => {
    const purchaseOnly = togglePrizeReward(
      [
        { type: 'gc_coin', amount: 100 },
        { type: 'sc_coin', amount: 2 },
      ],
      'purchase_offer',
    )
    const replacedPurchase = togglePrizeReward(
      [{ type: 'purchase_offer', offerCode: 'WIN50', discountPercentage: 20 }],
      'free_spin',
    )

    expect({
      purchaseOnly,
      replacedPurchase,
    }).toEqual({
      purchaseOnly: [{ type: 'purchase_offer', offerCode: '', discountPercentage: 50 }],
      replacedPurchase: [{ type: 'free_spin', gameCode: '', bonusCodePrefix: '', count: 10, betValue: 0.1 }],
    })
  })

  it('updates only the matching reward type field', () => {
    const rewards = updatePrizeRewardField(
      [
        { type: 'gc_coin', amount: 100 },
        { type: 'sc_coin', amount: 2 },
      ],
      'gc_coin',
      'amount',
      5000,
    )

    expect(rewards).toEqual([
      { type: 'gc_coin', amount: 5000 },
      { type: 'sc_coin', amount: 2 },
    ])
  })

  it('builds prize bucket summary display values', () => {
    expect(getPrizeBucketSummary(makeBucket(), 3)).toEqual({
      positionRange: '#2 - #5',
      totalPositions: 4,
      selectedRewards: 3,
    })
  })
})
