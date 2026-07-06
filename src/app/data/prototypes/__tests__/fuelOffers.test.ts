import { describe, expect, it } from 'vitest'

import { selectPrototypeFuelOffer, type PrototypeFuelOfferDefinition } from '@/app/data/prototypes/fuelOffers'
import type { ProcessedShopOffer } from '@/app/types/shop'

function createOffer(overrides: Partial<ProcessedShopOffer>): ProcessedShopOffer {
  return {
    code: 'fallback',
    title: 'Fallback Package',
    goldMoney: 1000,
    sweepstakeMoney: 0,
    price: 1.99,
    oldPrice: undefined,
    currency: 'USD',
    basePrice: 1.99,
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
    formattedGoldCoins: '1,000',
    formattedPrice: '$1.99',
    ...overrides,
  }
}

const definition: PrototypeFuelOfferDefinition = {
  preferredCode: 'preferred-offer',
  fallbackIndex: 1,
  fallbackOffer: {
    title: 'Default Fuel Package',
    gcAmount: 25_000,
    scAmount: 12.5,
    price: 9.99,
    currency: 'USD',
  },
}

describe('selectPrototypeFuelOffer', () => {
  it('uses the preferred offer before positional fallbacks', () => {
    const offer = selectPrototypeFuelOffer(definition, [
      createOffer({ code: 'first-offer', title: 'First', goldMoney: 10_000 }),
      createOffer({
        code: 'preferred-offer',
        title: 'Preferred',
        goldMoney: 50_000,
        sweepstakeMoney: 25,
        oldPrice: 29.99,
      }),
    ])

    expect(offer).toEqual({
      title: 'Preferred',
      gcAmount: 50_000,
      scAmount: 25,
      price: 1.99,
      currency: 'USD',
      oldPrice: 29.99,
    })
  })

  it('uses configured fallback index when preferred offer is missing', () => {
    const offer = selectPrototypeFuelOffer(definition, [
      createOffer({ code: 'first-offer', title: 'First', goldMoney: 10_000 }),
      createOffer({ code: 'second-offer', title: 'Second', goldMoney: 25_000, sweepstakeMoney: 12.5, price: 9.99 }),
    ])

    expect(offer.title).toBe('Second')
    expect(offer.gcAmount).toBe(25_000)
    expect(offer.scAmount).toBe(12.5)
    expect(offer.price).toBe(9.99)
  })

  it('uses definition fallback when no shop offers exist', () => {
    expect(selectPrototypeFuelOffer(definition, [])).toEqual(definition.fallbackOffer)
  })
})
