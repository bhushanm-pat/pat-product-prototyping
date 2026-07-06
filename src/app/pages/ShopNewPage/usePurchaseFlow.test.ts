import { act, renderHook } from '@testing-library/react'
import { createElement, type ReactNode } from 'react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { BrandProvider } from '@/app/brands/BrandProvider'
import { useBrandStore } from '@/app/brands/brandStore'
import type { BrandId } from '@/app/brands/_types'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { useLuckyDropStore } from '@/app/stores/offers/useLuckyDropStore'
import { useShopNewStore } from '@/app/stores/offers/useShopNewStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import type { CardPackConfig, ShopNewOffer, WheelReward } from '@/app/types/shopNew'
import { usePurchaseFlow } from '@/app/pages/ShopNewPage/usePurchaseFlow'

const CARD_PACK: CardPackConfig = { rarity: 'rare', cardCount: 3, guaranteedRarity: 'rare' }

const WHEEL_REWARD: WheelReward = {
  type: 'gc',
  amount: 5_000,
  label: '+5,000 Gold Coins',
  probability: 1,
  color: 'oklch(0.7 0.1 60)',
}

/** Builds a ShopNewOffer with optional wheel/card stages for flow tests. */
function makeOffer(overrides: Partial<ShopNewOffer> = {}): ShopNewOffer {
  return {
    id: 'offer-test',
    tier: 'standard',
    title: 'Test Bundle',
    price: 9.99,
    currency: 'USD',
    goldCoins: 100_000,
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

/** Seeds the active brand so `useBrandId` resolves it through BrandProvider. */
function seedBrand(brandId: BrandId): void {
  act(() => {
    useBrandStore.getState().setBrand(brandId)
  })
}

function makeWrapper() {
  return function Wrapper({ children }: { children: ReactNode }) {
    return createElement(MemoryRouter, null, createElement(BrandProvider, null, children))
  }
}

function renderFlow() {
  return renderHook(() => usePurchaseFlow(), { wrapper: makeWrapper() })
}

function resetStores(): void {
  useShopNewStore.getState().reset()
  useWalletStore.getState().reset()
  useLuckyDropStore.getState().reset()
  useFreeSpinsStore.getState().reset()
}

describe('usePurchaseFlow', () => {
  beforeEach(() => {
    resetStores()
    seedBrand('playfame')
  })

  afterEach(() => {
    resetStores()
    seedBrand('playfame')
  })

  it('walks buy -> checkout -> complete -> success and records the purchase', () => {
    const { result } = renderFlow()
    const offer = makeOffer()

    act(() => {
      result.current.handleBuy(offer)
    })
    expect(result.current.flowStage).toBe('checkout')
    expect(result.current.activeOffer).toEqual(offer)
    expect(result.current.checkoutOffer?.gcAmount).toBe(offer.goldCoins)

    // Purchase succeeds, then the checkout dialog closes -> success overlay.
    act(() => {
      result.current.handlePurchaseComplete()
    })
    expect(useShopNewStore.getState().totalSpent).toBe(offer.price)

    act(() => {
      result.current.handleCheckoutClose()
    })
    expect(result.current.flowStage).toBe('success')
    expect(result.current.lastPurchasedOffer).toEqual(offer)
  })

  it('cancelling checkout before completion returns to idle without success', () => {
    const { result } = renderFlow()

    act(() => {
      result.current.handleBuy(makeOffer())
    })
    expect(result.current.flowStage).toBe('checkout')

    act(() => {
      result.current.handleCheckoutClose()
    })
    expect(result.current.flowStage).toBe('idle')
    expect(result.current.activeOffer).toBeNull()
  })

  it('a wheel+cards offer walks success -> wheel -> cards -> idle', () => {
    const { result } = renderFlow()
    const offer = makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD], cardPacks: [CARD_PACK] })

    act(() => {
      result.current.handleBuy(offer)
    })
    act(() => {
      result.current.handlePurchaseComplete()
    })
    act(() => {
      result.current.handleCheckoutClose()
    })
    expect(result.current.flowStage).toBe('success')

    act(() => {
      result.current.handleSuccessComplete()
    })
    expect(result.current.flowStage).toBe('wheel')

    act(() => {
      result.current.handleWheelClose()
    })
    expect(result.current.flowStage).toBe('cards')

    act(() => {
      result.current.handleCardsClose()
    })
    expect(result.current.flowStage).toBe('idle')
    expect(result.current.activeOffer).toBeNull()
    // Non-play-now, non-top-up purchase surfaces the upsell on exit.
    expect(result.current.showUpsell).toBe(true)
  })

  it('a cards-only offer skips the wheel stage', () => {
    const { result } = renderFlow()
    const offer = makeOffer({ cardPacks: [CARD_PACK] })

    act(() => {
      result.current.handleBuy(offer)
    })
    act(() => {
      result.current.handlePurchaseComplete()
    })
    act(() => {
      result.current.handleCheckoutClose()
    })
    expect(result.current.flowStage).toBe('success')

    act(() => {
      result.current.handleSuccessComplete()
    })
    expect(result.current.flowStage).toBe('cards')

    act(() => {
      result.current.handleCardsClose()
    })
    expect(result.current.flowStage).toBe('idle')
  })

  it('credits wallet GC+SC prizes from a combined wheel reward', () => {
    const { result } = renderFlow()
    const startGc = useWalletStore.getState().gc
    const startSc = useWalletStore.getState().sc

    act(() => {
      result.current.handleWheelComplete({
        type: 'gc_sc',
        amount: 2_000,
        scAmount: 5,
        label: '+2,000 GC & 5 SC',
        probability: 1,
        color: 'oklch(0.7 0.1 60)',
      })
    })

    expect(useWalletStore.getState().gc).toBe(startGc + 2_000)
    expect(useWalletStore.getState().sc).toBe(startSc + 5)
  })

  it('arms a Free SC Spins offer from a spins random reward', () => {
    const { result } = renderFlow()
    act(() => {
      useFreeSpinsStore.getState().setOffer(null)
    })

    act(() => {
      result.current.handleWheelComplete({
        type: 'spins',
        amount: 10,
        label: '+10 Free SC Spins',
        probability: 1,
        color: 'oklch(0.7 0.1 60)',
      })
    })

    expect(useFreeSpinsStore.getState().currentOffer?.spinsCount).toBe(10)
    expect(useFreeSpinsStore.getState().currentOffer?.currency).toBe('SC')
  })

  it('delivers bundled Free SC Spins when the purchase completes', () => {
    const { result } = renderFlow()
    const offer = makeOffer({ freeSpins: 20 })
    act(() => {
      useFreeSpinsStore.getState().setOffer(null)
    })

    act(() => {
      result.current.handleBuy(offer)
    })
    act(() => {
      result.current.handlePurchaseComplete()
    })

    expect(useFreeSpinsStore.getState().currentOffer?.id).toBe('shop-offer-offer-test')
    expect(useFreeSpinsStore.getState().currentOffer?.spinsCount).toBe(20)
  })

  it('play-now brand with no reward stages exits to idle with luckyDrop cleared', () => {
    seedBrand('jackpota')
    // Keep the Lucky Drop roll deterministic (no strike).
    act(() => {
      useLuckyDropStore.getState().queueForcedDrops([null])
    })
    const { result } = renderFlow()
    const offer = makeOffer()

    act(() => {
      result.current.handleBuy(offer)
    })
    act(() => {
      result.current.handlePurchaseComplete()
    })
    act(() => {
      result.current.handleCheckoutClose()
    })
    expect(result.current.flowStage).toBe('success')

    act(() => {
      result.current.handleSuccessComplete()
    })
    expect(result.current.flowStage).toBe('idle')
    expect(result.current.activeOffer).toBeNull()
    expect(result.current.luckyDrop).toBeNull()
    // Play-now brands never show the upsell.
    expect(result.current.showUpsell).toBe(false)
  })

  it('playNowLabelAfter matrix for a play-now brand', () => {
    seedBrand('jackpota')

    // success stage, no further rewards -> 'Play now'.
    const { result: gcOnly } = renderFlow()
    act(() => {
      gcOnly.current.handleBuy(makeOffer())
    })
    expect(gcOnly.current.playNowLabelAfter('success')).toBe('Play now')

    // wheel remaining after success -> no label; after wheel with no cards -> 'Play now'.
    const { result: wheelOnly } = renderFlow()
    act(() => {
      wheelOnly.current.handleBuy(makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD] }))
    })
    expect(wheelOnly.current.playNowLabelAfter('success')).not.toBe('Play now')
    expect(wheelOnly.current.playNowLabelAfter('wheel')).toBe('Play now')

    // cards remaining after wheel -> no label; after cards (terminal) -> 'Play now'.
    const { result: full } = renderFlow()
    act(() => {
      full.current.handleBuy(makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD], cardPacks: [CARD_PACK] }))
    })
    expect(full.current.playNowLabelAfter('success')).not.toBe('Play now')
    expect(full.current.playNowLabelAfter('wheel')).not.toBe('Play now')
    expect(full.current.playNowLabelAfter('cards')).toBe('Play now')
  })

  it('non-play-now brand never returns a Play now label', () => {
    const { result } = renderFlow()
    act(() => {
      result.current.handleBuy(makeOffer({ hasWheel: true, wheelRewards: [WHEEL_REWARD], cardPacks: [CARD_PACK] }))
    })
    expect(result.current.playNowLabelAfter('success')).not.toBe('Play now')
    expect(result.current.playNowLabelAfter('wheel')).not.toBe('Play now')
    expect(result.current.playNowLabelAfter('cards')).not.toBe('Play now')
  })
})
