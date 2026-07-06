/**
 * Multi-Brand Type Definitions
 *
 * Core types for the brand system that enables switching between
 * different brand themes and feature sets.
 *
 * @module brands/_types
 */

import type { FeatureId } from '@/app/config/features'
import type { BrandId } from './_ids'

export type { BrandId } from './_ids'

export interface BrandSocialLink {
  /** Stable social network id used by brand-aware renderers. */
  id: string
  /** User-facing social network label. */
  label: string
  /** External URL for this brand's social profile. */
  url: string
  /** Optional icon asset for renderers that use image icons. */
  icon?: string
}

export interface BrandCurrencyIcons {
  /** Brand-owned Gold Coin icon asset. */
  gc?: string
  /** Brand-owned Sweepstake Coin icon asset. */
  sc?: string
}

/**
 * Definition of a brand configuration.
 *
 * A brand combines two dimensions:
 * 1. **Theme** — visual tokens (colors, fonts, radii) applied via `data-brand` CSS scoping
 * 2. **Feature gates** — which features exist in this brand
 *
 * @example
 * ```typescript
 * const brand: BrandDefinition = {
 *   id: 'playfame',
 *   label: 'PlayFame',
 *   logo: '/assets/images/playfame-logo.webp',
 *   themeClass: 'playfame',
 *   features: {},
 * }
 * ```
 */
export interface BrandDefinition {
  /** Unique brand identifier */
  id: BrandId

  /** Display name shown in UI */
  label: string

  /** Path to brand logo image */
  logo: string

  /** Value for the `data-brand` attribute used in CSS scoping */
  themeClass: string

  /**
   * Feature availability map.
   * - `true` or omitted: feature is available
   * - `false`: feature does not exist in this brand (renders nothing)
   */
  features: Partial<Record<FeatureId, boolean>>

  /** Optional brand description */
  description?: string

  /** Brand domain (e.g. 'playfame.com', 'megabonanza.com') */
  domain?: string

  /** Short abbreviation (e.g. 'PF', 'MB') */
  abbreviation?: string

  /** Support page URL */
  supportUrl?: string

  /** Placeholder image URL for game tiles (uses brand background color) */
  placeholderImageUrl?: string

  /** CTA button label for the shop/purchase action (e.g. 'Get Coins', 'Gold Coins') */
  ctaLabel?: string

  /** Base path for game thumbnail images */
  thumbnailBasePath?: string

  /** Browser loading mode for lobby game tile thumbnails. */
  gameTileImageLoading?: 'eager' | 'lazy'

  /** Brand-owned social profile links. */
  socialLinks?: BrandSocialLink[]

  /** Brand-owned currency icon assets used by wallets and offer summaries. */
  currencyIcons?: BrandCurrencyIcons

  /** Header gift/special-offer icon asset for brands that use an image instead of an app icon. */
  headerGiftIcon?: string

  /** Optional composed popup artwork for brand-specific flash/first-deposit offer presentation. */
  flashOfferPopupImage?: string
}
