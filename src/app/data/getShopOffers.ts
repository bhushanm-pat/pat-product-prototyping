/**
 * Shop Offers Data Getter
 *
 * Provides mock shop offer data and utility functions for processing offers.
 * Matches the native PlayFame app's offer processing logic.
 */

import type { BadgeType, ProcessedShopOffer, ShopOffer } from '@/app/types/shop'
import { formatLocale, formatPrice as formatPriceUtil } from '@/app/utils/formatUtils'
import shopOffersData from './shopOffersData.json'

const VIP_OFFER_TAG = 'vip_offer'
const SPECIAL_OFFER_TAG = 'special_offer'

/**
 * Check if an offer has the VIP tag.
 */
export function isVipOffer(tags: string[] = []): boolean {
  return tags.includes(VIP_OFFER_TAG)
}

/**
 * Check if an offer has the special offer tag.
 */
export function isSpecialOffer(tags: string[] = []): boolean {
  return tags.includes(SPECIAL_OFFER_TAG)
}

/**
 * Get the badge type for an offer based on tags and amount.
 * Matches native getBadgeImage logic.
 */
export function getBadgeType(tags: string[] = []): BadgeType {
  if (isVipOffer(tags)) return 'ruby'
  if (isSpecialOffer(tags)) return 'medal'
  return 'coins'
}

/**
 * Get the badge image URL based on badge type and amount.
 * Matches native getBadgeImage logic with 8 coin levels.
 * @see native/playfame-app/src/components/ShopTile/utils.ts
 */
export function getBadgeImageUrl(badgeType: BadgeType, amount: number = 0): string {
  const basePath = '/assets/images/shop'

  // VIP offers use Ruby badge
  if (badgeType === 'ruby') {
    return `${basePath}/Ruby.webp`
  }

  // Special offers use Medal badge
  if (badgeType === 'medal') {
    return `${basePath}/Medal.webp`
  }

  // Regular offers use amount-based coin badges (8 levels)
  if (amount < 4_000) {
    return `${basePath}/CoinsLevel1.webp`
  }
  if (amount < 10_000) {
    return `${basePath}/CoinsLevel2.webp`
  }
  if (amount < 25_000) {
    return `${basePath}/CoinsLevel3.webp`
  }
  if (amount < 50_000) {
    return `${basePath}/CoinsLevel4.webp`
  }
  if (amount < 80_000) {
    return `${basePath}/CoinsLevel5.webp`
  }
  if (amount < 120_000) {
    return `${basePath}/CoinsLevel6.webp`
  }
  if (amount < 200_000) {
    return `${basePath}/CoinsLevel7.webp`
  }
  return `${basePath}/CoinsLevel8.webp`
}

/**
 * Get the header text for an offer tile.
 * Filters out internal tags and formats display text.
 */
export function getOfferHeaderText(tags: string[] = []): string {
  // Filter out special_offer tag and get the display tag
  const displayTags = tags.filter((tag) => tag !== SPECIAL_OFFER_TAG && tag !== VIP_OFFER_TAG)

  if (displayTags.length > 0) {
    // Return the last tag (most specific)
    return displayTags[displayTags.length - 1] ?? 'GOLD COINS PACKAGE'
  }

  return 'GOLD COINS PACKAGE'
}

/**
 * Format a number with thousand separators.
 * Delegates to centralized formatLocale utility.
 */
export const formatAmount = formatLocale

/**
 * Format a price with currency symbol.
 * Delegates to centralized formatPrice utility.
 */
export const formatPrice = formatPriceUtil

/**
 * Format sweepstakes money with SC prefix.
 */
export function formatSweepCoins(amount: number): string {
  return `FREE SC ${amount.toFixed(amount % 1 === 0 ? 0 : 2)}`
}

/**
 * Process a raw shop offer into a display-ready format.
 */
export function processOffer(offer: ShopOffer): ProcessedShopOffer {
  const isVip = isVipOffer(offer.tags)
  const isSpecial = isSpecialOffer(offer.tags)
  const badgeType = getBadgeType(offer.tags)

  return {
    ...offer,
    badgeType,
    isVip,
    isSpecial,
    headerText: getOfferHeaderText(offer.tags),
    formattedGoldCoins: formatAmount(offer.goldMoney),
    formattedSweepCoins:
      offer.sweepstakeMoney != null && offer.sweepstakeMoney > 0 ? formatSweepCoins(offer.sweepstakeMoney) : undefined,
    formattedPrice: formatPrice(offer.price, offer.currency),
    formattedOldPrice: offer.oldPrice != null ? formatPrice(offer.oldPrice, offer.currency) : undefined,
  }
}

/**
 * Get all shop offers, processed for display.
 * Sorts by priority (lower = higher priority).
 */
export function getShopOffers(): ProcessedShopOffer[] {
  const offers = shopOffersData.offers as ShopOffer[]
  return offers.map(processOffer).sort((a, b) => a.priority - b.priority)
}

/**
 * Get only permanent (regular) offers, excluding special/VIP.
 * These are displayed in the main grid.
 */
export function getPermanentOffers(): ProcessedShopOffer[] {
  return getShopOffers().filter((offer) => offer.offerType === 'permanent' && !offer.isVip && !offer.isSpecial)
}

/**
 * Get permanent offers ordered by purchase price ascending.
 */
export function getPermanentOffersByPrice(): ProcessedShopOffer[] {
  return getPermanentOffers().sort((a, b) => a.price - b.price)
}

/**
 * Get special offers (one-time, welcome, VIP).
 * These may be displayed in a carousel or featured section.
 */
export function getSpecialOffers(): ProcessedShopOffer[] {
  return getShopOffers().filter((offer) => offer.isSpecial || offer.isVip)
}
