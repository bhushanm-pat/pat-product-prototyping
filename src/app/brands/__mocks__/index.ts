import { Fragment, createElement } from 'react'

import type { BrandPageShellSlotProps, BrandSlotId } from '@/app/brands/_slotTypes'
import { PlayFameShopPage } from '@/app/brands/playfame/slots/PlayFameShopPage'
import { PlayFamePromotionsPage } from '@/app/brands/playfame/slots/PlayFamePromotionsPage'

/** Auto-mock for @/app/brands — used by vi.mock('@/app/brands') without a factory. */
export const DEFAULT_BRAND_ID = 'playfame' as const

export const useBrand = () => ({
  id: 'playfame' as const,
  label: 'PlayFame',
  logo: '/images/playfame-logo.png',
  themeClass: 'playfame',
  features: {},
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
  ],
})

export const useBrandId = () => 'playfame' as const

export const useIsFeatureAvailable = () => true

const MockPageShell = ({ children }: BrandPageShellSlotProps) => createElement(Fragment, null, children)

export const useBrandSlot = (slotId: BrandSlotId) => {
  if (slotId === 'page-shell') {
    return MockPageShell
  }

  if (slotId === 'shop-page') {
    return PlayFameShopPage
  }

  if (slotId === 'profile-page') {
    return () => createElement('div', null, 'My Profile')
  }

  if (slotId === 'promotions-page') {
    return PlayFamePromotionsPage
  }

  if (slotId === 'games-category-page') {
    return () => createElement('div', null, 'Games Category')
  }

  return null
}
