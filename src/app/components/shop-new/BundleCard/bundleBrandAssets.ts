/**
 * Bundle card brand asset overrides.
 *
 * Config-driven replacement for inline `brandId === 'jackpota'` ternaries in
 * BundleCard. Each brand may override a subset of the shared defaults; the
 * component resolves the effective assets once via {@link resolveBundleBrandAssets}.
 */

import type { BrandId } from '@/app/brands'
import type { BundleOffer } from '@/app/types/shopNew'

/** Background key used to pick a brand-specific hero image. */
type BundleBackgroundKey = BundleOffer['backgroundKey']

/**
 * Resolved bundle assets for the active brand. Every field is concrete after
 * merging the per-brand override table over {@link DEFAULT_BUNDLE_ASSETS}.
 */
export interface ResolvedBundleBrandAssets {
  /** Icon shown on the Free Spins extras chip. */
  freeSpinsIcon: string
  /** Image shown on the Wheel extras chip. */
  wheelImage: string
  /** Display name of the random reward on the extras chip (e.g. "Frontier Chest"). */
  wheelName: string
  /** Optional sub-detail line on the Wheel extras chip; defaults to the top prize. */
  wheelDetail?: string
  /** Per-background hero image overrides, tried before the shared fallback. */
  heroImageByBackground?: Partial<Record<BundleBackgroundKey, string>>
  /**
   * Overrides the buy-button sub-label. When omitted, the component keeps its
   * default primary/secondary bundle wording.
   */
  buySubLabel?: string
}

/** Shared defaults applied to every brand that does not override a field. */
const DEFAULT_BUNDLE_ASSETS: ResolvedBundleBrandAssets = {
  freeSpinsIcon: '/assets/images/rewards/free-spins.webp',
  wheelImage: '/assets/images/shop-new/bonus-wheel-icon.webp',
  wheelName: 'Prize Wheel',
}

/** Per-brand overrides layered on top of {@link DEFAULT_BUNDLE_ASSETS}. */
const BRAND_BUNDLE_OVERRIDES: Partial<Record<BrandId, Partial<ResolvedBundleBrandAssets>>> = {
  megabonanza: {
    // MegaBonanza sells the bundle random reward as a wild-west Frontier
    // Chest; the chip pairs the chest art with the top-prize line so the
    // user knows what it is and what it can hold. The chest-bearing bundle
    // also leads with the open chest as its hero art.
    wheelImage: '/assets/images/megabonanza/shop/frontier-chest-closed.png',
    wheelName: 'Frontier Chest',
    heroImageByBackground: {
      vip: '/assets/images/megabonanza/shop/frontier-chest-open.png',
    },
  },
  jackpota: {
    freeSpinsIcon: '/assets/chain-offer-theme-dynamic/reward_offer1_freespins_icon.webp',
    wheelImage: '/assets/images/shop-new/xainflow-jackpota-random-reward-wheel-cutout.png',
    wheelName: 'Reward Wheel',
    heroImageByBackground: {
      starter: '/assets/images/shop-new/jp-tier-4-chest-small.webp',
      vip: '/assets/images/shop-new/xainflow-jackpota-random-reward-wheel-cutout.png',
      collector: '/assets/images/cards/packs/card-pack-diamond.webp',
    },
    buySubLabel: 'Buy bundle',
  },
}

/**
 * Returns the effective bundle assets for a brand, merging its overrides over
 * the shared defaults.
 *
 * @param brandId - Active brand identifier.
 * @returns Resolved bundle assets with all required fields populated.
 * @example resolveBundleBrandAssets('jackpota').wheelDetail // 'Random Reward Wheel'
 */
export function resolveBundleBrandAssets(brandId: BrandId): ResolvedBundleBrandAssets {
  const overrides = BRAND_BUNDLE_OVERRIDES[brandId]
  return overrides ? { ...DEFAULT_BUNDLE_ASSETS, ...overrides } : DEFAULT_BUNDLE_ASSETS
}
