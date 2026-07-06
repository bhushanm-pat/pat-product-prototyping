import { afterEach, describe, expect, it } from 'vitest'

import { useFigmaChainOfferDisplayStore } from '@/app/stores/offers/useFigmaChainOfferDisplayStore'

describe('useFigmaChainOfferDisplayStore', () => {
  afterEach(() => {
    useFigmaChainOfferDisplayStore.getState().reset()
  })

  it('sanitizes theme slot capabilities and auto-selects the maximum valid slot count', () => {
    useFigmaChainOfferDisplayStore.getState().setThemeCapabilities({
      hasForeground: true,
      hasRewardData: true,
      availableSlotCounts: ['2', 'nope', '4', 'NaN', '-1', '4'],
    })

    expect(useFigmaChainOfferDisplayStore.getState()).toMatchObject({
      availableSlotCounts: ['2', '4'],
      slotCount: 4,
    })
  })

  it('keeps selected slot count finite, positive, and available for the active theme', () => {
    useFigmaChainOfferDisplayStore.getState().setThemeCapabilities({
      hasForeground: true,
      hasRewardData: true,
      availableSlotCounts: ['2', '4'],
    })

    useFigmaChainOfferDisplayStore.getState().setSlotCount(2.8)
    expect(useFigmaChainOfferDisplayStore.getState().slotCount).toBe(2)

    for (const slotCount of [3, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      useFigmaChainOfferDisplayStore.getState().setSlotCount(slotCount)
      expect(useFigmaChainOfferDisplayStore.getState().slotCount).toBe(4)
    }
  })
})
