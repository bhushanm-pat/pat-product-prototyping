import { describe, expect, it } from 'vitest'
import {
  dayGap,
  dayKey,
  grantForPosition,
  isStreakShieldSupported,
  resolveDailyGrants,
} from '@/app/data/prototypes/streakShield'

describe('streakShield data helpers', () => {
  it('supports exactly the four target brands', () => {
    expect(isStreakShieldSupported('jackpota')).toBe(true)
    expect(isStreakShieldSupported('megabonanza')).toBe(true)
    expect(isStreakShieldSupported('ace')).toBe(true)
    expect(isStreakShieldSupported('spindoo')).toBe(true)
    expect(isStreakShieldSupported('playfame')).toBe(false)
  })

  it('builds local-calendar day keys', () => {
    expect(dayKey(new Date('2026-06-06T12:00:00').getTime())).toBe('2026-06-06')
    expect(dayKey(new Date('2026-06-06T23:59:59').getTime())).toBe('2026-06-06')
  })

  it('computes calendar gaps, including across month boundaries and DST', () => {
    expect(dayGap('2026-06-05', '2026-06-06')).toBe(1)
    expect(dayGap('2026-06-05', '2026-06-07')).toBe(2)
    expect(dayGap('2026-06-30', '2026-07-01')).toBe(1)
    expect(dayGap('2026-03-28', '2026-03-30')).toBe(2) // spans EU DST switch
    expect(dayGap('2026-06-06', '2026-06-06')).toBe(0)
  })

  it('maps positions to the daily reward table, clamped to its bounds', () => {
    expect(grantForPosition(1)).toEqual({ type: 'GC', amount: 5_000 })
    expect(grantForPosition(4)).toEqual({ type: 'SC', amount: 1 })
    expect(grantForPosition(6)).toEqual({ type: 'FS', amount: 10 })
    expect(grantForPosition(7)).toEqual({ type: 'SC', amount: 5 })
    expect(grantForPosition(0)).toEqual({ type: 'GC', amount: 5_000 })
    expect(grantForPosition(99)).toEqual({ type: 'SC', amount: 5 })
  })

  it('resolves brand-owned daily-login grants before falling back to the shared table', () => {
    expect(resolveDailyGrants('jackpota', 3)).toEqual([
      { type: 'GC', amount: 200_000 },
      { type: 'SC', amount: 1 },
    ])
    expect(resolveDailyGrants('jackpota', 6)).toEqual([{ type: 'FS', amount: 10 }])
    expect(resolveDailyGrants('megabonanza', 3)).toEqual([
      { type: 'GC', amount: 500 },
      { type: 'SC', amount: 0.25 },
    ])
    expect(resolveDailyGrants('spindoo', 3)).toEqual([{ type: 'GC', amount: 10_000 }])
  })
})
