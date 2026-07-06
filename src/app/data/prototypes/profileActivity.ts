import type { BrandId } from '@/app/brands'
import { getLobbyCategories, getLobbyGames, type LobbyGame } from '@/app/data/getLobbyGames'

const DEFAULT_ACTIVITY_CATEGORY_PRIORITY = ['recommend', 'top', 'new', 'slots'] as const

const PROFILE_ACTIVITY_CATEGORY_PRIORITY: Partial<Record<BrandId, readonly string[]>> = {
  jackpota: ['top', 'recommend', 'JPTEXCL', 'new', 'slots'],
  megabonanza: ['recommend', 'paddys-picks', 'exclusive', 'new', 'slots'],
}

export interface ProfileActivityHints {
  nextGame: LobbyGame | null
  suggestedFavorites: LobbyGame[]
}

function pickDistinctGames(games: readonly LobbyGame[], limit: number): LobbyGame[] {
  const seen = new Set<string>()
  const picked: LobbyGame[] = []

  for (const game of games) {
    if (seen.has(game.code)) continue

    seen.add(game.code)
    picked.push(game)
    if (picked.length >= limit) break
  }

  return picked
}

/** Returns real catalog games for empty profile activity rows without faking player history. */
export function getProfileActivityHints(brandId: BrandId, favoriteLimit = 3): ProfileActivityHints {
  const categoryPriority = PROFILE_ACTIVITY_CATEGORY_PRIORITY[brandId] ?? DEFAULT_ACTIVITY_CATEGORY_PRIORITY
  const categories = getLobbyCategories(brandId)
  const prioritizedGames = categoryPriority.flatMap(
    (categoryCode) => categories.find((category) => category.code === categoryCode)?.products ?? [],
  )
  const fallbackGames = getLobbyGames(brandId)
  const suggestedFavorites = pickDistinctGames([...prioritizedGames, ...fallbackGames], favoriteLimit)

  return {
    nextGame: suggestedFavorites[0] ?? fallbackGames[0] ?? null,
    suggestedFavorites,
  }
}
