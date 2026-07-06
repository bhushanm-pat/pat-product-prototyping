/**
 * ShopPage
 *
 * Route-level shop coordinator. Brand-owned shop page slots render the concrete
 * frontend implementation; this route keeps shared checkout behavior.
 *
 * @see frontend/b2-playfame-ui/app/[locale]/(pages)/gold-coins/
 * @see frontend/b2-megabonanza-ui/app/[locale]/(pages)/gold-coins/
 */

import { useCallback, useState } from 'react'

import { useBrandSlot } from '@/app/brands'
import { CheckoutDialog, type CheckoutOffer } from '@/app/components/dialogs/CheckoutDialog/CheckoutDialog'
import type { ProcessedShopOffer } from '@/app/types/shop'

import './ShopPage.css'

/**
 * Convert a ProcessedShopOffer into a CheckoutOffer for the checkout dialog.
 */
function toCheckoutOffer(offer: ProcessedShopOffer): CheckoutOffer {
  return {
    title: offer.title,
    gcAmount: offer.goldMoney,
    scAmount: offer.sweepstakeMoney ?? 0,
    freeSpins: offer.freeSpins,
    price: offer.price,
    currency: offer.currency,
    oldPrice: offer.basePrice !== offer.price ? offer.basePrice : undefined,
  }
}

/**
 * ShopPage displays the active brand's Gold Coins shop.
 */
export function ShopPage() {
  const ShopPageSlot = useBrandSlot('shop-page')
  const [checkoutOffer, setCheckoutOffer] = useState<CheckoutOffer | null>(null)
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false)

  const handleBuy = useCallback((offer: ProcessedShopOffer) => {
    setCheckoutOffer(toCheckoutOffer(offer))
    setIsCheckoutOpen(true)
  }, [])

  const handleCheckoutClose = useCallback(() => {
    setIsCheckoutOpen(false)
    setCheckoutOffer(null)
  }, [])

  if (!ShopPageSlot) return null

  return (
    <>
      <ShopPageSlot onBuy={handleBuy} />
      <CheckoutDialog isOpen={isCheckoutOpen} offer={checkoutOffer} onClose={handleCheckoutClose} />
    </>
  )
}
