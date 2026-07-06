import { renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  performDailyClaim,
  useStreakShieldGate,
  useStreakShieldStore,
} from '@/app/stores/features/prototypes/useStreakShieldStore'
import { useDailyBonusStore } from '@/app/stores/features/useDailyBonusStore'
import { useFreeSpinsStore } from '@/app/stores/offers/useFreeSpinsStore'
import { useInboxStore } from '@/app/stores/features/useInboxStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'

function shield() {
  return useStreakShieldStore.getState()
}

function host() {
  return useDailyBonusStore.getState()
}

function shieldNotifications() {
  return useInboxStore.getState().notifications.filter((n) => n.type === 'streak_shield')
}

/** Claims today and advances the honest clock one day. */
function claimAndAdvance(times: number) {
  for (let i = 0; i < times; i++) {
    performDailyClaim('jackpota')
    shield().advanceDay()
  }
}

describe('useStreakShieldStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-06-06T12:00:00'))
    localStorage.clear()
    useStreakShieldStore.getState().reset()
    useDailyBonusStore.getState().reset()
    useFreeSpinsStore.getState().reset()
    useInboxStore.setState({ notifications: [] })
    useStreakShieldStore.getState().adoptHostSeed()
  })

  afterEach(() => {
    vi.useRealTimers()
    useStreakShieldStore.getState().reset()
    useDailyBonusStore.getState().reset()
    useFreeSpinsStore.getState().reset()
    useInboxStore.setState({ notifications: [] })
  })

  it('adopts the host seed once with zero forge progress', () => {
    expect(shield().streakPosition).toBe(3)
    expect(shield().forgeProgress).toBe(0)
    useDailyBonusStore.setState({ currentStreak: 6 })
    shield().adoptHostSeed()
    expect(shield().streakPosition).toBe(3)
  })

  it('grants the table reward for the pre-increment position and records the claim', () => {
    const gcBefore = useWalletStore.getState().gc
    const scBefore = useWalletStore.getState().sc
    performDailyClaim('jackpota')

    // Host seed position 3 pays Jackpota day 3: 200,000 GC + 1 Free SC.
    expect(useWalletStore.getState().gc).toBe(gcBefore + 200_000)
    expect(useWalletStore.getState().sc).toBe(scBefore + 1)
    expect(host().currentStreak).toBe(4)
    expect(shield().streakPosition).toBe(4)
    expect(shield().forgeProgress).toBe(1)
    expect(shield().lastClaimDayKey).toBe('2026-06-06')
  })

  it('blocks a second claim on the same day', () => {
    performDailyClaim('jackpota')
    const gcAfterFirst = useWalletStore.getState().gc
    performDailyClaim('jackpota')
    expect(useWalletStore.getState().gc).toBe(gcAfterFirst)
    expect(shield().forgeProgress).toBe(1)
  })

  it('forges a shield after three consecutive observed claims', () => {
    claimAndAdvance(3)
    expect(shield().shieldArmed).toBe(true)
    expect(shield().forgeProgress).toBe(0)
    expect(shieldNotifications().some((n) => n.data.kind === 'forge')).toBe(true)
  })

  it('consumes the shield for exactly one missed day and preserves the position', () => {
    claimAndAdvance(3)
    const position = shield().streakPosition
    shield().advanceDay() // the missed day

    expect(shield().shieldArmed).toBe(false)
    expect(shield().savePending).toBe(position)
    expect(shield().streakPosition).toBe(position)
    expect(host().currentStreak).toBe(position)
    expect(host().canClaim).toBe(true)
    expect(shieldNotifications().filter((n) => n.data.kind === 'save')).toHaveLength(1)

    // Idempotent: a second reconcile neither double-consumes nor re-notifies.
    shield().reconcile()
    expect(shield().savePending).toBe(position)
    expect(shieldNotifications().filter((n) => n.data.kind === 'save')).toHaveLength(1)
  })

  it('clears the save and resumes forging on the next claim', () => {
    claimAndAdvance(3)
    shield().advanceDay()
    performDailyClaim('jackpota')
    expect(shield().savePending).toBeNull()
    expect(shield().forgeProgress).toBe(1)
  })

  it('breaks the streak after two missed days even when armed', () => {
    claimAndAdvance(3)
    shield().advanceDay()
    shield().advanceDay() // second missed day breaks through the save

    expect(shield().streakPosition).toBe(1)
    expect(shield().resetPrefix).toBe(true)
    expect(shield().shieldArmed).toBe(false)
    expect(host().currentStreak).toBe(1)
  })

  it('breaks an unarmed streak after one missed day', () => {
    performDailyClaim('jackpota')
    shield().advanceDay()
    shield().advanceDay()

    expect(shield().streakPosition).toBe(1)
    expect(shield().resetPrefix).toBe(true)
    expect(shieldNotifications()).toHaveLength(0)
  })

  it('grants free spins on the day-6 claim, superseding the pending offer', () => {
    useDailyBonusStore.setState({ currentStreak: 6, canClaim: true, hasClaimed: false })
    useStreakShieldStore.setState({ streakPosition: 6 })

    performDailyClaim('jackpota')

    const offer = useFreeSpinsStore.getState().currentOffer
    expect(offer).toMatchObject({ spinsCount: 10, currency: 'SC' })
    expect(offer?.id.startsWith('fs-daily-')).toBe(true)
    expect(shield().lastGrant?.type).toBe('FS')
  })

  it('grants Free SC to the wallet on the day-4 claim', () => {
    useDailyBonusStore.setState({ currentStreak: 4, canClaim: true, hasClaimed: false })
    useStreakShieldStore.setState({ streakPosition: 4 })
    const scBefore = useWalletStore.getState().sc

    performDailyClaim('jackpota')

    expect(useWalletStore.getState().sc).toBe(scBefore + 1.25)
  })

  it('completes the week at day 7 and starts fresh the next day', () => {
    useDailyBonusStore.setState({ currentStreak: 7, canClaim: true, hasClaimed: false })
    useStreakShieldStore.setState({ streakPosition: 7 })

    performDailyClaim('jackpota')
    expect(shield().weekComplete).toBe(true)

    shield().advanceDay()
    expect(shield().weekComplete).toBe(false)
    expect(shield().streakPosition).toBe(1)
    expect(host().currentStreak).toBe(1)
    expect(host().canClaim).toBe(true)
  })

  it('defeats the host day-7 rollover re-arm while the gate is mounted', () => {
    useDailyBonusStore.setState({ currentStreak: 7, canClaim: true, hasClaimed: false })
    useStreakShieldStore.setState({ streakPosition: 7 })
    const { unmount } = renderHook(() => {
      useStreakShieldGate('jackpota')
    })

    performDailyClaim('jackpota')
    vi.advanceTimersByTime(2_500) // host setTimeout re-arms canClaim

    expect(host().canClaim).toBe(false)
    unmount()
  })

  it('skips brain recording for unsupported brands but still grants', () => {
    const gcBefore = useWalletStore.getState().gc
    performDailyClaim('playfame')

    expect(useWalletStore.getState().gc).toBe(gcBefore + 10_000)
    expect(shield().forgeProgress).toBe(0)
    expect(shield().lastClaimDayKey).toBeNull()
  })
})
