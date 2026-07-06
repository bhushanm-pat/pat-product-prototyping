import { act, render } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { CardPackOpen } from '@/app/components/card-pack/CardPackOpen'

class ImmediateImage {
  onload: (() => void) | null = null
  onerror: (() => void) | null = null

  set src(_src: string) {
    window.setTimeout(() => {
      this.onload?.()
    }, 0)
  }
}

describe('CardPackOpen', () => {
  const OriginalImage = globalThis.Image

  beforeEach(() => {
    vi.useFakeTimers()
    Object.defineProperty(globalThis, 'Image', {
      value: ImmediateImage,
      configurable: true,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    Object.defineProperty(globalThis, 'Image', {
      value: OriginalImage,
      configurable: true,
    })
  })

  it('clears high-rarity flash timeout on unmount', async () => {
    const setTimeoutSpy = vi.spyOn(window, 'setTimeout')
    const clearTimeoutSpy = vi.spyOn(window, 'clearTimeout')

    const { unmount } = render(
      <LazyMotion features={domAnimation}>
        <CardPackOpen cardCount={1} packType='royal_purple' />
      </LazyMotion>,
    )

    await act(async () => {
      vi.advanceTimersByTime(0)
      await Promise.resolve()
      await Promise.resolve()
    })

    setTimeoutSpy.mockClear()
    clearTimeoutSpy.mockClear()

    await act(async () => {
      vi.advanceTimersByTime(3000)
      await Promise.resolve()
    })
    await act(async () => {
      // A 5★ card holds for FIVE_STAR_HOLD_MS before its flip (Legendary
      // Ceremony) — advance past the hold so the flip and its flash schedule.
      vi.advanceTimersByTime(1200)
      await Promise.resolve()
    })

    const flashTimeoutIndex = setTimeoutSpy.mock.calls.findIndex(([, delay]) => delay === 400)
    if (flashTimeoutIndex < 0) {
      throw new Error('Expected high-rarity flash timeout to be scheduled')
    }

    const flashTimeoutId = setTimeoutSpy.mock.results[flashTimeoutIndex]?.value
    if (flashTimeoutId === undefined) {
      throw new Error('Expected high-rarity flash timeout id to be captured')
    }
    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalledWith(flashTimeoutId)
  })
})
