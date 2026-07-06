/**
 * Shop Offers Utility Tests
 *
 * Tests for the business logic in offer processing.
 */

import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import {
  formatAmount,
  formatPrice,
  formatSweepCoins,
  getBadgeImageUrl,
  getBadgeType,
  getOfferHeaderText,
  getPermanentOffers,
  getPermanentOffersByPrice,
  getShopOffers,
  getSpecialOffers,
  isSpecialOffer,
  isVipOffer,
} from '../getShopOffers'

describe('Shop Offer Utilities', () => {
  describe('isVipOffer', () => {
    it('returns true when vip_offer tag is present', () => {
      expect(isVipOffer(['vip_offer'])).toBe(true)
      expect(isVipOffer(['special_offer', 'vip_offer'])).toBe(true)
    })

    it('returns false when vip_offer tag is not present', () => {
      expect(isVipOffer(['special_offer'])).toBe(false)
      expect(isVipOffer([])).toBe(false)
      expect(isVipOffer()).toBe(false)
    })
  })

  describe('isSpecialOffer', () => {
    it('returns true when special_offer tag is present', () => {
      expect(isSpecialOffer(['special_offer'])).toBe(true)
      expect(isSpecialOffer(['special_offer', 'MEGA OFFER'])).toBe(true)
    })

    it('returns false when special_offer tag is not present', () => {
      expect(isSpecialOffer(['vip_offer'])).toBe(false)
      expect(isSpecialOffer([])).toBe(false)
      expect(isSpecialOffer()).toBe(false)
    })
  })

  describe('getBadgeType', () => {
    it('returns ruby for VIP offers', () => {
      expect(getBadgeType(['vip_offer'])).toBe('ruby')
      expect(getBadgeType(['vip_offer', 'special_offer'])).toBe('ruby')
    })

    it('returns medal for special offers (non-VIP)', () => {
      expect(getBadgeType(['special_offer'])).toBe('medal')
    })

    it('returns coins for regular offers', () => {
      expect(getBadgeType([])).toBe('coins')
      expect(getBadgeType()).toBe('coins')
    })
  })

  describe('getBadgeImageUrl - coin level thresholds', () => {
    it('returns correct coin level based on amount thresholds', () => {
      // Level 1: < 4,000
      expect(getBadgeImageUrl('coins', 3999)).toBe('/assets/images/shop/CoinsLevel1.webp')
      // Level 2: 4,000 - 9,999
      expect(getBadgeImageUrl('coins', 4000)).toBe('/assets/images/shop/CoinsLevel2.webp')
      // Level 3: 10,000 - 24,999
      expect(getBadgeImageUrl('coins', 10000)).toBe('/assets/images/shop/CoinsLevel3.webp')
      // Level 4: 25,000 - 49,999
      expect(getBadgeImageUrl('coins', 25000)).toBe('/assets/images/shop/CoinsLevel4.webp')
      // Level 5: 50,000 - 79,999
      expect(getBadgeImageUrl('coins', 50000)).toBe('/assets/images/shop/CoinsLevel5.webp')
      // Level 6: 80,000 - 119,999
      expect(getBadgeImageUrl('coins', 80000)).toBe('/assets/images/shop/CoinsLevel6.webp')
      // Level 7: 120,000 - 199,999
      expect(getBadgeImageUrl('coins', 120000)).toBe('/assets/images/shop/CoinsLevel7.webp')
      // Level 8: 200,000+
      expect(getBadgeImageUrl('coins', 200000)).toBe('/assets/images/shop/CoinsLevel8.webp')
    })

    it('returns Ruby.webp for VIP badge type', () => {
      expect(getBadgeImageUrl('ruby', 0)).toBe('/assets/images/shop/Ruby.webp')
    })

    it('returns Medal.webp for special badge type', () => {
      expect(getBadgeImageUrl('medal', 0)).toBe('/assets/images/shop/Medal.webp')
    })
  })

  describe('getOfferHeaderText', () => {
    it('returns custom tag text when present', () => {
      expect(getOfferHeaderText(['MEGA 1ST PURCHASE OFFER'])).toBe('MEGA 1ST PURCHASE OFFER')
    })

    it('filters out special_offer and vip_offer tags', () => {
      expect(getOfferHeaderText(['special_offer', 'MEGA OFFER'])).toBe('MEGA OFFER')
      expect(getOfferHeaderText(['vip_offer', 'VIP BONUS'])).toBe('VIP BONUS')
    })

    it('returns default text when no display tags', () => {
      expect(getOfferHeaderText([])).toBe('GOLD COINS PACKAGE')
      expect(getOfferHeaderText(['special_offer'])).toBe('GOLD COINS PACKAGE')
    })
  })

  describe('formatAmount', () => {
    it('formats numbers with thousand separators', () => {
      expect(formatAmount(1000)).toBe('1,000')
      expect(formatAmount(10000)).toBe('10,000')
      expect(formatAmount(1000000)).toBe('1,000,000')
    })
  })

  describe('formatPrice', () => {
    it('formats USD prices correctly', () => {
      expect(formatPrice(4.99)).toBe('$4.99')
      expect(formatPrice(99.99)).toBe('$99.99')
    })

    it('handles whole numbers', () => {
      expect(formatPrice(5)).toBe('$5.00')
    })
  })

  describe('formatSweepCoins', () => {
    it('formats SC amounts with FREE prefix', () => {
      expect(formatSweepCoins(5)).toBe('FREE SC 5')
      expect(formatSweepCoins(100)).toBe('FREE SC 100')
    })

    it('handles decimal amounts', () => {
      expect(formatSweepCoins(5.5)).toBe('FREE SC 5.50')
    })
  })

  describe('getShopOffers', () => {
    it('sorts offers by priority (lower = higher priority)', () => {
      const offers = getShopOffers()

      for (let i = 1; i < offers.length; i++) {
        expect(nth(offers, i).priority).toBeGreaterThanOrEqual(nth(offers, i - 1).priority)
      }
    })
  })

  describe('getPermanentOffers', () => {
    it('returns only permanent non-VIP non-special offers', () => {
      const offers = getPermanentOffers()

      offers.forEach((offer) => {
        expect(offer.offerType).toBe('permanent')
        expect(offer.isVip).toBe(false)
        expect(offer.isSpecial).toBe(false)
      })
    })
  })

  describe('getPermanentOffersByPrice', () => {
    it('returns permanent offers sorted by price ascending', () => {
      const offers = getPermanentOffersByPrice()

      for (let i = 1; i < offers.length; i++) {
        expect(nth(offers, i).price).toBeGreaterThanOrEqual(nth(offers, i - 1).price)
      }
    })
  })

  describe('getSpecialOffers', () => {
    it('returns only special or VIP offers', () => {
      const offers = getSpecialOffers()

      offers.forEach((offer) => {
        expect(offer.isSpecial || offer.isVip).toBe(true)
      })
    })
  })
})
