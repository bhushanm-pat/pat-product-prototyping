/**
 * Frontier Trail — data layer
 *
 * Brand gate and tuning constants for the MegaBonanza collection loop:
 * the play-linked Trail Meter, the lobby Journal tile, and the drawer entry.
 *
 * Scoped to MegaBonanza only (user mandate for the 2026-06-10 prototype run,
 * logged in the run's decisions.md) — narrower than the usual four-brand
 * prototype target list on purpose.
 */

import type { BrandId } from '@/app/brands/_types'
import { TRAIL_METER_BASE_TARGET } from '@/shared/gamification/albumPromos'
import { CARD_COLLECTION_CONFIGS, type CardCollectionConfig } from '@/shared/gamification/cardCollections'

/** Brands the Frontier Trail surfaces render on. */
export const FRONTIER_TRAIL_BRANDS: ReadonlySet<BrandId> = new Set<BrandId>(['megabonanza'])

/** Settled spins required to fill the Trail Meter and earn one pack (shared base so promo copy stays truthful). */
export const TRAIL_METER_TARGET = TRAIL_METER_BASE_TARGET

/** Hard daily cap on meter-earned packs (HC-3/HC-4 control — displayed in the UI, never silent). */
export const TRAIL_METER_DAILY_CAP = 2

/** Ticks remaining at or below which the meter enters its near-full state. */
export const TRAIL_METER_NEAR_FULL_REMAINING = 2

/** Hours remaining at or below which the Journal tile shows the ending-soon countdown state. */
export const FRONTIER_ENDING_SOON_HOURS = 72

/**
 * Returns whether the Frontier Trail surfaces are available for a brand.
 *
 * @param brandId - Brand to test.
 * @returns `true` only for megabonanza.
 * @example isFrontierTrailSupported('playfame') // false
 */
export function isFrontierTrailSupported(brandId: BrandId): boolean {
  return FRONTIER_TRAIL_BRANDS.has(brandId)
}

/** Star price of one Wild Horseshoe (steep on purpose: 1.5x the best star pack). */
export const WILD_CARD_STAR_PRICE = 150

/** Hard per-season Wild Horseshoe cap — always displayed, never silent (HC-8). */
export const WILD_CARD_SEASON_CAP = 2

/**
 * Returns whether an album is the wild-card-enabled one. Wild surfaces gate on
 * the ALBUM (not just the brand) so past albums and other brands' albums
 * render byte-identical even while a wild card is held.
 *
 * @param album - Album id and status to test.
 * @returns `true` only for the active brand-targeted frontier album.
 */
export function isWildCardAlbum(album: { id: string; status: string } | null | undefined): boolean {
  return album !== null && album !== undefined && album.id === 'album-frontier-trail-s4' && album.status === 'active'
}

/** Stars per banked next-season Basic Pack — deliberately worse than the live
 * 15-star exchange price so the vault is salvage, never a hoarding strategy. */
export const VAULT_STAR_RATE = 40

/** Maximum packs the Trail Vault banks at season close. */
export const VAULT_PACK_CAP = 3

/** Window before season end in which the journal shows the vault preview. */
export const FINAL_WINDOW_MS = 7 * 24 * 60 * 60 * 1000

/** Window before season end in which the wild row shows live remaining usability. */
export const WILD_FINAL_DISCLOSURE_MS = 24 * 60 * 60 * 1000

/**
 * Returns whether an album's season is still open at `nowMs`.
 *
 * @param album - Album end date holder.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns `true` while the authored end date has not passed.
 */
export function isSeasonOpen(album: { endDate: string } | null | undefined, nowMs: number): boolean {
  return album !== null && album !== undefined && nowMs < Date.parse(album.endDate)
}

/**
 * Returns the authored next-season collection config for an album's lineage,
 * if one exists in any authoring status. Lineage is the album's collection
 * code with its season suffix stripped (`frontier-trail-s4` → `frontier-trail`),
 * and "next" means exactly one season above the album's own config.
 *
 * Powers the season-recap tease and the demo-harness "start next season"
 * authoring simulation — both read the BO-authored pipeline instead of
 * inventing a parallel next-season notion.
 *
 * @param albumId - Album id (`album-<collection code>`).
 * @returns The next season's config, or null when none is authored.
 * @example getNextSeasonConfig('album-frontier-trail-s4')?.season // 5
 */
export function getNextSeasonConfig(albumId: string): CardCollectionConfig | null {
  const code = albumId.replace(/^album-/, '')
  const current = CARD_COLLECTION_CONFIGS.find((config) => config.code === code)
  if (!current) return null
  const stem = code.replace(/-s\d+$/, '')
  return (
    CARD_COLLECTION_CONFIGS.find(
      (config) => config.code.replace(/-s\d+$/, '') === stem && config.season === current.season + 1,
    ) ?? null
  )
}
