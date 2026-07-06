/**
 * Low Funds Offers Data Getter
 *
 * Provides special offers to display in the Low on Funds modal.
 * These are the "best value" offers shown when a user has low balance.
 *
 * In the production app, these are fetched from the useGetOffers hook,
 * filtering for paid special offers. Here we mock this with a subset
 * of attractive offers from the shop data.
 *
 * @see native/playfame-app/src/modals/LowOnCoinsModal/Content.tsx
 */

import type { ProcessedShopOffer } from '@/app/types/shop'
import { getShopOffers } from '@/app/data/getShopOffers'

/**
 * Low Funds Offer - simplified structure for the modal carousel.
 * Matches the native OfferItem display requirements.
 */
export interface LowFundsOffer {
  /** Unique offer code identifier */
  code: string
  /** Gold Coins amount (main value) */
  goldMoney: number
  /** Formatted GC amount (e.g., "60,000") */
  formattedGoldCoins: string
  /** Sweepstake Coins bonus amount */
  sweepstakeMoney: number
  /** Current price */
  price: number
  /** Formatted price (e.g., "$9.99") */
  formattedPrice: string
  /** Original price for strikethrough (if discounted) */
  oldPrice?: number
  /** Formatted old price */
  formattedOldPrice?: string
  /** Header text for the offer tile */
  headerText: string
  /** Whether this is a VIP offer */
  isVip: boolean
  /** Tags for the offer */
  tags: string[]
}

function toLowFundsOffer(offer: ProcessedShopOffer): LowFundsOffer {
  return {
    code: offer.code,
    goldMoney: offer.goldMoney,
    formattedGoldCoins: offer.formattedGoldCoins,
    sweepstakeMoney: offer.sweepstakeMoney ?? 0,
    price: offer.price,
    formattedPrice: offer.formattedPrice,
    oldPrice: offer.oldPrice,
    formattedOldPrice: offer.formattedOldPrice,
    headerText: offer.headerText,
    isVip: offer.isVip,
    tags: offer.tags,
  }
}

function getSweepstakesValue(offer: ProcessedShopOffer): number {
  return (offer.sweepstakeMoney ?? 0) / offer.price
}

/**
 * Select offers to display in the Low on Funds modal.
 *
 * Returns the top 3 best value offers:
 * 1. Special offer (first purchase / welcome) - highest priority
 * 2. VIP offer if available
 * 3. Best regular offer
 *
 * @returns Array of processed offers for the low funds carousel
 */
export function selectLowFundsOffers(allOffers: ProcessedShopOffer[]): LowFundsOffer[] {
  // Get special offers first (welcome/first purchase)
  const specialOffers = allOffers.filter((offer) => offer.isSpecial && !offer.isVip && offer.price > 0)

  // Get VIP offers
  const vipOffers = allOffers.filter((offer) => offer.isVip && offer.price > 0)

  // Get regular offers with SC bonus, sorted by value
  const regularOffers = allOffers
    .filter((offer) => !offer.isSpecial && !offer.isVip && offer.sweepstakeMoney != null && offer.sweepstakeMoney > 0)
    .sort((a, b) => getSweepstakesValue(b) - getSweepstakesValue(a))

  // Combine: special first, then VIP, then best regular offers
  const selectedOffers: ProcessedShopOffer[] = []

  // Add first special offer
  if (specialOffers[0]) {
    selectedOffers.push(specialOffers[0])
  }

  // Add first VIP offer
  if (vipOffers[0]) {
    selectedOffers.push(vipOffers[0])
  }

  // Add top regular offers until we have 3-4 total
  for (const offer of regularOffers) {
    if (selectedOffers.length >= 4) break
    if (!selectedOffers.some((o) => o.code === offer.code)) {
      selectedOffers.push(offer)
    }
  }

  return selectedOffers.map(toLowFundsOffer)
}

/**
 * Get offers to display in the Low on Funds modal.
 *
 * @returns Array of processed offers for the low funds carousel
 */
export function getLowFundsOffers(): LowFundsOffer[] {
  return selectLowFundsOffers(getShopOffers())
}

/**
 * Low on funds threshold for SC balance.
 * Modal shows when balance falls below this value.
 */
export const LOW_FUNDS_THRESHOLD_SC = 100

/**
 * Check if the user's SC balance is considered "low on funds".
 *
 * @param scBalance - Current SC balance
 * @returns true if balance is below threshold
 */
export function isLowOnFunds(scBalance: number): boolean {
  return scBalance < LOW_FUNDS_THRESHOLD_SC
}
