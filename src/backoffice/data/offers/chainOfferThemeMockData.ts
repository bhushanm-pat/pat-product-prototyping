/**
 * Chain Offer Figma Theme Mock Data
 */

import type { ChainOfferFigmaTheme } from './chainOfferThemeTypes'

const BASE = 'https://cdn.example.com/chain-offer-themes'

export const chainOfferFigmaThemes: ChainOfferFigmaTheme[] = [
  {
    id: 1,
    name: 'Cosmic Adventure',
    positionsJson:
      '{ "frameSize": { "width": 375, "height": 812 }, "offers": [{ "offerKey": "offer1" }, { "offerKey": "offer2" }, { "offerKey": "offer3" }], "buttons": [{}, {}, {}], "timer": {} }',
    themeAssetsBaseUrl: `${BASE}/cosmic/`,
    backgroundImageUrl: `${BASE}/cosmic/background.webp`,
    headerActiveImageUrl: `${BASE}/cosmic/header_active.webp`,
    headerSuccessImageUrl: `${BASE}/cosmic/header_success.webp`,
    headerFailImageUrl: `${BASE}/cosmic/header_fail.webp`,
    offers: [
      {
        offerKey: 'offer1',
        lockedImageUrl: `${BASE}/cosmic/offer_offer1_locked.webp`,
        unlockedImageUrl: `${BASE}/cosmic/offer_offer1_unlocked.webp`,
        claimedImageUrl: `${BASE}/cosmic/offer_offer1_claimed.webp`,
        foregroundLockedImageUrl: '',
        foregroundUnlockedImageUrl: '',
        foregroundClaimedImageUrl: '',
        buttonDefaultIconUrl: '',
        buttonHoverIconUrl: '',
        buttonActiveIconUrl: '',
        buttonDisabledIconUrl: '',
        buttonClaimedIconUrl: '',
        gcIconUrl: `${BASE}/cosmic/reward_offer1_gc_icon.webp`,
        scIconUrl: `${BASE}/cosmic/reward_offer1_sc_icon.webp`,
        freeSpinsIconUrl: `${BASE}/cosmic/reward_offer1_freespins_icon.webp`,
        purchaseIconUrl: `${BASE}/cosmic/reward_offer1_purchase_icon.webp`,
      },
      {
        offerKey: 'offer2',
        lockedImageUrl: `${BASE}/cosmic/offer_offer2_locked.webp`,
        unlockedImageUrl: `${BASE}/cosmic/offer_offer2_unlocked.webp`,
        claimedImageUrl: `${BASE}/cosmic/offer_offer2_claimed.webp`,
        foregroundLockedImageUrl: '',
        foregroundUnlockedImageUrl: '',
        foregroundClaimedImageUrl: '',
        buttonDefaultIconUrl: '',
        buttonHoverIconUrl: '',
        buttonActiveIconUrl: '',
        buttonDisabledIconUrl: '',
        buttonClaimedIconUrl: '',
        gcIconUrl: `${BASE}/cosmic/reward_offer2_gc_icon.webp`,
        scIconUrl: `${BASE}/cosmic/reward_offer2_sc_icon.webp`,
        freeSpinsIconUrl: `${BASE}/cosmic/reward_offer2_freespins_icon.webp`,
        purchaseIconUrl: `${BASE}/cosmic/reward_offer2_purchase_icon.webp`,
      },
      {
        offerKey: 'offer3',
        lockedImageUrl: `${BASE}/cosmic/offer_offer3_locked.webp`,
        unlockedImageUrl: `${BASE}/cosmic/offer_offer3_unlocked.webp`,
        claimedImageUrl: `${BASE}/cosmic/offer_offer3_claimed.webp`,
        foregroundLockedImageUrl: '',
        foregroundUnlockedImageUrl: '',
        foregroundClaimedImageUrl: '',
        buttonDefaultIconUrl: '',
        buttonHoverIconUrl: '',
        buttonActiveIconUrl: '',
        buttonDisabledIconUrl: '',
        buttonClaimedIconUrl: '',
        gcIconUrl: `${BASE}/cosmic/reward_offer3_gc_icon.webp`,
        scIconUrl: `${BASE}/cosmic/reward_offer3_sc_icon.webp`,
        freeSpinsIconUrl: `${BASE}/cosmic/reward_offer3_freespins_icon.webp`,
        purchaseIconUrl: `${BASE}/cosmic/reward_offer3_purchase_icon.webp`,
      },
    ],
    createdAt: '2025-03-01T10:00:00Z',
    modifiedAt: '2025-03-15T14:30:00Z',
  },
  {
    id: 2,
    name: 'Ocean Treasures',
    positionsJson:
      '{ "frameSize": { "width": 375, "height": 700 }, "offers": [{ "offerKey": "offer1" }, { "offerKey": "offer2" }], "buttons": [{}, {}], "timer": {} }',
    themeAssetsBaseUrl: `${BASE}/ocean/`,
    backgroundImageUrl: `${BASE}/ocean/background.webp`,
    headerActiveImageUrl: `${BASE}/ocean/header_active.webp`,
    headerSuccessImageUrl: `${BASE}/ocean/header_success.webp`,
    headerFailImageUrl: `${BASE}/ocean/header_fail.webp`,
    offers: [
      {
        offerKey: 'offer1',
        lockedImageUrl: `${BASE}/ocean/offer_offer1_locked.webp`,
        unlockedImageUrl: `${BASE}/ocean/offer_offer1_unlocked.webp`,
        claimedImageUrl: `${BASE}/ocean/offer_offer1_claimed.webp`,
        foregroundLockedImageUrl: `${BASE}/ocean/offer_offer1_foreground_locked.webp`,
        foregroundUnlockedImageUrl: `${BASE}/ocean/offer_offer1_foreground_unlocked.webp`,
        foregroundClaimedImageUrl: `${BASE}/ocean/offer_offer1_foreground_claimed.webp`,
        buttonDefaultIconUrl: `${BASE}/ocean/button_offer1_default_icon.webp`,
        buttonHoverIconUrl: `${BASE}/ocean/button_offer1_hover_icon.webp`,
        buttonActiveIconUrl: '',
        buttonDisabledIconUrl: `${BASE}/ocean/button_offer1_disabled_icon.webp`,
        buttonClaimedIconUrl: `${BASE}/ocean/button_offer1_claimed_icon.webp`,
        gcIconUrl: `${BASE}/ocean/reward_offer1_gc_icon.webp`,
        scIconUrl: `${BASE}/ocean/reward_offer1_sc_icon.webp`,
        freeSpinsIconUrl: `${BASE}/ocean/reward_offer1_freespins_icon.webp`,
        purchaseIconUrl: `${BASE}/ocean/reward_offer1_purchase_icon.webp`,
      },
      {
        offerKey: 'offer2',
        lockedImageUrl: `${BASE}/ocean/offer_offer2_locked.webp`,
        unlockedImageUrl: `${BASE}/ocean/offer_offer2_unlocked.webp`,
        claimedImageUrl: `${BASE}/ocean/offer_offer2_claimed.webp`,
        foregroundLockedImageUrl: `${BASE}/ocean/offer_offer2_foreground_locked.webp`,
        foregroundUnlockedImageUrl: `${BASE}/ocean/offer_offer2_foreground_unlocked.webp`,
        foregroundClaimedImageUrl: `${BASE}/ocean/offer_offer2_foreground_claimed.webp`,
        buttonDefaultIconUrl: `${BASE}/ocean/button_offer2_default_icon.webp`,
        buttonHoverIconUrl: `${BASE}/ocean/button_offer2_hover_icon.webp`,
        buttonActiveIconUrl: '',
        buttonDisabledIconUrl: `${BASE}/ocean/button_offer2_disabled_icon.webp`,
        buttonClaimedIconUrl: `${BASE}/ocean/button_offer2_claimed_icon.webp`,
        gcIconUrl: `${BASE}/ocean/reward_offer2_gc_icon.webp`,
        scIconUrl: `${BASE}/ocean/reward_offer2_sc_icon.webp`,
        freeSpinsIconUrl: `${BASE}/ocean/reward_offer2_freespins_icon.webp`,
        purchaseIconUrl: `${BASE}/ocean/reward_offer2_purchase_icon.webp`,
      },
    ],
    createdAt: '2025-02-10T08:00:00Z',
    modifiedAt: '2025-03-20T11:00:00Z',
  },
]

/**
 * Provides the get Chain Offer Figma Theme runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function getChainOfferFigmaTheme(id: number): ChainOfferFigmaTheme | undefined {
  return chainOfferFigmaThemes.find((t) => t.id === id)
}
