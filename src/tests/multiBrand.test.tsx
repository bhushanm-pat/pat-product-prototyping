/**
 * Multi-Brand System Tests
 *
 * Tests for Phase 2: MegaBonanza brand registration, feature gating,
 * and brand switching behavior.
 */

import { getBrand, getAllBrands, getDefaultBrand } from '@/app/brands/_registry'
import { useBrandStore } from '@/app/brands/brandStore'
import {
  BRAND_IDS,
  BrandProvider,
  getBrandBaselineSlot,
  useIsFeatureAvailable,
  type BrandId,
  type BrandSlotId,
  type BrandSlotProps,
} from '@/app/brands'
import { resolveLobbyCategoryForPath } from '@/app/data/getLobbyGames'
import { renderHook } from '@testing-library/react'
import { createElement, isValidElement, type ReactNode } from 'react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

const BRAND_SLOT_IDS = [
  'lobby',
  'page-shell',
  'game-header',
  'loyalty-dialog',
  'shop-page',
  'profile-page',
  'promotions-page',
  'games-category-page',
] as const satisfies readonly BrandSlotId[]

type MissingBrandSlotIds = Exclude<BrandSlotId, (typeof BRAND_SLOT_IDS)[number]>

const ALL_BRAND_SLOT_IDS_ARE_TESTED: MissingBrandSlotIds extends never ? true : never = true

const LOYALTY_LEVEL = {
  rank: 1,
  name: 'Bronze',
  icon: '/assets/images/loyalty/bronze.webp',
}

function getMinimalSlotProps<TSlotId extends BrandSlotId>(slotId: TSlotId): BrandSlotProps[TSlotId] {
  switch (slotId) {
    case 'page-shell':
      return { children: null } as BrandSlotProps[TSlotId]
    case 'shop-page':
      return { onBuy: () => undefined } as BrandSlotProps[TSlotId]
    case 'loyalty-dialog':
      return {
        isOpen: false,
        onClose: () => undefined,
        levelType: 'NAMED',
        levelCurrent: LOYALTY_LEVEL,
        levelNext: { ...LOYALTY_LEVEL, rank: 2, name: 'Silver' },
        progressPercentage: 0,
        xpCurrent: 0,
        xpVariant: {
          variantName: 'FamePoints',
          variantAbbreviation: 'FP',
        },
      } as BrandSlotProps[TSlotId]
    default:
      return {} as BrandSlotProps[TSlotId]
  }
}

function expectStableBrandSlot(brandId: BrandId, slotId: BrandSlotId): void {
  const Slot = getBrandBaselineSlot(brandId, slotId)

  expect(getBrandBaselineSlot(brandId, slotId)).toBe(Slot)
  expect(isValidElement(createElement(Slot, getMinimalSlotProps(slotId)))).toBe(true)
}

