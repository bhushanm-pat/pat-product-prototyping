import { useMemo } from 'react'
import { useLocation } from 'react-router-dom'

import { useBrandId } from '@/app/brands'
import { resolveLobbyCategoryForPath } from '@/app/data/getLobbyGames'
import { isFavoriteHotlistSupported, useFavoriteGamesForBrand } from '@/app/stores/features/useFavoriteGamesStore'

/**
 * Resolve current route to a brand-specific lobby category.
 *
 * @returns Resolved lobby category for current pathname
 *
 * @example
 * ```tsx
 * const category = useResolvedLobbyCategory()
 * ```
 */
export function useResolvedLobbyCategory() {
  const brandId = useBrandId()
  const location = useLocation()
  const favoriteGames = useFavoriteGamesForBrand(brandId)

  return useMemo(() => {
    const category = resolveLobbyCategoryForPath(brandId, location.pathname)
    if (category.code !== 'favorites' || !isFavoriteHotlistSupported(brandId)) return category

    return {
      ...category,
      products: favoriteGames,
    }
  }, [brandId, favoriteGames, location.pathname])
}
