import { render } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { BrandProvider, useBrandStore } from '@/app/brands'
import { AppRuntimeEffects } from '@/app/components/runtime/AppRuntimeEffects'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { performDailyClaim, useStreakShieldStore } from '@/app/stores/features/prototypes/useStreakShieldStore'

function renderRuntimeEffects() {
  return render(
    <BrandProvider>
      <AppRuntimeEffects />
    </BrandProvider>,
  )
}

describe('AppRuntimeEffects', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    vi.useRealTimers()
    useBrandStore.getState().setBrand('playfame')
    useLotteryStore.getState().cleanup()
    useLotteryStore.getState().reset()
    useDailyBonusStore.getState().reset()
    useStreakShieldStore.getState().reset()
  })

  it('initializes lottery on mount and cleans it up on unmount', () => {
    const lotteryState = useLotteryStore.getState()
    const initialize = vi.spyOn(lotteryState, 'initialize').mockImplementation(() => undefined)
    const cleanup = vi.spyOn(lotteryState, 'cleanup').mockImplementation(() => undefined)

    const { unmount } = renderRuntimeEffects()

    expect(initialize).toHaveBeenCalledTimes(1)
    expect(cleanup).not.toHaveBeenCalled()

    unmount()

    expect(cleanup).toHaveBeenCalledTimes(1)
  })

  it('hosts the Streak Shield gate for supported active brands', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-06T12:00:00'))
    useBrandStore.getState().setBrand('jackpota')
    useDailyBonusStore.setState({ currentStreak: 7, canClaim: true, hasClaimed: false })

    const { unmount } = renderRuntimeEffects()

    performDailyClaim('jackpota')
    vi.advanceTimersByTime(2_500)

    expect(useDailyBonusStore.getState().canClaim).toBe(false)

    unmount()
  })
})
