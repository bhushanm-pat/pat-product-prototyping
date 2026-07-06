import type { BrandId } from '@/app/brands'
import { getLobbyCategories, type LobbyGame } from '@/app/data/getLobbyGames'
import { isPrototypeTargetBrand } from '@/app/data/prototypes/targetBrands'

export interface SearchRescueSet {
  query: string
  games: LobbyGame[]
}

const CATEGORY_PRIORITY = ['top', 'recommend', 'recnew', 'new', 'PTF', 'HAW', 'GCT', 'JPTEXCL', 'infinite', 'slots']

/** Returns whether the active brand can show Search Rescue. */
export function isSearchRescueSupported(brandId: BrandId): boolean {
  return isPrototypeTargetBrand(brandId)
}

function scoreGame(query: string, game: LobbyGame): number {
  const haystack = `${game.title} ${game.supplierCode} ${(game.tags ?? []).join(' ')}`.toLowerCase()
  return query
    .split(/\s+/)
    .filter(Boolean)
    .reduce((score, token) => score + (haystack.includes(token.slice(0, 3)) ? 2 : 0), 0)
}

function getQueryOffset(query: string, size: number): number {
  if (size <= 0) return 0

  return Array.from(query).reduce((sum, char) => sum + char.charCodeAt(0), 0) % size
}

function dedupeGames(games: LobbyGame[]): LobbyGame[] {
  const seen = new Set<string>()
  return games.filter((game) => {
    if (seen.has(game.code)) return false
    seen.add(game.code)
    return true
  })
}

/** Builds a deterministic rescue set for a typed no-results search query. */
export function getSearchRescueSet(brandId: BrandId, rawQuery: string): SearchRescueSet | null {
  const query = rawQuery.trim()
  if (!query || !isSearchRescueSupported(brandId)) return null

  const categories = getLobbyCategories(brandId)
  const preferredGames = CATEGORY_PRIORITY.flatMap(
    (code) => categories.find((category) => category.code === code)?.products ?? [],
  )
  const fallbackGames = categories.flatMap((category) => category.products)
  const games = dedupeGames([...preferredGames, ...fallbackGames])
  const normalizedQuery = query.toLowerCase()
  const scoredGames = [...games].sort((a, b) => scoreGame(normalizedQuery, b) - scoreGame(normalizedQuery, a))
  const offset = getQueryOffset(normalizedQuery, scoredGames.length)
  const rotatedGames = [...scoredGames.slice(offset), ...scoredGames.slice(0, offset)]

  return {
    query,
    games: rotatedGames.slice(0, 3),
  }
}
