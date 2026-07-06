/**
 * Prototype target brands — app-side single source of truth.
 *
 * The four prototype casino brands (megabonanza, jackpota, spindoo, ace) —
 * never PlayFame. Derived from the shared gamification constant so the app
 * gating list can never silently diverge from the shared one when a brand is
 * added. `SharedBrandId` and `BrandId` are the same union, so the shared list
 * is already `BrandId`-typed; this module just narrows it to the app alias and
 * exposes set/predicate forms for the various prototype gates.
 */

import type { BrandId } from '@/app/brands/_types'
import { GAMIFICATION_TARGET_BRANDS } from '@/shared/gamification/achievements'

/** The four prototype target brands as an ordered `BrandId` list. */
export const PROTOTYPE_TARGET_BRAND_LIST: ReadonlyArray<BrandId> = GAMIFICATION_TARGET_BRANDS

/** The four prototype target brands as a membership set. */
export const PROTOTYPE_TARGET_BRANDS: ReadonlySet<BrandId> = new Set<BrandId>(PROTOTYPE_TARGET_BRAND_LIST)

/**
 * Returns whether a brand is one of the four prototype target brands.
 *
 * @param brandId - Brand to test.
 * @returns `true` for megabonanza, jackpota, spindoo, or ace; `false` for playfame.
 * @example isPrototypeTargetBrand('playfame') // false
 */
export function isPrototypeTargetBrand(brandId: BrandId): boolean {
  return PROTOTYPE_TARGET_BRANDS.has(brandId)
}
