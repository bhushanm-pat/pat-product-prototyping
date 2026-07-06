import { describe, expect, it } from 'vitest'

import { getLobbyCategories, getLobbyCategoryRoute, resolveLobbyCategoryForPath } from '@/app/data/getLobbyGames'

describe('getLobbyCategories', () => {
  it('exposes typed brand lobby categories through the app data boundary', () => {
    const playfameCategories = getLobbyCategories('playfame')
    const megaBonanzaCategories = getLobbyCategories('megabonanza')

    expect(playfameCategories.find((category) => category.code === 'recommend')?.title).toBe('Recommended')
    expect(megaBonanzaCategories.find((category) => category.code === 'recommend')?.title).toBe('Top Games')
  })
})

describe('getLobbyCategoryRoute', () => {
  it('uses MegaBonanza production routes for known categories', () => {
    expect(getLobbyCategoryRoute('megabonanza', 'hold-and-win')).toBe('/games/slots/hold-and-win')
    expect(getLobbyCategoryRoute('megabonanza', 'live-casino')).toBe('/games/live-dealer')
    expect(getLobbyCategoryRoute('megabonanza', 'exclusive')).toBe('/games/slots/exclusive-gc')
  })

  it('keeps MegaBonanza local-only prototype categories reachable', () => {
    expect(getLobbyCategoryRoute('megabonanza', 'paddys-picks')).toBe('/games/slots/paddys-picks')

    const category = resolveLobbyCategoryForPath('megabonanza', '/games/slots/paddys-picks')
    expect(category.code).toBe('paddys-picks')
    expect(category.title).toBe("Paddy's Picks")
  })

  it('preserves PlayFame swimlane navigation with internal category routes', () => {
    expect(getLobbyCategoryRoute('playfame', 'recommend')).toBe('/games/slots/recommend')
    expect(getLobbyCategoryRoute('playfame', 'HAW')).toBe('/games/slots/HAW')
  })

  it('uses Jackpota production routes for known categories', () => {
    expect(getLobbyCategoryRoute('jackpota', 'recommend')).toBe('/games/slots/best-for-you')
    expect(getLobbyCategoryRoute('jackpota', 'JPTEXCL')).toBe('/games/slots/jackpotaexclusive')
    expect(getLobbyCategoryRoute('jackpota', 'HAW')).toBe('/games/slots/hold-and-win')
    expect(getLobbyCategoryRoute('jackpota', 'last_played')).toBe('/games/slots/recently-played')
  })

  it('resolves Jackpota production paths to Jackpota category codes', () => {
    const popularCategory = resolveLobbyCategoryForPath('jackpota', '/games/slots/popular')

    expect(popularCategory.code).toBe('top')
    expect(popularCategory.title).toBe('Trending')
    expect(popularCategory.products.slice(0, 3).map((product) => product.title)).toEqual([
      "Jackpota's Diamonds",
      'Fire Express 2: Hold and Win',
      'Voltage Blitz Rapid',
    ])
    expect(resolveLobbyCategoryForPath('jackpota', '/games/slots/jackpotaexclusive').code).toBe('JPTEXCL')
    expect(resolveLobbyCategoryForPath('jackpota', '/games/slots/spins-and-wins').code).toBe('SNW')
  })
})
