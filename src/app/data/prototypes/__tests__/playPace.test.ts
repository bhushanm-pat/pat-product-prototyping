import { describe, expect, it } from 'vitest'

import {
  formatPlayPaceDelta,
  formatPlayPaceElapsed,
  getGameCodeFromPathname,
  getPlayPaceDeltas,
  getPlayPaceStats,
  isPlayPaceSupportedBrand,
  type PlayPaceBrandState,
} from '@/app/data/prototypes/playPace'

const T0 = new Date('2026-06-06T21:30:00').getTime()

function state(overrides: Partial<PlayPaceBrandState> = {}): PlayPaceBrandState {
  return {
    startedAt: T0,
    lastSeenAt: T0,
    lastPathname: '/home',
    routeCount: 1,
    gameCodes: [],
    walletBaseline: { gc: 10000, sc: 1000 },
    walletCurrent: { gc: 10000, sc: 1000 },
    ...overrides,
  }
}

describe('playPace data helpers', () => {
  it('supports exactly target brands', () => {
    expect(isPlayPaceSupportedBrand('megabonanza')).toBe(true)
    expect(isPlayPaceSupportedBrand('jackpota')).toBe(true)
    expect(isPlayPaceSupportedBrand('spindoo')).toBe(true)
    expect(isPlayPaceSupportedBrand('ace')).toBe(true)
    expect(isPlayPaceSupportedBrand('playfame')).toBe(false)
  })

  it('formats elapsed current-visit time', () => {
    expect(formatPlayPaceElapsed(T0, T0 + 30_000)).toBe('<1m')
    expect(formatPlayPaceElapsed(T0, T0 + 17 * 60_000)).toBe('17m')
    expect(formatPlayPaceElapsed(T0, T0 + 75 * 60_000)).toBe('1h 15m')
  })

  it('formats signed live wallet deltas separately by currency', () => {
    expect(formatPlayPaceDelta(1500.4, 'GC')).toBe('+1,500')
    expect(formatPlayPaceDelta(-12.345, 'SC')).toBe('-12.35')
    expect(formatPlayPaceDelta(0, 'SC')).toBe('0.00')
  })

  it('builds compact stats without historical claims', () => {
    const stats = getPlayPaceStats(
      state({
        gameCodes: ['wolf-gold', 'aztec-fire'],
        walletCurrent: { gc: 10500, sc: 997.5 },
      }),
      T0 + 5 * 60_000,
    )

    expect(stats).toEqual([
      { label: 'Visit', value: '5m' },
      { label: 'Games', value: '2' },
      { label: 'GC change', value: '+500' },
      { label: 'SC change', value: '-2.50' },
    ])
    expect(getPlayPaceDeltas(null)).toEqual({ gc: 0, sc: 0 })
  })

  it('extracts game code from app route pathnames', () => {
    expect(getGameCodeFromPathname('/game/oa_power_sun')).toBe('oa_power_sun')
    expect(getGameCodeFromPathname('/game/space%20wolf')).toBe('space wolf')
    expect(getGameCodeFromPathname('/home')).toBeNull()
  })
})
