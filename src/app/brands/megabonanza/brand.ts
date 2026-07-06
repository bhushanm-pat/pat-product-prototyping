/**
 * MegaBonanza Brand Definition
 *
 * Dark-themed social casino with yellow (#ffee33 brandAccentPrimary) and lime (#C9E900 CTA) accents.
 * Key differences from PlayFame:
 * - No tournaments (not yet launched for MB)
 * - No creator/livestream features
 * - Loyalty IS present in native app (conditionally shown based on API)
 * - Jackpots prominent, daily rewards enabled
 * - Shop page title is "Gold Coin Packages" (ctaLabel "Get Coins" is for the bottom bar CTA)
 * - Different game categories vs PF
 *
 * @see native/megabonanza/src/screens/HomeScreen/ — headerProps: { withLoyaltyIcon: true }
 * @see native/megabonanza/src/navigation/components/DrawerMenu/ — includes LoyaltySidebarWidget
 */

import type { BrandDefinition } from '../_types'

export const brand: BrandDefinition = {
  id: 'megabonanza',
  label: 'MegaBonanza',
  logo: '/assets/images/megabonanza/logo.webp',
  themeClass: 'megabonanza',
  features: {
    'tournament-swimlane': false,
    'loyalty-swimlane': false,
    'creators-swimlane': false,
  },
  description: 'The MegaBonanza social casino — golden rewards experience',
  domain: 'megabonanza.com',
  abbreviation: 'MB',
  supportUrl: 'https://www.megabonanza.com/support',
  placeholderImageUrl: '/assets/images/megabonanza/game-thumbnails/pls_thunder_coins_xxl_multicoin.webp',
  ctaLabel: 'Get Coins',
  thumbnailBasePath: '/assets/images/megabonanza/game-thumbnails',
  gameTileImageLoading: 'eager',
  socialLinks: [
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://www.facebook.com/MegaBonanza.official',
      icon: '/assets/images/social/facebook.svg',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://www.instagram.com/megabonanza.official',
      icon: '/assets/images/social/instagram.svg',
    },
    {
      id: 'twitter',
      label: 'X (Twitter)',
      url: 'https://x.com/mega_bonanza',
      icon: '/assets/images/social/twitter.svg',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      url: 'https://tiktok.com/@megabonanza.official',
      icon: '/assets/images/social/tiktok.svg',
    },
  ],
}
