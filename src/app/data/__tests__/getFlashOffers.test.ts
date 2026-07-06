/**
 * Flash Offer Data & Utils Tests
 *
 * Tests the reward builder, offer resolution, and formatting utilities.
 */

import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import {
  resolveFlashOffer,
  resolveFlashOfferForLastPurchasePrice,
  pickRandomFlashOffer,
  buildRewards,
  PURCHASE_OFFER_TEMPLATES,
  abbreviateNumber,
  formatSCAmount,
} from '../getFlashOffers'
import type { PurchaseOfferTemplate } from '@/app/types/flash-offer'

describe('buildRewards', () => {
  it('returns 2 rewards for a basic GC+SC offer', () => {
    const template: PurchaseOfferTemplate = {
      code: 'BASIC',
      price: 4.99,
      currency: 'USD',
      gcAmount: 25_000,
      scAmount: 3,
    }
    const rewards = buildRewards(template)

    expect(rewards).toHaveLength(2)
    expect(rewards[0]).toEqual({
      type: 'gc',
      label: 'Gold Coins',
      amount: 'GC 25K',
      icon: '/assets/images/icons/goldcoins.webp',
    })
    expect(rewards[1]).toEqual({
      type: 'sc',
      label: 'Free Sweepstake Coins',
      amount: 'SC 3',
      icon: '/assets/images/icons/sc.webp',
    })
  })

  it('returns 3 rewards when offer has free spins', () => {
    const template: PurchaseOfferTemplate = {
      code: 'SPINS',
      price: 14.99,
      currency: 'USD',
      gcAmount: 75_000,
      scAmount: 8,
      tags: ['10 Free Spins'],
    }
    const rewards = buildRewards(template)

    expect(rewards).toHaveLength(3)
    expect(rewards[2]).toEqual({
      type: 'free-spins',
      label: 'Free Spins',
      amount: '10',
      icon: '/assets/images/rewards/free-spins.webp',
    })
  })

  it('returns 4 rewards when offer has free spins and random reward', () => {
    const template: PurchaseOfferTemplate = {
      code: 'FULL',
      price: 49.99,
      currency: 'USD',
      gcAmount: 200_000,
      scAmount: 20,
      tags: ['10 Free Spins'],
      externalRewardCode: 'RR_MYSTERY',
    }
    const rewards = buildRewards(template)

    expect(rewards).toHaveLength(4)
    expect(rewards.map((r) => r.type)).toEqual(['gc', 'sc', 'free-spins', 'random-reward'])
    expect(rewards[3]).toEqual({
      type: 'random-reward',
      label: 'Mystery Chest',
      amount: '1',
      icon: '/assets/images/random-rewards/wheel/present.webp',
    })
  })

  it('skips free spins when tag is absent', () => {
    const template: PurchaseOfferTemplate = {
      code: 'NO_SPINS',
      price: 4.99,
      currency: 'USD',
      gcAmount: 10_000,
      scAmount: 1,
      tags: ['some_other_tag'],
    }
    const rewards = buildRewards(template)
    expect(rewards).toHaveLength(2)
    expect(rewards.map((r) => r.type)).toEqual(['gc', 'sc'])
  })

  it('skips free spins when count is zero', () => {
    const template: PurchaseOfferTemplate = {
      code: 'ZERO_SPINS',
      price: 4.99,
      currency: 'USD',
      gcAmount: 10_000,
      scAmount: 1,
      tags: ['0 Free Spins'],
    }
    const rewards = buildRewards(template)
    expect(rewards).toHaveLength(2)
  })

  it('abbreviates large GC values', () => {
    const template: PurchaseOfferTemplate = {
      code: 'LARGE',
      price: 99.99,
      currency: 'USD',
      gcAmount: 1_000_000,
      scAmount: 100,
    }
    const rewards = buildRewards(template)
    expect(nth(rewards, 0).amount).toBe('GC 1M')
  })

  it('drops .00 from whole SC values', () => {
    const template: PurchaseOfferTemplate = {
      code: 'SC_ROUND',
      price: 9.99,
      currency: 'USD',
      gcAmount: 50_000,
      scAmount: 5,
    }
    const rewards = buildRewards(template)
    expect(nth(rewards, 1).amount).toBe('SC 5')
  })

  it('keeps SC decimals when meaningful', () => {
    const template: PurchaseOfferTemplate = {
      code: 'SC_FRAC',
      price: 9.99,
      currency: 'USD',
      gcAmount: 50_000,
      scAmount: 3.5,
    }
    const rewards = buildRewards(template)
    expect(nth(rewards, 1).amount).toBe('SC 3.50')
  })
})

