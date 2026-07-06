import { describe, expect, it } from 'vitest'
import type { ProcessedShopOffer } from '@/app/types/shop'
import { getLowFundsOffers, isLowOnFunds, LOW_FUNDS_THRESHOLD_SC, selectLowFundsOffers } from '../getLowFundsOffers'

function createOffer(overrides: Partial<ProcessedShopOffer>): ProcessedShopOffer {
  return {
    code: 'regular',
    title: 'Regular',
    goldMoney: 10_000,
    sweepstakeMoney: 10,
    price: 10,
    currency: 'USD',
    basePrice: 10,
    baseCurrency: 'USD',
    platform: 'web',
    offerType: 'permanent',
    priority: 1,
    showStickybar: false,
    showTimeLeft: false,
    freeSpins: 0,
    tags: [],
    vipLevel: 0,
    vipPoints: 0,
    homepageBannerImageUrl: '',
    bannerImageUrl: '',
    popUpImageUrl: '',
    specialOfferUrl: '',
    specialEventOffer: {
      iconImageUrl: '',
      backgroundImageUrl: '',
      backgroundBorder: '',
    },
    badgeType: 'coins',
    isVip: false,
    isSpecial: false,
    headerText: 'GOLD COINS PACKAGE',
    formattedGoldCoins: '10,000',
    formattedPrice: '$10.00',
    ...overrides,
  }
}

describe('getLowFundsOffers', () => {
  it('returns offers within the expected 1-4 range with dollar-formatted prices', () => {
    const offers = getLowFundsOffers()
    expect([1, 2, 3, 4]).toContain(offers.length)
    for (const offer of offers) {
      expect(offer.formattedPrice).toMatch(/^\$\d+/)
    }
  })

  it('offers include at least one with sweepstakeMoney > 0', () => {
    const offers = getLowFundsOffers()
    expect(offers.some((o) => o.sweepstakeMoney > 0)).toBe(true)
  })

  it('prioritizes special, VIP, then best regular sweepstakes value', () => {
    const offers = selectLowFundsOffers([
      createOffer({ code: 'regular-low', sweepstakeMoney: 10, price: 10 }),
      createOffer({ code: 'special-free', isSpecial: true, price: 0 }),
      createOffer({ code: 'regular-high', sweepstakeMoney: 10, price: 5 }),
      createOffer({ code: 'vip', isVip: true, price: 25 }),
      createOffer({ code: 'special', isSpecial: true, price: 9.99 }),
      createOffer({ code: 'regular-no-bonus', sweepstakeMoney: 0, price: 1 }),
    ])

    expect(offers.map((offer) => offer.code)).toEqual(['special', 'vip', 'regular-high', 'regular-low'])
  })
})

describe('isLowOnFunds', () => {
  it('returns true when SC balance is below threshold', () => {
    expect(isLowOnFunds(LOW_FUNDS_THRESHOLD_SC - 1)).toBe(true)
    expect(isLowOnFunds(0)).toBe(true)
  })

  it('returns false when SC balance equals or exceeds threshold', () => {
    expect(isLowOnFunds(LOW_FUNDS_THRESHOLD_SC)).toBe(false)
    expect(isLowOnFunds(LOW_FUNDS_THRESHOLD_SC + 1)).toBe(false)
  })

  it('returns true for negative balance', () => {
    expect(isLowOnFunds(-1)).toBe(true)
  })

  it('threshold is 100 SC', () => {
    expect(LOW_FUNDS_THRESHOLD_SC).toBe(100)
  })
})
