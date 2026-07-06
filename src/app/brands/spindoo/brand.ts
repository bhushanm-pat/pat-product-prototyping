/**
 * Spindoo brand definition.
 *
 * Logged-in SC mobile baseline derived from web-spindoo brand config.
 * Permanent UI differences live in brand slots, not feature variants.
 */

import type { BrandDefinition } from '../_types'

export const brand: BrandDefinition = {
  id: 'spindoo',
  label: 'Spindoo',
  logo: '/assets/images/spindoo/logo.png',
  themeClass: 'spindoo',
  features: {
    'tournament-swimlane': false,
    'creators-swimlane': false,
  },
  description: 'Spindoo logged-in SC mobile social casino baseline',
  domain: 'spindoo.us',
  abbreviation: 'SD',
  supportUrl: 'https://support.spindoo.us/hc/en-us/requests/new',
  placeholderImageUrl: '/assets/images/spindoo/logo.png',
  ctaLabel: 'Get Coins',
  thumbnailBasePath: '/assets/images/spindoo/game-thumbnails',
  currencyIcons: {
    gc: '/assets/images/spindoo/currencies/gc/coin-single.svg',
    sc: '/assets/images/spindoo/currencies/sc/coin-single.svg',
  },
  headerGiftIcon: 'https://storage.googleapis.com/www.spindoo.us/spindoo-images/icons/gift-icon-sd.png',
  flashOfferPopupImage: '/assets/images/spindoo/banners-vip.png',
}
