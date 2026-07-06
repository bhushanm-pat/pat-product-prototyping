/**
 * JPPackageTile
 *
 * Jackpota Gold Coin package tile for the 2-column prize-vault grid.
 * Anatomy (shop design playbook §4.1): GC amount headline -> Free SC
 * incentive -> chest/coin art -> gold price pill.
 * Tile tap selects (sticky compare bar); price pill buys directly.
 */

import { formatGC, formatShopPrice } from '@/app/data/shopNewData'
import type { ShopNewOffer } from '@/app/types/shopNew'
import { m, useReducedMotion } from 'motion/react'
import { memo, useCallback, type KeyboardEvent } from 'react'

/** Gold prize-art progression — bigger treasure for higher tiers. */
const TIER_ART: Record<ShopNewOffer['tier'], string> = {
  micro: '/assets/images/shop-new/jp-tier-1-pouch.webp',
  small: '/assets/images/shop-new/jp-tier-2-stack.webp',
  mid: '/assets/images/shop-new/jp-tier-3-pile.webp',
  standard: '/assets/images/shop-new/jp-tier-4-chest-small.webp',
  large: '/assets/images/shop-new/jp-tier-5-chest-cascade.webp',
  premium: '/assets/images/shop-new/jp-tier-6-chest-grand.webp',
}

const TILE_BADGES: Partial<Record<NonNullable<ShopNewOffer['badge']>, string>> = {
  premium: 'BEST FREE SC',
}

const VALUE_NOTES: Record<ShopNewOffer['tier'], string> = {
  micro: 'Base GC pack',
  small: '+19% GC bonus',
  mid: '+59% GC bonus',
  standard: '+78% GC bonus',
  large: '+98% GC bonus',
  premium: '+138% GC bonus',
}

export interface JPPackageTileProps {
  offer: ShopNewOffer
  index: number
  isSelected: boolean
  onSelect: (offer: ShopNewOffer) => void
  onBuy: (offer: ShopNewOffer) => void
}

function JPPackageTileComponent({ offer, index, isSelected, onSelect, onBuy }: JPPackageTileProps) {
  const prefersReducedMotion = useReducedMotion()
  const isPremium = offer.badge === 'premium'
  const badgeLabel = offer.badge ? TILE_BADGES[offer.badge] : undefined
  const hasDiscount = offer.oldPrice != null && offer.oldPrice > offer.price

  const handleSelect = useCallback(() => {
    onSelect(offer)
  }, [offer, onSelect])

  const handleBuy = useCallback(() => {
    onBuy(offer)
  }, [offer, onBuy])

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key !== 'Enter' && event.key !== ' ') return
      event.preventDefault()
      handleSelect()
    },
    [handleSelect],
  )

  const tileClass = ['jpsf-tile', isPremium && 'jpsf-tile--premium', isSelected && 'jpsf-tile--selected']
    .filter(Boolean)
    .join(' ')

  return (
    <m.article
      data-testid='jp-package-tile'
      className={tileClass}
      initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.96 }}
      animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0, scale: 1 }}
      transition={{ type: 'spring', stiffness: 340, damping: 26, delay: index * 0.05 }}
      whileTap={{ scale: 0.97 }}
      onClick={handleSelect}
      onKeyDown={handleKeyDown}
      role='button'
      tabIndex={0}
      aria-label={`Select ${formatGC(offer.goldCoins)} Gold Coins package`}
      aria-pressed={isSelected}
    >
      {badgeLabel && <span className={`jpsf-tile__badge jpsf-tile__badge--${String(offer.badge)}`}>{badgeLabel}</span>}

      <div className='jpsf-tile__amounts'>
        <span className='jpsf-tile__gc'>{formatGC(offer.goldCoins)}</span>
        <span className='jpsf-tile__gc-label'>Gold Coins</span>
        {offer.sweepstakeCoins > 0 ? (
          <span className='jpsf-tile__sc'>+{offer.sweepstakeCoins} Free SC</span>
        ) : (
          <span className='jpsf-tile__sc jpsf-tile__sc--none'>GC only</span>
        )}
        <span className='jpsf-tile__value-note'>{VALUE_NOTES[offer.tier]}</span>
      </div>

      <div className='jpsf-tile__art-wrap' aria-hidden='true'>
        <img className='jpsf-tile__art' src={TIER_ART[offer.tier]} alt='' loading='lazy' draggable={false} />
      </div>

      <div className='jpsf-tile__footer'>
        {hasDiscount && (
          <span className='jpsf-tile__discount'>
            Was {formatShopPrice(offer.oldPrice ?? offer.price, offer.currency)}
          </span>
        )}
        <m.button
          data-testid='jp-package-tile-buy'
          className={`jpsf-tile__buy${isPremium ? ' jpsf-tile__buy--primary' : ''}`}
          whileTap={{ scale: 0.95 }}
          onClick={(event) => {
            event.stopPropagation()
            handleBuy()
          }}
          aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}${
            hasDiscount ? `, was ${formatShopPrice(offer.oldPrice ?? offer.price, offer.currency)}` : ''
          }`}
        >
          <span className='jpsf-tile__buy-price'>{formatShopPrice(offer.price, offer.currency)}</span>
        </m.button>
      </div>
    </m.article>
  )
}

export const JPPackageTile = memo(JPPackageTileComponent)
