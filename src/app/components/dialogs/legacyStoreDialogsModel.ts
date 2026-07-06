import type { PurchasedItem } from '@/app/components/dialogs/PurchaseResultDialog'

interface FlashOfferLastPurchase {
  currency: string
  gcAmount: number
  price: number
  scAmount: number
}

export interface LegacyPurchaseSuccessDisplay {
  purchasedItems: PurchasedItem[]
  totalSpent: string
}

const FALLBACK_PURCHASE_SUCCESS_DISPLAY: LegacyPurchaseSuccessDisplay = {
  purchasedItems: [
    { type: 'GC', amount: 100000 },
    { type: 'SC', amount: 10 },
  ],
  totalSpent: '$9.99',
}

/**
 * Builds display props for the legacy purchase-success dialog.
 *
 * @param lastPurchase - Last successful flash-offer purchase, when present.
 * @returns Purchased items and formatted total for the dialog.
 */
export function getLegacyPurchaseSuccessDisplay(
  lastPurchase: FlashOfferLastPurchase | null,
): LegacyPurchaseSuccessDisplay {
  if (lastPurchase === null) return FALLBACK_PURCHASE_SUCCESS_DISPLAY

  return {
    purchasedItems: [
      { type: 'GC', amount: lastPurchase.gcAmount },
      { type: 'SC', amount: lastPurchase.scAmount },
    ],
    totalSpent: lastPurchase.price.toLocaleString('en-US', {
      currency: lastPurchase.currency,
      style: 'currency',
    }),
  }
}
