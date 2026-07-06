import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { DAY_MS, RETURN_GIFT_GC } from '@/app/data/prototypes/welcomeBack'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { useWelcomeBackStore } from '@/app/stores/features/prototypes/useWelcomeBackStore'

const T0 = new Date('2026-06-01T10:00:00Z').getTime()

function jackpota() {
  const state = useWelcomeBackStore.getState().brands.jackpota
  if (!state) throw new Error('no jackpota state')
  return state
}

describe('useWelcomeBackStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
    useWelcomeBackStore.getState().reset()
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useWelcomeBackStore.getState().reset()
    useWalletStore.getState().reset()
    vi.useRealTimers()
  })

  it('first visit sets a baseline and never opens an episode', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    expect(jackpota().lastSeenAt).toBe(T0)
    expect(jackpota().episode).toBeNull()
  })

  it('never tracks playfame', () => {
    useWelcomeBackStore.getState().checkIn('playfame', true)
    expect(Object.keys(useWelcomeBackStore.getState().brands)).toEqual([])
  })

  it('stays quiet below the lapse threshold and opens an episode at it', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)

    vi.setSystemTime(T0 + 3 * DAY_MS - 1)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    expect(jackpota().episode).toBeNull()

    // lastSeenAt was re-marked just now (read-then-mark), so lapse again from here.
    vi.setSystemTime(T0 + 6 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    const episode = jackpota().episode
    expect(episode?.absenceDays).toBe(3)
    expect(episode?.windowStartMs).toBe(T0 + 3 * DAY_MS - 1)
    expect(jackpota().lastSeenAt).toBe(T0 + 6 * DAY_MS)
  })

  it('R5: a lapse without actionable content only re-baselines', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 5 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', false)
    expect(jackpota().episode).toBeNull()
    expect(jackpota().lastSeenAt).toBe(T0 + 5 * DAY_MS)
  })

  it('keeps the frozen episode across further check-ins (no retrigger, no re-freeze)', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 4 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    const first = jackpota().episode

    vi.setSystemTime(T0 + 4 * DAY_MS + 3_600_000)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    expect(jackpota().episode).toEqual(first)
    expect(jackpota().lastSeenAt).toBe(T0 + 4 * DAY_MS + 3_600_000)
  })

  it('claims the flat gift exactly once and credits the wallet', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 4 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)

    const gcBefore = useWalletStore.getState().gc
    useWelcomeBackStore.getState().claimGift('jackpota')
    useWelcomeBackStore.getState().claimGift('jackpota')
    expect(useWalletStore.getState().gc).toBe(gcBefore + RETURN_GIFT_GC)
    expect(jackpota().episode?.claimed).toBe(true)
  })

  it('resolve closes the episode; an unclaimed gift forfeits quietly', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 4 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)

    const gcBefore = useWalletStore.getState().gc
    useWelcomeBackStore.getState().resolve('jackpota')
    expect(jackpota().episode?.resolved).toBe(true)
    // Claim after resolve does nothing.
    useWelcomeBackStore.getState().claimGift('jackpota')
    expect(useWalletStore.getState().gc).toBe(gcBefore)
  })

  it('a resolved episode does not block the next lapse', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 4 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    useWelcomeBackStore.getState().resolve('jackpota')

    vi.setSystemTime(T0 + 9 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    const episode = jackpota().episode
    expect(episode?.resolved).toBe(false)
    expect(episode?.absenceDays).toBe(5)
  })

  it('isolates brands', () => {
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    vi.setSystemTime(T0 + 4 * DAY_MS)
    useWelcomeBackStore.getState().checkIn('jackpota', true)
    useWelcomeBackStore.getState().checkIn('ace', true)
    expect(jackpota().episode?.absenceDays).toBe(4)
    expect(useWelcomeBackStore.getState().brands.ace?.episode ?? null).toBeNull()
  })
})
