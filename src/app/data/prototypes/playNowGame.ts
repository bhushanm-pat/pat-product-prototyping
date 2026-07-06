import type { BrandId } from '@/app/brands'
import { getLobbyCategories } from '@/app/data/getLobbyGames'

/**
 * Brands that receive direct play continuation prototypes.
 */
export const PLAY_NOW_BRANDS = new Set<BrandId>(['jackpota', 'megabonanza'])

/**
 * Returns the first real lobby game for direct play continuation.
 *
 * @param brandId - Active app brand.
 * @returns A game code from the brand lobby catalog, or null when the catalog is empty.
 */
export function getPlayNowGameCode(brandId: BrandId): string | null {
  const firstCategory = getLobbyCategories(brandId).find((category) => category.products.length > 0)
  return firstCategory?.products[0]?.code ?? null
}
