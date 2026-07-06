import type { CheckoutOffer } from '@/app/components/dialogs/CheckoutDialog'
import { getPermanentOffers } from '@/app/data/getShopOffers'
import type { ProcessedShopOffer } from '@/app/types/shop'

export interface PrototypeFuelOfferDefinition {
  preferredCode: string
  fallbackIndex: number
  fallbackOffer: CheckoutOffer
}

const SESSION_FUEL_OFFER: CheckoutOffer = {
  title: 'Gold Coin Package',
  gcAmount: 50000,
  scAmount: 25,
  price: 19.99,
  currency: 'USD',
}

const FUEL_OFFER_DEFINITIONS = {
  searchRescue: {
    preferredCode: '25kGoldCoinOffer',
    fallbackIndex: 1,
    fallbackOffer: {
      title: 'Gold Coin Package',
      gcAmount: 25000,
      scAmount: 12.5,
      price: 9.99,
      currency: 'USD',
    },
  },
  sessionMomentum: {
    preferredCode: '50kGoldCoinOffer',
    fallbackIndex: 2,
    fallbackOffer: SESSION_FUEL_OFFER,
  },
  lastGameReentry: {
    preferredCode: '50kGoldCoinOffer',
    fallbackIndex: 2,
    fallbackOffer: SESSION_FUEL_OFFER,
  },
} satisfies Record<string, PrototypeFuelOfferDefinition>

function toCheckoutOffer(offer: ProcessedShopOffer): CheckoutOffer {
  return {
    title: offer.title,
    gcAmount: offer.goldMoney,
    scAmount: offer.sweepstakeMoney ?? 0,
    price: offer.price,
    currency: offer.currency,
    oldPrice: offer.oldPrice,
  }
}

/**
 * Selects a prototype checkout offer from permanent shop packages.
 */
export function selectPrototypeFuelOffer(
  definition: PrototypeFuelOfferDefinition,
  offers: ProcessedShopOffer[] = getPermanentOffers(),
): CheckoutOffer {
  const offer =
    offers.find((item) => item.code === definition.preferredCode) ?? offers[definition.fallbackIndex] ?? offers[0]
  return offer ? toCheckoutOffer(offer) : definition.fallbackOffer
}

/**
 * Gets the checkout fuel offer for the no-results search rescue surface.
 */
export function getSearchRescueFuelOffer(): CheckoutOffer {
  return selectPrototypeFuelOffer(FUEL_OFFER_DEFINITIONS.searchRescue)
}

/**
 * Gets the checkout fuel offer for the after-spin session momentum surface.
 */
export function getSessionMomentumFuelOffer(): CheckoutOffer {
  return selectPrototypeFuelOffer(FUEL_OFFER_DEFINITIONS.sessionMomentum)
}

/**
 * Gets the checkout top-up offer for the last-game reentry surface.
 */
export function getLastGameReentryFuelOffer(): CheckoutOffer {
  return selectPrototypeFuelOffer(FUEL_OFFER_DEFINITIONS.lastGameReentry)
}
