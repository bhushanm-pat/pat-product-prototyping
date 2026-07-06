import { describe, expect, it } from 'vitest'

import { getLegacyPurchaseSuccessDisplay } from '@/app/components/dialogs/legacyStoreDialogsModel'

describe('getLegacyPurchaseSuccessDisplay', () => {
  it('uses fallback purchased items when no flash-offer purchase exists', () => {
    expect(getLegacyPurchaseSuccessDisplay(null)).toEqual({
      purchasedItems: [
        { type: 'GC', amount: 100000 },
        { type: 'SC', amount: 10 },
      ],
      totalSpent: '$9.99',
    })
  })

  it('formats the last flash-offer purchase for the success dialog', () => {
    expect(
      getLegacyPurchaseSuccessDisplay({
        currency: 'USD',
        gcAmount: 250000,
        price: 19.99,
        scAmount: 20,
      }),
    ).toEqual({
      purchasedItems: [
        { type: 'GC', amount: 250000 },
        { type: 'SC', amount: 20 },
      ],
      totalSpent: '$19.99',
    })
  })
})