describe('Multi-Brand: MegaBonanza Registration', () => {
  it('getBrand returns MegaBonanza brand definition', () => {
    const brand = getBrand('megabonanza')
    expect(brand?.id).toBe('megabonanza')
    expect(brand?.label).toBe('MegaBonanza')
    expect(brand?.themeClass).toBe('megabonanza')
    expect(brand?.logo).toBe('/assets/images/megabonanza/logo.webp')
  })

  it('getAllBrands includes both PlayFame and MegaBonanza', () => {
    const brands = getAllBrands()
    const ids = brands.map((b) => b.id)

    expect(ids.sort()).toEqual([...BRAND_IDS].sort())
    expect(ids).toContain('playfame')
    expect(ids).toContain('megabonanza')
    expect(ids).toContain('jackpota')
    expect(ids).toContain('spindoo')
    expect(ids).toContain('ace')
  })

  it('getDefaultBrand returns PlayFame', () => {
    const brand = getDefaultBrand()
    expect(brand.id).toBe('playfame')
  })

  it('MegaBonanza has tournament-swimlane disabled', () => {
    const brand = getBrand('megabonanza')
    expect(brand?.features['tournament-swimlane']).toBe(false)
  })

  it('brand baseline registry covers every brand slot with stable callable components', () => {
    expect(ALL_BRAND_SLOT_IDS_ARE_TESTED).toBe(true)

    for (const brandId of BRAND_IDS) {
      for (const slotId of BRAND_SLOT_IDS) {
        expectStableBrandSlot(brandId, slotId)
      }
    }
  })

  it('Jackpota exposes owned currency, gift, and first-deposit popup assets', () => {
    const brand = getBrand('jackpota')

    expect(brand?.currencyIcons?.gc).toBe('/assets/images/jackpota/currencies/gc/coin-single.svg')
    expect(brand?.currencyIcons?.sc).toBe('/assets/images/jackpota/currencies/sc/coin-single.svg')
    expect(brand?.headerGiftIcon).toBe('/assets/images/jackpota/icons/gift_icon_mobile.png')
    expect(brand?.flashOfferPopupImage).toBe('/assets/images/jackpota/popups/first-deposit-offer.png')
    expect(brand?.thumbnailBasePath).toBe('/assets/images/jackpota/game-thumbnails')
  })

  it('B2 brand baselines share MegaBonanza loyalty slot wrapper', () => {
    const loyaltySlot = getBrandBaselineSlot('megabonanza', 'loyalty-dialog')

    expect(getBrandBaselineSlot('jackpota', 'loyalty-dialog')).toBe(loyaltySlot)
    expect(getBrandBaselineSlot('spindoo', 'loyalty-dialog')).toBe(loyaltySlot)
    expect(getBrandBaselineSlot('ace', 'loyalty-dialog')).toBe(loyaltySlot)
  })

  it('Spindoo exposes owned logo, currency, gift, and first-deposit popup assets', () => {
    const brand = getBrand('spindoo')

    expect(brand?.logo).toBe('/assets/images/spindoo/logo.png')
    expect(brand?.currencyIcons?.gc).toBe('/assets/images/spindoo/currencies/gc/coin-single.svg')
    expect(brand?.currencyIcons?.sc).toBe('/assets/images/spindoo/currencies/sc/coin-single.svg')
    expect(brand?.headerGiftIcon).toBe(
      'https://storage.googleapis.com/www.spindoo.us/spindoo-images/icons/gift-icon-sd.png',
    )
    expect(brand?.flashOfferPopupImage).toBe('/assets/images/spindoo/banners-vip.png')
    expect(brand?.thumbnailBasePath).toBe('/assets/images/spindoo/game-thumbnails')
  })

  it('Ace exposes owned logo, currency, gift, and first-deposit popup assets', () => {
    const brand = getBrand('ace')

    expect(brand?.logo).toBe('/assets/images/ace/logo.png')
    expect(brand?.currencyIcons?.gc).toBe('/assets/images/ace/currencies/gc/coin-single.svg')
    expect(brand?.currencyIcons?.sc).toBe('/assets/images/ace/currencies/sc/coin-single.svg')
    expect(brand?.headerGiftIcon).toBe('https://storage.googleapis.com/www.ace.com/ace-images/icons/gift_icon.png?v=2')
    expect(brand?.flashOfferPopupImage).toBe('/assets/images/ace/popups/first-deposit-offer.png')
    expect(brand?.thumbnailBasePath).toBe('/assets/images/ace/game-thumbnails')
  })

  it('resolves Jackpota production games routes to Jackpota category data', () => {
    const category = resolveLobbyCategoryForPath('jackpota', '/games/slots/jackpotaexclusive')

    expect(category.code).toBe('JPTEXCL')
    expect(category.title).toBe('Jackpota Exclusive')
    expect(category.products.map((product) => product.title)).toContain('Jackpota Buffalo Beats')
  })

  it('resolves MegaBonanza production games routes to category data', () => {
    const category = resolveLobbyCategoryForPath('megabonanza', '/games/slots/hold-and-win')

    expect(category.code).toBe('hold-and-win')
    expect(category.title).toBe('Hold & Win')
    expect(category.products.map((product) => product.title)).toContain('Royal Coins 2')
  })

  it('resolves Spindoo production games routes to downloaded Spindoo category data', () => {
    const category = resolveLobbyCategoryForPath('spindoo', '/games/slots/hold-and-win')

    expect(category.code).toBe('HAW')
    expect(category.title).toBe('Hold & Win')
    expect(category.products.map((product) => product.title)).toContain("Joker's Coins Hold & Win")
  })

  it('resolves Ace production games routes to downloaded Ace category data', () => {
    const category = resolveLobbyCategoryForPath('ace', '/games/slots/best-for-you')

    expect(category.code).toBe('recommend')
    expect(category.title).toBe('Best For You')
    expect(category.products.map((product) => product.title)).toContain('3 Big Barrels Buffalo')
  })

  it('keeps source-known B2 routes empty when saved lobby data has no matching row', () => {
    const spindooJackpot = resolveLobbyCategoryForPath('spindoo', '/games/slots/jackpot-play')
    const aceSlingo = resolveLobbyCategoryForPath('ace', '/games/slingo')

    expect(spindooJackpot).toEqual({ code: 'PJP', title: 'Jackpot Play', products: [] })
    expect(aceSlingo).toEqual({ code: 'SLINGO', title: 'Slingo', products: [] })
  })

  it('PlayFame has no disabled features (empty features map)', () => {
    const brand = getBrand('playfame')
    expect(Object.keys(brand?.features ?? {})).toHaveLength(0)
  })
})

describe('Multi-Brand: Tournament Feature Gating', () => {
  beforeEach(() => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  afterEach(() => {
    useBrandStore.setState({ activeBrandId: 'playfame' })
  })

  it('PlayFame has tournament-swimlane enabled', () => {
    const wrapper = ({ children }: { children: ReactNode }) => <BrandProvider>{children}</BrandProvider>

    const { result } = renderHook(() => useIsFeatureAvailable('tournament-swimlane'), { wrapper })
    expect(result.current).toBe(true)
  })

  it('MegaBonanza has tournament-swimlane disabled', () => {
    useBrandStore.setState({ activeBrandId: 'megabonanza' })

    const wrapper = ({ children }: { children: ReactNode }) => <BrandProvider>{children}</BrandProvider>

    const { result } = renderHook(() => useIsFeatureAvailable('tournament-swimlane'), { wrapper })
    expect(result.current).toBe(false)
  })

  it('Jackpota has tournament-swimlane disabled', () => {
    useBrandStore.setState({ activeBrandId: 'jackpota' })

    const wrapper = ({ children }: { children: ReactNode }) => <BrandProvider>{children}</BrandProvider>

    const { result } = renderHook(() => useIsFeatureAvailable('tournament-swimlane'), { wrapper })
    expect(result.current).toBe(false)
  })

  it('Spindoo and Ace have tournament-swimlane disabled', () => {
    const wrapper = ({ children }: { children: ReactNode }) => <BrandProvider>{children}</BrandProvider>

    for (const brandId of ['spindoo', 'ace'] as const) {
      useBrandStore.setState({ activeBrandId: brandId })
      const { result, unmount } = renderHook(() => useIsFeatureAvailable('tournament-swimlane'), { wrapper })
      expect(result.current).toBe(false)
      unmount()
    }
  })
})
