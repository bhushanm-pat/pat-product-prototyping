/**
 * Album promo ("Town Events") rows for the backoffice Collectibles section.
 *
 * Adapts the shared promo schedule into Retool list/editor rows. Like every
 * other BO editor in this mock, authoring edits a local copy — there is no
 * live wire into the phone mock (the app reads the same shared seed).
 */

import { ALBUM_PROMO_SEED, type AlbumPromoConfig } from '@/shared/gamification/albumPromos'
import { CARD_COLLECTION_CONFIGS } from '@/shared/gamification/cardCollections'

export type AlbumPromoRow = AlbumPromoConfig

/** Blank promo used by the editor's create mode. */
export const EMPTY_ALBUM_PROMO: AlbumPromoConfig = {
  code: '',
  type: 'pack-boom',
  name: '',
  albumCode: '',
  param: 1,
  startsAt: '',
  endsAt: '',
  draft: true,
  owner: '',
  modified_at: '',
}

/** Returns the authored promo rows (fresh copy per call). */
export function albumPromoRows(): AlbumPromoRow[] {
  return ALBUM_PROMO_SEED.map((promo) => ({ ...promo }))
}

/**
 * Resolves one promo row for the editor by code.
 *
 * @param code - Promo code from the list selection, or null for create mode.
 * @returns A serializable row object, or an empty object when not found.
 */
export function loadedAlbumPromo(code: string | null): Record<string, unknown> {
  if (code === null || code.length === 0) return {}
  const promo = ALBUM_PROMO_SEED.find((p) => p.code === code)
  return promo ? { ...promo } : {}
}

/**
 * Facts about a target collection the promo editor validates against.
 *
 * @param albumCode - Collection config code.
 * @returns Season window and set codes, or null when the code is unknown.
 */
export function albumFactsForPromo(
  albumCode: string,
): { startDate: string; endDate: string; setCodes: readonly string[] } | null {
  const config = CARD_COLLECTION_CONFIGS.find((c) => c.code === albumCode)
  if (!config) return null
  return {
    startDate: config.startDate,
    endDate: config.endDate,
    setCodes: config.sets.map((set) => set.code),
  }
}
