/**
 * Ace brand definition.
 *
 * Logged-in SC mobile baseline derived from web-ace brand config.
 * Permanent UI differences live in brand slots, not feature variants.
 */

import type { BrandDefinition } from '../_types'

export const brand: BrandDefinition = {
  id: 'ace',
  label: 'Ace',
  logo: '/assets/images/ace/logo.png',
  themeClass: 'ace',
  features: {
    'tournament-swimlane': false,
    'loyalty-swimlane': false,
    'loyalty-feature-section': false,
    'creators-swimlane': false,
  },
  description: 'Ace logged-in SC mobile social casino baseline',
  domain: 'ace.com',
  abbreviation: 'ACE',
  supportUrl: 'https://support.ace.com/hc/en-us/requests/new',
  placeholderImageUrl: '/assets/images/ace/logo.png',
  ctaLabel: 'Get Coins',
  thumbnailBasePath: '/assets/images/ace/game-thumbnails',
  currencyIcons: {
    gc: '/assets/images/ace/currencies/gc/coin-single.svg',
    sc: '/assets/images/ace/currencies/sc/coin-single.svg',
  },
  headerGiftIcon: 'https://storage.googleapis.com/www.ace.com/ace-images/icons/gift_icon.png?v=2',
  flashOfferPopupImage: '/assets/images/ace/popups/first-deposit-offer.png',
}
