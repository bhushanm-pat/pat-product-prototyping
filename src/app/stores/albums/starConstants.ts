/**
 * Star Constants
 *
 * Shared constants for the Stars currency system.
 * Extracted to avoid circular imports between useAlbumStore and useCardSelectionStore.
 */

import { getPromoEffectsNow } from '@/app/stores/features/prototypes/usePromoScheduleStore'

/** Stars earned per card by rarity when recycling */
export const STAR_VALUES: Record<1 | 2 | 3 | 4 | 5, number> = {
  1: 1,
  2: 3,
  3: 8,
  4: 20,
  5: 50,
}

/**
 * Star credit per card with any live Double Stars window applied. The one
 * source for credit, preview, and display — using it at every site keeps the
 * promised and the paid amounts identical (HC-8).
 *
 * @param rarity - Card rarity (1-5 stars).
 * @param albumId - Album the recycle/duplicate belongs to (promos resolve per album).
 * @param nowMs - Current time in epoch milliseconds (defaults to now).
 * @returns Stars credited for one recycled/duplicate copy right now.
 */
export function getEffectiveStarValue(rarity: 1 | 2 | 3 | 4 | 5, albumId: string | undefined, nowMs?: number): number {
  return STAR_VALUES[rarity] * getPromoEffectsNow(albumId, nowMs).starMultiplier
}

/** Star icon path */
export const STAR_ICON = '/assets/images/icons/star.webp'
