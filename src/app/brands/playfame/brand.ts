/**
 * PlayFame Brand Definition
 *
 * The original PlayFame social casino brand.
 * All features enabled, all variants use 'original'.
 */

import type { BrandDefinition } from '../_types'

export const brand: BrandDefinition = {
  id: 'playfame',
  label: 'PlayFame',
  logo: '/images/playfame-logo.png',
  themeClass: 'playfame',
  features: {},
  description: 'The original PlayFame social casino experience',
  domain: 'playfame.com',
  abbreviation: 'PF',
  supportUrl: 'https://www.playfame.com/support',
  placeholderImageUrl: 'https://placehold.co/225x300/1a1038/1a1038',
  ctaLabel: 'Get Coins',
  thumbnailBasePath: '/assets/images/game-thumbnails',
  socialLinks: [
    {
      id: 'facebook',
      label: 'Facebook',
      url: 'https://facebook.com/playfame',
      icon: '/assets/images/social/facebook.svg',
    },
    {
      id: 'instagram',
      label: 'Instagram',
      url: 'https://instagram.com/playfame',
      icon: '/assets/images/social/instagram.svg',
    },
    {
      id: 'twitter',
      label: 'X (Twitter)',
      url: 'https://twitter.com/playfame',
      icon: '/assets/images/social/twitter.svg',
    },
    {
      id: 'tiktok',
      label: 'TikTok',
      url: 'https://tiktok.com/@playfame',
      icon: '/assets/images/social/tiktok.svg',
    },
  ],
}
