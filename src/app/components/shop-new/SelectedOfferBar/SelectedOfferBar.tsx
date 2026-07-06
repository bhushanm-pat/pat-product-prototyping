import { formatCompactGC, formatGC, formatShopPrice } from '@/app/data/shopNewData'
import type { BundleOffer, ShopNewOffer } from '@/app/types/shopNew'
import { ShoppingCart, X } from 'lucide-react'
import { m, AnimatePresence } from 'motion/react'
import './SelectedOfferBar.css'

type SelectedOffer = ShopNewOffer | BundleOffer

export interface SelectedOfferBarProps {
  offer: SelectedOffer | null
  onBuy: (offer: SelectedOffer) => void
  onClear: () => void
}

function formatValuePerDollar(offer: SelectedOffer): string {
  return `${formatCompactGC(offer.valuePerDollar)} GC per $1`
}

function isBundleOffer(offer: SelectedOffer): offer is BundleOffer {
  return 'componentBreakdown' in offer
}

function formatSweepstakeBonus(offer: SelectedOffer): string {
  return offer.sweepstakeCoins > 0 ? ` + ${String(offer.sweepstakeCoins)} Free SC` : ''
}

/**
 * Keeps the selected Gold Coin offer visible in thumb reach while preserving
 * exact GC purchase and Free Sweepstake Coins promotional-bonus framing.
 */
export function SelectedOfferBar({ offer, onBuy, onClear }: SelectedOfferBarProps) {
  return (
    <AnimatePresence>
      {offer ? (
        <m.aside
          key={offer.id}
          data-testid='selected-offer-bar'
          className='sn-selected'
          initial={{ opacity: 0, y: 28 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28 }}
          aria-label='Selected Gold Coin package'
        >
          <button
            type='button'
            data-testid='selected-offer-clear'
            className='sn-selected__clear'
            onClick={onClear}
            aria-label='Clear selected package'
          >
            <X aria-hidden='true' size={16} strokeWidth={3} />
          </button>
          <div className='sn-selected__summary'>
            <span className='sn-selected__eyebrow'>
              {isBundleOffer(offer) ? 'Selected bundle' : 'Selected package'}
            </span>
            <span className='sn-selected__amount'>{formatGC(offer.goldCoins)} Gold Coins</span>
            <span className='sn-selected__meta'>
              {formatValuePerDollar(offer)}
              {formatSweepstakeBonus(offer)}
            </span>
          </div>
          <m.button
            type='button'
            data-testid='selected-offer-buy'
            className='sn-selected__buy'
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              onBuy(offer)
            }}
            aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
          >
            <ShoppingCart aria-hidden='true' className='sn-selected__cart' size={16} strokeWidth={3} />
            <span className='sn-selected__buy-action'>Buy</span>
            <span className='sn-selected__buy-price'>{formatShopPrice(offer.price, offer.currency)}</span>
          </m.button>
        </m.aside>
      ) : null}
    </AnimatePresence>
  )
}
