/**
 * MegaBonanza bundle merchandising data.
 *
 * Mock-API boundary (docs/api.md) for the MegaBonanza bundle remix: the
 * random-reward component is sold as a wild-west Frontier Chest instead of a
 * prize wheel. Chest contents stay on the shared `wheelRewards` model — the
 * random-reward engine is unchanged; only naming and presentation differ.
 * Consumed by MBStorefront via {@link getMegaBonanzaBundles} and gated for
 * the post-purchase reveal via {@link isChestRevealSupported}.
 */

import type { BrandId } from '@/app/brands'
import type { BundleOffer } from '@/app/types/shopNew'

/** Brands whose post-purchase random reward opens as a Frontier Chest. */
const CHEST_REVEAL_BRANDS: ReadonlySet<BrandId> = new Set<BrandId>(['megabonanza'])

/**
 * Whether the brand presents the bundle random reward as a chest reveal
 * (instead of the shared bonus wheel overlay).
 *
 * @param brandId - Active brand identifier.
 * @returns True when the chest reveal presentation applies.
 * @example isChestRevealSupported('megabonanza') // true
 */
export function isChestRevealSupported(brandId: BrandId): boolean {
  return CHEST_REVEAL_BRANDS.has(brandId)
}

/**
 * Returns the MegaBonanza-remixed bundles derived from the shared base
 * bundles. Wheel-bearing bundles gain chest naming; unknown bundles pass
 * through unchanged.
 *
 * @param bundles - Shared base bundles (e.g. from `getBundles()`).
 * @returns MegaBonanza bundle list in the same order as the input.
 */
export function getMegaBonanzaBundles(bundles: BundleOffer[]): BundleOffer[] {
  return bundles.map((bundle) => {
    if (bundle.id === 'bundle-vip') {
      return {
        ...bundle,
        title: 'Frontier Chest Bundle',
        componentBreakdown: bundle.componentBreakdown.map((component) =>
          component.label === 'Random Reward Spin'
            ? { ...component, label: 'Frontier Chest (random reward)' }
            : component,
        ),
      }
    }

    if (bundle.id === 'bundle-collector') {
      return {
        ...bundle,
        componentBreakdown: bundle.componentBreakdown.map((component) =>
          component.label === 'Random Reward Spin'
            ? { ...component, label: 'Frontier Chest (random reward)' }
            : component,
        ),
      }
    }

    return bundle
  })
}