describe('resolveFlashOffer', () => {
  it('returns null before the campaign start date', () => {
    expect(resolveFlashOffer(0, new Date('2026-02-28T23:59:59Z'))).toBeNull()
  })

  it('resolves tier 0 as Quick Deal with GC+SC rewards from the BO-linked daily deal template', () => {
    const offer = resolveFlashOffer(0)!
    expect(offer.title).toBe('Quick Deal')
    expect(offer.tagline).toBe('LIMITED TIME!')
    expect(offer.price).toBe(2.99)
    expect(offer.oldPrice).toBe(5.99)
    expect(offer.tier).toBe(0)
    expect(offer.tierIndex).toBe(0)
    expect(offer.lowerBound).toBe(0)
    expect(offer.upperBound).toBe(5)
    expect(offer.campaignCode).toBe('8b3e9f10-7c2d-4f8a-9d1e-2a3b4c5d6e7f')
    expect(offer.claimExpirySeconds).toBe(30)
    expect(offer.rewards).toHaveLength(2)
    expect(offer.rewards.map((r) => r.type)).toEqual(['gc', 'sc'])
  })

  it('resolves tier 1 as Flash Sale from the BO-linked welcome template', () => {
    const offer = resolveFlashOffer(1)!
    expect(offer.title).toBe('Flash Sale')
    expect(offer.templateCode).toBe('WELCOME_FIRST_100')
    expect(offer.price).toBe(4.99)
    expect(offer.tier).toBe(1)
    expect(offer.lowerBound).toBe(5)
    expect(offer.upperBound).toBe(15)
    expect(offer.rewards.map((r) => r.type)).toEqual(['gc', 'sc'])
  })

  it('resolves tier 2 with free spins from the BO-linked standard template', () => {
    const offer = resolveFlashOffer(2)!
    expect(offer.title).toBe('VIP Flash')
    expect(offer.rewards).toHaveLength(3)
    expect(offer.rewards.map((r) => r.type)).toEqual(['gc', 'sc', 'free-spins'])
    expect(offer.hasRandomReward).toBe(false)
  })
})

describe('resolveFlashOfferForLastPurchasePrice', () => {
  it('returns null before the campaign start date', () => {
    expect(resolveFlashOfferForLastPurchasePrice(5, new Date('2026-02-28T23:59:59Z'))).toBeNull()
  })

  it('uses the first matching BO price range tier', () => {
    expect(resolveFlashOfferForLastPurchasePrice(0)?.title).toBe('Quick Deal')
    expect(resolveFlashOfferForLastPurchasePrice(5)?.title).toBe('Flash Sale')
    expect(resolveFlashOfferForLastPurchasePrice(15)?.title).toBe('VIP Flash')
  })

  it('returns null when the campaign has no matching tier', () => {
    expect(resolveFlashOfferForLastPurchasePrice(80)).toBeNull()
  })
})

describe('pickRandomFlashOffer', () => {
  it('returns null before the campaign start date', () => {
    expect(pickRandomFlashOffer(new Date('2026-02-28T23:59:59Z'))).toBeNull()
  })

  it('returns a deterministic resolved offer with 30s TTL whose first two rewards are gc and sc', () => {
    const offer = pickRandomFlashOffer(new Date('2026-03-05T00:00:00Z'), () => 0.99)!
    expect(offer.title).toBe('VIP Flash')
    expect(offer.ttlSeconds).toBe(30)
    // All tiers start with gc + sc as first two rewards
    expect(nth(offer.rewards, 0).type).toBe('gc')
    expect(nth(offer.rewards, 1).type).toBe('sc')
  })
})

describe('abbreviateNumber', () => {
  it('abbreviates thousands with K', () => {
    expect(abbreviateNumber(1_000)).toBe('1K')
    expect(abbreviateNumber(25_000)).toBe('25K')
    expect(abbreviateNumber(200_000)).toBe('200K')
  })

  it('uses 1 decimal for non-round thousands', () => {
    expect(abbreviateNumber(1_500)).toBe('1.5K')
    expect(abbreviateNumber(75_500)).toBe('75.5K')
  })

  it('abbreviates millions with M', () => {
    expect(abbreviateNumber(1_000_000)).toBe('1M')
    expect(abbreviateNumber(2_500_000)).toBe('2.5M')
  })

  it('returns plain number below 1000', () => {
    expect(abbreviateNumber(500)).toBe('500')
    expect(abbreviateNumber(0)).toBe('0')
    expect(abbreviateNumber(999)).toBe('999')
  })
})

describe('formatSCAmount', () => {
  it('drops .00 for whole numbers', () => {
    expect(formatSCAmount(3)).toBe('3')
    expect(formatSCAmount(20)).toBe('20')
    expect(formatSCAmount(100)).toBe('100')
  })

  it('keeps decimals for fractional values', () => {
    expect(formatSCAmount(3.5)).toBe('3.50')
    expect(formatSCAmount(0.75)).toBe('0.75')
  })
})

describe('PURCHASE_OFFER_TEMPLATES', () => {
  it('contains the BO template codes', () => {
    const codes = PURCHASE_OFFER_TEMPLATES.map((t) => t.code)
    expect(codes).toEqual(['DAILY_DEAL_200', 'WELCOME_FIRST_100', 'STANDARD_500', 'VIP_PREMIUM_1000', 'MEGA_PACK_2000'])
  })

  it('all templates use USD currency with specific prices', () => {
    const prices = PURCHASE_OFFER_TEMPLATES.map((t) => ({ code: t.code, price: t.price, currency: t.currency }))
    expect(prices).toEqual([
      { code: 'DAILY_DEAL_200', price: 2.99, currency: 'USD' },
      { code: 'WELCOME_FIRST_100', price: 4.99, currency: 'USD' },
      { code: 'STANDARD_500', price: 14.99, currency: 'USD' },
      { code: 'VIP_PREMIUM_1000', price: 49.99, currency: 'USD' },
      { code: 'MEGA_PACK_2000', price: 99.99, currency: 'USD' },
    ])
  })
})
