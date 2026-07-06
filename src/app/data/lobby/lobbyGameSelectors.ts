import type { BrandId } from '@/app/brands'
import { getLobbyCategories, getLobbyData, type LobbyGame } from '@/app/data/lobby/lobbyData'

/**
 * Get all games from the lobby data for a given brand.
 * Returns deduplicated list preserving first occurrence.
 */
export function getLobbyGames(brandId: BrandId): LobbyGame[] {
  const data = getLobbyData(brandId)
  const games: LobbyGame[] = []
  const seen = new Set<string>()

  for (const category of data.categories) {
    for (const product of category.products) {
      if (!seen.has(product.code)) {
        seen.add(product.code)
        games.push(product)
      }
    }
  }

  return games
}

/**
 * Get one lobby game by code for a given brand.
 */
export function getLobbyGameByCode(brandId: BrandId, gameCode: string): LobbyGame | null {
  return getLobbyGames(brandId).find((game) => game.code === gameCode) ?? null
}

/** Lobby category codes that hold the player's recently played games across brands. */
const RECENTLY_PLAYED_CATEGORY_CODES = ['recently-played', 'last_played']

/**
 * Get the player's recently played games for a brand from lobby mock data.
 *
 * Falls back to the first populated category so the row is never empty in the
 * mock. Used by profile surfaces that mirror the lobby "recently played" row.
 *
 * @param brandId - Active brand id.
 * @param limit - Maximum number of games to return.
 * @returns Recently played lobby games, capped at `limit`.
 */
export function getRecentlyPlayedGames(brandId: BrandId, limit = 12): LobbyGame[] {
  const categories = getLobbyCategories(brandId)
  const recent =
    categories.find((category) => RECENTLY_PLAYED_CATEGORY_CODES.includes(category.code)) ??
    categories.find((category) => category.products.length > 0)

  return (recent?.products ?? []).slice(0, limit)
}
