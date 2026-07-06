/**
 * MBPackageCard
 *
 * MegaBonanza Gold Coin package card for the 2x3 conversion grid
 * (shop design playbook §1.2/§2.2). Utility-dense anatomy: GC headline,
 * value-per-dollar line, coin art, Free SC chip, and a
 * full-width lime price button. Best Value carries the lime treatment
 * (§4.2: badge + size + glow); the premium anchor carries VIP gold.
 */

import { formatGC, formatShopPrice } from '@/app/data/shopNewData'
import type { ShopNewOffer } from '@/app/types/shopNew'
import { m } from 'motion/react'
import { memo, useCallback, type KeyboardEvent } from 'react'

/**
 * Value-ladder art: each tier is a DIFFERENT object, not a bigger pile of the
 * same coins — loose coins → stack → pouch → sack → sacks + bars → mining
 * cart. The silhouette communicates how much you get before any number is
 * read (§2.4 Tier-1 visual anchoring).
 */
const COIN_ART_BY_TIER: Record<ShopNewOffer['tier'], string> = {
  micro: '/assets/images/megabonanza/shop/value-tier-1-coins.png',
  small: '/assets/images/megabonanza/shop/value-tier-2-stack.png',
  mid: '/assets/images/megabonanza/shop/value-tier-3-pouch.png',
  standard: '/assets/images/megabonanza/shop/value-tier-4-sack.png',
  large: '/assets/images/megabonanza/shop/value-tier-5-sacks-bars.png',
  premium: '/assets/images/megabonanza/shop/value-tier-6-cart.png',
}

export interface MBPackageCardProps {
  offer: ShopNewOffer
  index: number
  onBuy: (offer: ShopNewOffer) => void
}

function MBPackageCardComponent({ offer, index, onBuy }: MBPackageCardProps) {
  const isBestValue = offer.badge === 'best_value'
  const isPopular = offer.badge === 'popular'
  const isPremium = offer.tier === 'premium'

  const handleBuy = useCallback(() => {
    onBuy(offer)
  }, [offer, onBuy])

  const handleCardKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      handleBuy()
    },
    [handleBuy],
  )

  const cardClass = ['mbsf-card', isBestValue && 'mbsf-card--best-value', isPremium && 'mbsf-card--premium']
    .filter(Boolean)
    .join(' ')

  return (
    <m.article
      data-testid='mb-package-card'
      className={cardClass}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, delay: index * 0.04 }}
      onClick={handleBuy}
      onKeyDown={handleCardKeyDown}
      role='button'
      tabIndex={0}
      aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
    >
      {isBestValue && <span className='mbsf-card__flag mbsf-card__flag--best'>BEST VALUE</span>}
      {isPremium && <span className='mbsf-card__flag mbsf-card__flag--vip'>VIP</span>}
      {isPopular && <span className='mbsf-card__flag mbsf-card__flag--popular'>MOST POPULAR</span>}

      {/* Tier-1 visual anchor: the value-ladder art IS the product (§2.4) */}
      <img
        className={`mbsf-card__coin mbsf-card__coin--${offer.tier}`}
        src={COIN_ART_BY_TIER[offer.tier]}
        alt=''
        aria-hidden='true'
        loading='lazy'
        draggable={false}
      />

      <div className='mbsf-card__amounts'>
        <span className='mbsf-card__gc'>
          <span className='mbsf-card__gc-amount'>{formatGC(offer.goldCoins)}</span>
          <span className='mbsf-card__gc-label'>Gold Coins</span>
        </span>
        {/* The bonus ladder sells the step-up; the $0.99 impulse tier sells
            itself with its price — no per-dollar math on a one-dollar buy. */}
        {offer.bonusPercentage > 0 && (
          <span className='mbsf-card__value mbsf-card__value--bonus'>+{offer.bonusPercentage}% more GC per $1</span>
        )}
      </div>

      {offer.sweepstakeCoins > 0 ? (
        <span className='mbsf-card__sc'>+{offer.sweepstakeCoins} Free SC</span>
      ) : (
        <span className='mbsf-card__sc mbsf-card__sc--empty' aria-hidden='true' />
      )}

      <m.button
        data-testid='mb-package-card-buy'
        className='mbsf-card__buy'
        whileTap={{ scale: 0.96 }}
        onClick={(event) => {
          event.stopPropagation()
          handleBuy()
        }}
        aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
      >
        {offer.oldPrice != null && offer.oldPrice > offer.price && (
          <span className='mbsf-card__old-price'>Was {formatShopPrice(offer.oldPrice, offer.currency)}</span>
        )}
        <span className='mbsf-card__price'>{formatShopPrice(offer.price, offer.currency)}</span>
      </m.button>
    </m.article>
  )
}

export const MBPackageCard = memo(MBPackageCardComponent)
