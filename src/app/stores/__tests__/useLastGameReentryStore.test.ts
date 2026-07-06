import { describe, expect, it, beforeEach } from 'vitest'

import {
  getSpinsLeft,
  isLastGameReentrySupported,
  useLastGameReentryStore,
} from '@/app/stores/features/useLastGameReentryStore'
import type { LobbyGame } from '@/app/data/getLobbyGames'

const GAME: LobbyGame = {
  code: 'oa_power_sun',
  title: 'Power Sun',
  supplierCode: '3oaks',
}

describe('useLastGameReentryStore', () => {
  beforeEach(() => {
    useLastGameReentryStore.getState().reset()
  })

  it('excludes PlayFame', () => {
    expect(isLastGameReentrySupported('playfame')).toBe(false)

    useLastGameReentryStore.getState().recordLastGame('playfame', {
      game: GAME,
      lineCount: 9,
      betPerLine: 10,
      totalBet: 90,
      spinsLeft: 11,
      spinCount: 1,
      lastWinAmount: 0,
    })

    expect(useLastGameReentryStore.getState().lastGamesByBrand).toStrictEqual({})
  })

  it('records the latest non-PlayFame game setup', () => {
    useLastGameReentryStore.getState().recordLastGame('spindoo', {
      game: GAME,
      lineCount: 3,
      betPerLine: 10,
      totalBet: 30,
      spinsLeft: 33,
      spinCount: 2,
      lastWinAmount: 12,
    })

    expect(useLastGameReentryStore.getState().lastGamesByBrand.spindoo).toMatchObject({
      game: GAME,
      lineCount: 3,
      totalBet: 30,
      spinsLeft: 33,
      spinCount: 2,
      lastWinAmount: 12,
      fueledAt: null,
    })
  })

  it('keeps fueled state for the same game and clears it for a different game', () => {
    useLastGameReentryStore.getState().recordLastGame('spindoo', {
      game: GAME,
      lineCount: 9,
      betPerLine: 10,
      totalBet: 90,
      spinsLeft: 11,
      spinCount: 1,
      lastWinAmount: 0,
    })
    useLastGameReentryStore.getState().markFueled('spindoo')

    const fueledAt = useLastGameReentryStore.getState().lastGamesByBrand.spindoo?.fueledAt
    expect(fueledAt).toBeTypeOf('number')

    useLastGameReentryStore.getState().recordLastGame('spindoo', {
      game: GAME,
      lineCount: 3,
      betPerLine: 10,
      totalBet: 30,
      spinsLeft: 33,
      spinCount: 2,
      lastWinAmount: 0,
    })
    expect(useLastGameReentryStore.getState().lastGamesByBrand.spindoo?.fueledAt).toBe(fueledAt)

    useLastGameReentryStore.getState().recordLastGame('spindoo', {
      game: { ...GAME, code: 'oa_lucky_penny', title: 'Lucky Penny' },
      lineCount: 9,
      betPerLine: 10,
      totalBet: 90,
      spinsLeft: 11,
      spinCount: 0,
      lastWinAmount: null,
    })

    expect(useLastGameReentryStore.getState().lastGamesByBrand.spindoo?.fueledAt).toBeNull()
  })

  it('computes whole spins left from balance and total bet', () => {
    expect(getSpinsLeft(1000, 90)).toBe(11)
    expect(getSpinsLeft(29, 30)).toBe(0)
    expect(getSpinsLeft(90, 90)).toBe(1)
  })

  it('returns zero spins left for invalid bets and balances', () => {
    expect(getSpinsLeft(1000, 0)).toBe(0)
    expect(getSpinsLeft(1000, -10)).toBe(0)
    expect(getSpinsLeft(Number.NaN, 30)).toBe(0)
    expect(getSpinsLeft(1000, Number.POSITIVE_INFINITY)).toBe(0)
    expect(getSpinsLeft(-50, 30)).toBe(0)
  })
})
