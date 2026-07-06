import type { CheckoutOffer } from '@/app/components/dialogs/CheckoutDialog/CheckoutDialog'
import { formatGC } from '@/app/data/shopNewData'
import type { ShopNewOffer } from '@/app/types/shopNew'

/** Reward overlays whose close handler advances the flow, in display order. */
export type RewardStage = 'success' | 'wheel' | 'cards'

export const POST_PURCHASE_TOP_UP_ID = 'post-purchase-top-up'

/** Ordered reward overlays; the stage machine walks to the next applicable one. */
const REWARD_STAGE_ORDER: readonly RewardStage[] = ['success', 'wheel', 'cards']

/** Convert a ShopNewOffer to CheckoutOffer for the shared dialog. */
export function toCheckoutOffer(offer: ShopNewOffer): CheckoutOffer {
  return {
    title: `Buy ${formatGC(offer.goldCoins)} Gold Coins`,
    gcAmount: offer.goldCoins,
    scAmount: offer.sweepstakeCoins,
    freeSpins: offer.freeSpins || undefined,
    price: offer.price,
    currency: offer.currency,
    oldPrice: offer.oldPrice,
  }
}

/** Create the fixed low-cost GC top-up shown after a completed purchase flow. */
export function createPostPurchaseTopUpOffer(baseOffer: ShopNewOffer): ShopNewOffer {
  const goldCoins = Math.max(1_000_000, Math.round(baseOffer.goldCoins * 0.2))

  return {
    id: POST_PURCHASE_TOP_UP_ID,
    tier: 'small',
    title: 'Play On Top-Up',
    price: 2.99,
    currency: baseOffer.currency,
    goldCoins,
    sweepstakeCoins: 0,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: 'starter',
    coinImageLevel: 2,
    bonusPercentage: 20,
    valuePerDollar: Math.round(goldCoins / 2.99),
    compositionType: 'gc_only',
    gridPosition: 0,
  }
}

/** Whether the offer's bundle wheel overlay should run. */
export function offerHasWheelStage(offer: ShopNewOffer): boolean {
  return Boolean(offer.hasWheel && offer.wheelRewards && offer.wheelRewards.length > 0)
}

/** Whether the offer's card-pack reveal overlay should run. */
export function offerHasCardsStage(offer: ShopNewOffer): boolean {
  return offer.cardPacks.length > 0
}

/** Whether the given reward stage applies to the offer. */
export function rewardStageApplies(stage: RewardStage, offer: ShopNewOffer): boolean {
  if (stage === 'wheel') return offerHasWheelStage(offer)
  if (stage === 'cards') return offerHasCardsStage(offer)
  return true
}

/** First applicable reward overlay after `from`, or `null` when the flow exits. */
export function nextRewardStage(from: RewardStage, offer: ShopNewOffer): RewardStage | null {
  const fromIndex = REWARD_STAGE_ORDER.indexOf(from)
  return REWARD_STAGE_ORDER.slice(fromIndex + 1).find((stage) => rewardStageApplies(stage, offer)) ?? null
}

/** Whether any reward overlay still applies after `from`. */
export function hasRewardStageAfter(from: RewardStage, offer: ShopNewOffer): boolean {
  return nextRewardStage(from, offer) !== null
}
