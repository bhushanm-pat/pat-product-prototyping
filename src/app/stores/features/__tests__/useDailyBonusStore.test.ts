import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDailyBonusClaimDate, useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'

describe('getDailyBonusClaimDate', () => {
  it('formats UTC ISO claim dates', () => {
    expect(getDailyBonusClaimDate(new Date('2026-02-03T23:30:00.000Z'))).toBe('2026-02-03')
  })
})

describe('useDailyBonusStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useDailyBonusStore.getState().reset()
  })

  afterEach(() => {
    useDailyBonusStore.getState().reset()
    vi.useRealTimers()
  })

  it('claims with an injected date', () => {
    useDailyBonusStore.getState().claimBonus(new Date('2026-02-03T12:00:00.000Z'))

    expect(useDailyBonusStore.getState().currentStreak).toBe(4)
    expect(useDailyBonusStore.getState().lastClaimDate).toBe('2026-02-03')
    expect(useDailyBonusStore.getState().hasClaimed).toBe(true)
    expect(useDailyBonusStore.getState().canClaim).toBe(false)
  })

  it('resets a completed seven-day streak after the celebration delay', () => {
    useDailyBonusStore.setState({ currentStreak: 6, canClaim: true, hasClaimed: false })

    useDailyBonusStore.getState().claimBonus(new Date('2026-02-03T12:00:00.000Z'))

    expect(useDailyBonusStore.getState().currentStreak).toBe(7)
    expect(useDailyBonusStore.getState().hasClaimed).toBe(true)

    vi.advanceTimersByTime(2000)

    expect(useDailyBonusStore.getState().currentStreak).toBe(1)
    expect(useDailyBonusStore.getState().hasClaimed).toBe(false)
    expect(useDailyBonusStore.getState().canClaim).toBe(true)
  })

  it('clears pending streak reset when the store resets', () => {
    useDailyBonusStore.setState({ currentStreak: 6, canClaim: true, hasClaimed: false })
    useDailyBonusStore.getState().claimBonus(new Date('2026-02-03T12:00:00.000Z'))

    expect(vi.getTimerCount()).toBe(1)

    useDailyBonusStore.getState().reset()

    expect(vi.getTimerCount()).toBe(0)
  })
})
