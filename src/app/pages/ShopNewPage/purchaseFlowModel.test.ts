import { describe, expect, it } from 'vitest'

import {
  POST_PURCHASE_TOP_UP_ID,
  createPostPurchaseTopUpOffer,
  hasRewardStageAfter,
  nextRewardStage,
  rewardStageApplies,
  toCheckoutOffer,
} from '@/app/pages/ShopNewPage/purchaseFlowModel'
import type { CardPackConfig, ShopNewOffer, WheelReward } from '@/app/types/shopNew'

const CARD_PACK: CardPackConfig = { rarity: 'rare', cardCount: 3, guaranteedRarity: 'rare' }

const WHEEL_REWARD: WheelReward = {
  type: 'gc',
  amount: 5_000,
  label: '+5,000 Gold Coins',
  probability: 1,
  color: 'oklch(0.7 0.1 60)',
}

function makeOffer(overrides: Partial<ShopNewOffer> = {}): ShopNewOffer {
  return {
    id: 'offer-test',
    tier: 'standard',
    title: 'Test Bundle',
    price: 9.99,
    oldPrice: 12.99,
    currency: 'USD',
    goldCoins: 1_500_000,
    sweepstakeCoins: 10,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    coinImageLevel: 3,
    bonusPercentage: 0,
    valuePerDollar: 10_000,
    compositionType: 'gc_sc',
    gridPosition: 1,
    ...overrides,
  }
}

describe('purchaseFlowModel', () => {
  it('converts a shop offer into the shared checkout dialog shape', () => {
    expect(toCheckoutOffer(makeOffer({ freeSpins: 0 }))).toEqual({
      title: 'Buy 1,500,000 Gold Coins',
      gcAmount: 1_500_000,
      scAmount: 10,
      freeSpins: undefined,
      price: 9.99,
      currency: 'USD',
      oldPrice: 12.99,
    })

    expect(toCheckoutOffer(makeOffer({ freeSpins: 20 })).freeSpins).toBe(20)
  })

  it('creates the post-purchase top-up offer from the last purchased currency and GC amount', () => {
    expect(createPostPurchaseTopUpOffer(makeOffer({ goldCoins: 250_000, currency: 'CAD' }))).toMatchObject({
      id: POST_PURCHASE_TOP_UP_ID,
      title: 'Play On Top-Up',
      currency: 'CAD',
      price: 2.99,
      goldCoins: 1_000_000,
      sweepstakeCoins: 0,
      freeSpins: 0,
      cardPacks: [],
      hasWheel: false,
      compositionType: 'gc_only',
    })

    expect(createPostPurchaseTopUpOffer(makeOffer({ goldCoins: 10_000_000 })).goldCoins).toBe(2_000_000)
  })

  it('recognizes only applicable wheel and card reward stages', () => {
    expect(rewardStageApplies('success', makeOffer())).toBe(true)
    expect(rewardStageApplies('wheel', makeOffer({ hasWheel: true, wheelRewards: [] }))).toBe(false)
    expect(rewardStageApplies('wheel', makeOffer({ hasWheel: false, wheelRewards: [WHEEL_REWARD] }))).toBe(false)
    expect(rewardStageApplies('wheel', makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD] }))).toBe(true)
    expect(rewardStageApplies('cards', makeOffer({ cardPacks: [] }))).toBe(false)
    expect(rewardStageApplies('cards', makeOffer({ cardPacks: [CARD_PACK] }))).toBe(true)
  })

  it('walks to the next applicable reward stage in display order', () => {
    expect(nextRewardStage('success', makeOffer())).toBeNull()
    expect(nextRewardStage('success', makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD] }))).toBe('wheel')
    expect(nextRewardStage('success', makeOffer({ cardPacks: [CARD_PACK] }))).toBe('cards')
    expect(nextRewardStage('wheel', makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD] }))).toBeNull()
    expect(
      nextRewardStage('wheel', makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD], cardPacks: [CARD_PACK] })),
    ).toBe('cards')
  })

  it('reports whether a later reward stage remains', () => {
    expect(hasRewardStageAfter('success', makeOffer())).toBe(false)
    expect(hasRewardStageAfter('success', makeOffer({ cardPacks: [CARD_PACK] }))).toBe(true)
    expect(hasRewardStageAfter('wheel', makeOffer({ cardPacks: [CARD_PACK] }))).toBe(true)
    expect(hasRewardStageAfter('cards', makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD] }))).toBe(false)
  })
})
