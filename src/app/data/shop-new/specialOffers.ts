import type { ShopNewOffer, SpecialOfferConfig } from '@/app/types/shopNew'

/**
 * Shared economy + presentation values for the first-purchase welcome offer,
 * minus its `id`. Single-sources the literals that both the shop carousel
 * (`special-welcome`) and the hero banner (`hero-welcome`) emit; each consumer
 * spreads this and assigns its own id. Keep the GC/SC/price values here.
 */
export const WELCOME_OFFER_BASE: Omit<ShopNewOffer, 'id'> = {
  tier: 'mid',
  title: 'Welcome Offer',
  price: 9.99,
  oldPrice: 24.99,
  currency: 'USD',
  goldCoins: 10_000_000,
  sweepstakeCoins: 25,
  freeSpins: 15,
  cardPacks: [],
  hasWheel: false,
  badge: undefined,
  coinImageLevel: 4,
  bonusPercentage: 150,
  valuePerDollar: 1_001_001,
  compositionType: 'gc_sc_fs',
  gridPosition: 0,
}

/**
 * Shared economy + presentation values for the returning-user daily deal,
 * minus its `id`. Single-sources the literals shared by the shop carousel
 * (`special-daily-deal`) and the hero banner (`hero-daily-deal`); each
 * consumer spreads this and assigns its own id. Keep the GC/SC/price values
 * here.
 */
export const DAILY_DEAL_OFFER_BASE: Omit<ShopNewOffer, 'id'> = {
  tier: 'mid',
  title: "Today's Deal",
  price: 9.99,
  currency: 'USD',
  goldCoins: 5_500_000,
  sweepstakeCoins: 18,
  freeSpins: 10,
  cardPacks: [],
  hasWheel: false,
  badge: undefined,
  coinImageLevel: 3,
  bonusPercentage: 37,
  valuePerDollar: 550_551,
  compositionType: 'gc_sc_fs',
  gridPosition: 0,
}

function getFirstPurchaseSpecialOffers(): SpecialOfferConfig[] {
  return [
    {
      headerText: 'FIRST PURCHASE OFFER',
      variant: 'welcome',
      offer: {
        id: 'special-welcome',
        ...WELCOME_OFFER_BASE,
      },
    },
  ]
}

function getReturningUserSpecialOffers(): SpecialOfferConfig[] {
  return [
    {
      headerText: 'DAILY GOLD COIN DEAL',
      variant: 'deal',
      offer: {
        id: 'special-daily-deal',
        ...DAILY_DEAL_OFFER_BASE,
      },
    },
  ]
}

/**
 * Gets top-of-shop carousel special offers for first-purchase or returning users.
 *
 * @returns Special offer carousel configs.
 */
export function getSpecialOffers(purchaseCount: number): SpecialOfferConfig[] {
  return purchaseCount === 0 ? getFirstPurchaseSpecialOffers() : getReturningUserSpecialOffers()
}
