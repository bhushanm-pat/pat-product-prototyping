/**
 * PackageCard Component
 *
 * Compact Gold Coin package card for the mobile grid.
 * New anatomy (top to bottom):
 *   Badge -> GC amount (hero number) -> value metric -> Coin art -> SC line -> Buy button
 *
 * Optimised for 40-70 year old demographic:
 *   - Large touch targets (min 40px buy button)
 *   - High-contrast gold numbers at top
 *   - Static GC-per-dollar metric avoids animated value ambiguity
 *   - Minimal text per card - scannable in <1 second
 */

import { formatGC, formatShopPrice } from '@/app/data/shopNewData'
import type { BrandId } from '@/app/brands'
import type { ShopNewOffer } from '@/app/types/shopNew'
import { m, useReducedMotion } from 'motion/react'
import { memo, useCallback, useEffect, useRef } from 'react'
import './PackageCard.css'

export interface PackageCardProps {
  offer: ShopNewOffer
  onBuy: (offer: ShopNewOffer) => void
  onSelect: (offer: ShopNewOffer) => void
  brandId: BrandId
  isSelected?: boolean
}

const BADGE_LABELS: Record<string, string> = {
  best_value: 'Best Value',
  premium: 'Mega Pack',
  popular: 'Popular',
  starter: 'Try It',
  limited: 'Limited',
}

const PREMIUM_ART_BY_BRAND: Partial<Record<BrandId, string>> = {
  jackpota: '/assets/images/shop-new/xainflow-fresh-jackpota-chest-cutout.png',
  megabonanza: '/assets/images/shop-new/xainflow-fresh-megabonanza-vault-cutout.png',
}

const PACKAGE_ART_BY_BRAND: Partial<Record<BrandId, Partial<Record<ShopNewOffer['tier'], string>>>> = {
  jackpota: {
    large: '/assets/images/jackpota/chest.png',
    mid: '/assets/images/jackpota/welcome.png',
    micro: '/assets/images/jackpota/menu/coins-stack.svg',
    small: '/assets/images/jackpota/daily-reward.png',
    standard: '/assets/images/jackpota/daily-reward.png',
  },
  megabonanza: {
    large: '/assets/images/shop/CoinsLevel7.webp',
    mid: '/assets/images/shop/CoinsLevel4.webp',
    micro: '/assets/images/shop/CoinsLevel1.webp',
    small: '/assets/images/shop/CoinsLevel2.webp',
    standard: '/assets/images/shop/CoinsLevel5.webp',
  },
}

function getPackageArtPath(offer: ShopNewOffer, brandId: BrandId): string {
  if (offer.tier === 'premium' && PREMIUM_ART_BY_BRAND[brandId]) {
    return PREMIUM_ART_BY_BRAND[brandId]
  }

  const brandTierArt = PACKAGE_ART_BY_BRAND[brandId]?.[offer.tier]
  if (brandTierArt) return brandTierArt

  return `/assets/images/shop-new/coins-level-${String(offer.coinImageLevel)}.webp`
}

/** Format the included Free Sweepstake Coin amount compactly. */
function formatSC(amount: number): string {
  return `+${String(amount)} Free SC`
}

function formatValue(valuePerDollar: number): string {
  return `${formatGC(Math.round(valuePerDollar))} GC per dollar`
}

function formatFreeScRate(offer: ShopNewOffer): string {
  if (offer.sweepstakeCoins <= 0) return ''

  return `${(offer.sweepstakeCoins / offer.price).toFixed(2)} Free SC/$`
}

function PackageCardComponent({ offer, onBuy, onSelect, brandId, isSelected = false }: PackageCardProps) {
  const isBestValue = offer.badge === 'best_value'
  const isPopular = offer.badge === 'popular'
  const isPremium = offer.badge === 'premium'
  const prefersReducedMotion = useReducedMotion()
  const cardRef = useRef<HTMLElement>(null)

  useEffect(() => {
    if (!isSelected) return undefined

    const frame = requestAnimationFrame(() => {
      cardRef.current?.scrollIntoView({
        block: 'center',
        inline: 'nearest',
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      })
    })

    return () => {
      cancelAnimationFrame(frame)
    }
  }, [isSelected, prefersReducedMotion])

  const handleBuy = useCallback(() => {
    onBuy(offer)
  }, [offer, onBuy])

  const handleSelect = useCallback(() => {
    onSelect(offer)
  }, [offer, onSelect])

  const cardClass = [
    'sn-card',
    `sn-card--${offer.tier}`,
    isBestValue && 'sn-card--best-value',
    isPopular && 'sn-card--popular',
    isPremium && 'sn-card--premium',
    offer.badge === 'starter' && 'sn-card--starter',
    isSelected && 'sn-card--selected',
  ]
    .filter(Boolean)
    .join(' ')

  const badgeLabel = offer.badge === 'best_value' ? BADGE_LABELS.best_value : null
  const usesGeneratedPremiumArt = offer.tier === 'premium' && PREMIUM_ART_BY_BRAND[brandId] != null

  return (
    <m.article
      ref={cardRef}
      data-testid='package-card'
      className={cardClass}
      whileTap={{ scale: 0.97 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
    >
      <button
        type='button'
        data-testid='package-card-select'
        className='sn-card__select'
        onClick={handleSelect}
        aria-label={`Select ${formatGC(offer.goldCoins)} Gold Coins package`}
        aria-pressed={isSelected}
      />
      {/* Badge - floats above top edge */}
      {badgeLabel != null && (
        <div className='sn-card__badge-wrap'>
          <span className={`sn-card__badge sn-card__badge--${String(offer.badge)}`}>{badgeLabel}</span>
        </div>
      )}

      {/* GC amount - the hero number, biggest element */}
      <div className='sn-card__gc'>
        <span className='sn-card__gc-amount'>{formatGC(offer.goldCoins)}</span>
        <span className='sn-card__gc-label'>Gold Coins</span>
      </div>

      <span className='sn-card__value'>{formatValue(offer.valuePerDollar)}</span>

      {/* Coin artwork - flex-grows to absorb variable space, keeping bottom aligned */}
      <div className='sn-card__image-wrap' aria-hidden='true'>
        <img
          className={`sn-card__coins${usesGeneratedPremiumArt ? ' sn-card__coins--xainflow-premium' : ''}`}
          src={getPackageArtPath(offer, brandId)}
          alt=''
          loading='lazy'
          draggable={false}
        />
      </div>

      {/* Footer - SC + buy always pinned to bottom */}
      <div className='sn-card__footer'>
        {offer.sweepstakeCoins > 0 && (
          <div className='sn-card__sc-row'>
            <span className='sn-card__sc-amount'>{formatSC(offer.sweepstakeCoins)}</span>
            <span className='sn-card__sc-rate'>{formatFreeScRate(offer)}</span>
          </div>
        )}

        <m.button
          data-testid='package-card-buy'
          className='sn-card__buy'
          animate={
            isBestValue && !prefersReducedMotion
              ? {
                  scale: [1, 1.03, 1],
                }
              : undefined
          }
          transition={
            isBestValue
              ? {
                  duration: 2.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }
              : undefined
          }
          whileTap={{ scale: 0.95 }}
          onClick={handleBuy}
          aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
        >
          {offer.oldPrice != null && offer.oldPrice > offer.price && (
            <span className='sn-card__old-price'>{formatShopPrice(offer.oldPrice, offer.currency)}</span>
          )}
          <span className='sn-card__buy-price'>{formatShopPrice(offer.price, offer.currency)}</span>
        </m.button>
      </div>
    </m.article>
  )
}

export const PackageCard = memo(PackageCardComponent)
