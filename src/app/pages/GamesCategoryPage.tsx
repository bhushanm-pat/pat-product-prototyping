/**
 * GamesCategoryPage
 *
 * Route-level games category coordinator for production-shaped `/games/*`
 * paths.
 */

import { useBrandSlot } from '@/app/brands'

/**
 * Displays the active brand's games category page.
 *
 * @returns Active brand games category page
 *
 * @example
 * ```tsx
 * <GamesCategoryPage />
 * ```
 */
export function GamesCategoryPage() {
  const GamesCategoryPageSlot = useBrandSlot('games-category-page')

  if (!GamesCategoryPageSlot) return null

  return <GamesCategoryPageSlot />
}

export default GamesCategoryPage
