import { afterEach, describe, expect, it } from 'vitest'

import type { BrandId } from '@/app/brands'
import type { LobbyGame } from '@/app/data/getLobbyGames'
import { isFavoriteHotlistSupported, useFavoriteGamesStore } from '@/app/stores/features/useFavoriteGamesStore'

function game(index: number): LobbyGame {
  return {
    code: `game-${String(index)}`,
    title: `Game ${String(index)}`,
    supplierCode: 'test-supplier',
  }
}

function favoritesFor(brandId: BrandId) {
  return useFavoriteGamesStore.getState().favoritesByBrand[brandId] ?? []
}

describe('useFavoriteGamesStore', () => {
  afterEach(() => {
    useFavoriteGamesStore.getState().reset()
  })

  it('does not enable Favorite Hotlist state for PlayFame creator brand', () => {
    expect(isFavoriteHotlistSupported('playfame')).toBe(false)

    useFavoriteGamesStore.getState().addFavorite('playfame', game(1))

    expect(favoritesFor('playfame')).toEqual([])
  })

  it('toggles saved games per brand without leaking between brands', () => {
    const first = game(1)

    useFavoriteGamesStore.getState().toggleFavorite('spindoo', first, 1_800_000)

    expect(favoritesFor('spindoo')).toHaveLength(1)
    expect(favoritesFor('spindoo')[0]).toMatchObject(first)
    expect(favoritesFor('spindoo')[0]?.savedAt).toBe(1_800_000)
    expect(favoritesFor('ace')).toEqual([])

    useFavoriteGamesStore.getState().toggleFavorite('spindoo', first)

    expect(favoritesFor('spindoo')).toEqual([])
  })

  it('keeps newest saves first and caps each brand to eight games', () => {
    for (let index = 1; index <= 9; index += 1) {
      useFavoriteGamesStore.getState().addFavorite('jackpota', game(index), index * 1_000)
    }

    expect(favoritesFor('jackpota').map((favorite) => favorite.code)).toEqual([
      'game-9',
      'game-8',
      'game-7',
      'game-6',
      'game-5',
      'game-4',
      'game-3',
      'game-2',
    ])
    expect(favoritesFor('jackpota').map((favorite) => favorite.savedAt)).toEqual([
      9_000, 8_000, 7_000, 6_000, 5_000, 4_000, 3_000, 2_000,
    ])
  })

  it('refreshes saved metadata when re-saving an existing game', () => {
    const first = game(1)

    useFavoriteGamesStore.getState().addFavorite('megabonanza', first, 1_000)
    useFavoriteGamesStore.getState().addFavorite('megabonanza', first, 2_000)

    expect(favoritesFor('megabonanza')).toHaveLength(1)
    expect(favoritesFor('megabonanza')[0]?.savedAt).toBe(2_000)
  })
})
