import { useBrandStore } from '@/app/brands/brandStore'
import type { Album } from './albumTypes'

/**
 * Resolves the active album for a brand: a brand-targeted active album wins,
 * otherwise the generic active album (no targetBrands) serves the brand.
 *
 * @param albums - Album list to search.
 * @param brandId - Active brand id.
 * @returns The brand's active album, or undefined when none qualifies.
 */
export function selectActiveAlbumForBrand(albums: Album[], brandId: string): Album | undefined {
  const active = albums.filter((a) => a.status === 'active')
  return active.find((a) => a.targetBrands?.includes(brandId)) ?? active.find((a) => a.targetBrands === undefined)
}

/**
 * Resolves the active album for the currently selected brand (non-reactive
 * store read for store actions).
 *
 * @param albums - Album list to search.
 * @returns The current brand's active album, or undefined.
 */
export function getActiveAlbumForCurrentBrand(albums: Album[]): Album | undefined {
  return selectActiveAlbumForBrand(albums, useBrandStore.getState().activeBrandId)
}
