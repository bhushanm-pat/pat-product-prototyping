/**
 * Jackpota brand definition.
 *
 * Logged-in SC mobile baseline derived from Jackpota native/web configs.
 * Permanent UI differences live in brand slots, not feature variants.
 */

import type { BrandDefinition } from '../_types'

export const brand: BrandDefinition = {
  id: 'jackpota',
  label: 'Jackpota',
  logo: '/assets/images/jackpota/logo.png',
  themeClass: 'jackpota',
  features: {
    'tournament-swimlane': false,
    'loyalty-swimlane': false,
    'creators-swimlane': false,
  },
  description: 'Jackpota logged-in SC mobile social casino baseline',
  domain: 'jackpota.com',
  abbreviation: 'JP',
  supportUrl: 'https://support.jackpota.com/hc/en-us/requests/new',
  placeholderImageUrl: '/assets/images/jackpota/chest.png',
  ctaLabel: 'Get Coins',
  thumbnailBasePath: '/assets/images/jackpota/game-thumbnails',
  gameTileImageLoading: 'eager',
  currencyIcons: {
    gc: '/assets/images/jackpota/currencies/gc/coin-single.svg',
    sc: '/assets/images/jackpota/currencies/sc/coin-single.svg',
  },
  headerGiftIcon: '/assets/images/jackpota/icons/gift_icon_mobile.png',
  flashOfferPopupImage: '/assets/images/jackpota/popups/first-deposit-offer.png',
}
