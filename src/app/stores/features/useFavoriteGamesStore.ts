import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import type { LobbyGame } from '@/app/data/getLobbyGames'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

const MAX_FAVORITES_PER_BRAND = 8
const EMPTY_FAVORITES: FavoriteGame[] = []

export interface FavoriteGame extends LobbyGame {
  savedAt: number
}

interface FavoriteGamesState {
  favoritesByBrand: Partial<Record<BrandId, FavoriteGame[]>>
}

interface FavoriteGamesActions {
  addFavorite: (brandId: BrandId, game: LobbyGame, savedAt?: number) => void
  removeFavorite: (brandId: BrandId, gameCode: string) => void
  toggleFavorite: (brandId: BrandId, game: LobbyGame, savedAt?: number) => void
  reset: () => void
}

type FavoriteGamesStore = FavoriteGamesState & FavoriteGamesActions

function toFavoriteGame(game: LobbyGame, savedAt: number): FavoriteGame {
  return {
    ...game,
    savedAt,
  }
}

/** Returns whether the active brand uses the personal Favorite Hotlist prototype. */
export function isFavoriteHotlistSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

/** Stores player-saved games for the Favorite Hotlist prototype. */
export const useFavoriteGamesStore = create<FavoriteGamesStore>()(
  persist(
    (set, get) => ({
      favoritesByBrand: {},

      addFavorite: (brandId, game, savedAt = Date.now()) => {
        if (!isFavoriteHotlistSupported(brandId)) return

        const current = get().favoritesByBrand[brandId] ?? EMPTY_FAVORITES
        const withoutGame = current.filter((favorite) => favorite.code !== game.code)
        const next = [toFavoriteGame(game, savedAt), ...withoutGame].slice(0, MAX_FAVORITES_PER_BRAND)

        set((state) => ({
          favoritesByBrand: {
            ...state.favoritesByBrand,
            [brandId]: next,
          },
        }))
      },

      removeFavorite: (brandId, gameCode) => {
        const current = get().favoritesByBrand[brandId] ?? EMPTY_FAVORITES
        const next = current.filter((favorite) => favorite.code !== gameCode)

        set((state) => ({
          favoritesByBrand: {
            ...state.favoritesByBrand,
            [brandId]: next,
          },
        }))
      },

      toggleFavorite: (brandId, game, savedAt = Date.now()) => {
        const current = get().favoritesByBrand[brandId] ?? EMPTY_FAVORITES
        const isFavorite = current.some((favorite) => favorite.code === game.code)

        if (isFavorite) {
          get().removeFavorite(brandId, game.code)
          return
        }

        get().addFavorite(brandId, game, savedAt)
      },

      reset: () => {
        set({ favoritesByBrand: {} })
      },
    }),
    {
      name: 'favorite-hotlist-state',
      partialize: (state) => ({ favoritesByBrand: state.favoritesByBrand }),
    },
  ),
)

/** Returns favorite games for a brand. */
export function useFavoriteGamesForBrand(brandId: BrandId): FavoriteGame[] {
  return useFavoriteGamesStore(useShallow((state) => state.favoritesByBrand[brandId] ?? EMPTY_FAVORITES))
}

/** Returns favorite state for one game. */
export function useFavoriteGameState(brandId: BrandId, gameCode?: string | null) {
  return useFavoriteGamesStore(
    useShallow((state) => {
      const favorites = state.favoritesByBrand[brandId] ?? EMPTY_FAVORITES
      return {
        favoriteCount: favorites.length,
        isFavorite: gameCode ? favorites.some((favorite) => favorite.code === gameCode) : false,
      }
    }),
  )
}

/** Returns Favorite Hotlist store actions. */
export function useFavoriteGameActions() {
  return useFavoriteGamesStore(
    useShallow((state) => ({
      addFavorite: state.addFavorite,
      removeFavorite: state.removeFavorite,
      toggleFavorite: state.toggleFavorite,
      reset: state.reset,
    })),
  )
}
