/**
 * SpecialOfferCard Component
 *
 * A single featured offer card for the top-of-shop carousel.
 * Clean vertical hierarchy, no cramming:
 *   Header band → Coin image → GC amount → Bonus line → Timer → Price CTA
 *
 * @param props - Component props
 * @param props.config - Special offer configuration with offer data and header metadata
 * @param props.onBuy - Called when the card or buy button is tapped
 * @returns A self-contained offer card
 *
 * @example
 * ```tsx
 * <SpecialOfferCard config={specialOffer} onBuy={handleBuy} />
 * ```
 */

import { useBrandId, type BrandId } from '@/app/brands'
import { formatGC, formatShopPrice, getCoinImagePath, getSavingsPercent } from '@/app/data/shopNewData'
import type { SpecialOfferConfig } from '@/app/types/shopNew'
import { m } from 'motion/react'
import { memo, useCallback } from 'react'
import './SpecialOfferCard.css'

export interface SpecialOfferCardProps {
  /** Special offer config (offer + presentation metadata) */
  config: SpecialOfferConfig
  /** Called when user taps the card or buy button */
  onBuy: (config: SpecialOfferConfig) => void
  /** Visual layout density */
  layout?: 'hero' | 'compact'
}

const FEATURED_ART_BY_BRAND: Partial<Record<BrandId, string>> = {
  jackpota: '/assets/images/shop-new/xainflow-fresh-jackpota-chest-cutout.png',
  megabonanza: '/assets/images/shop-new/xainflow-fresh-megabonanza-vault-cutout.png',
}

const COMPACT_ART_BY_BRAND_AND_VARIANT: Partial<
  Record<BrandId, Partial<Record<SpecialOfferConfig['variant'], string>>>
> = {
  jackpota: {
    deal: '/assets/images/jackpota/menu/coins-stack.svg',
    flash: '/assets/images/jackpota/daily-reward.png',
    vip: '/assets/images/jackpota/chest.png',
  },
  megabonanza: {
    deal: '/assets/images/megabonanza/shop/coin_large.webp',
    flash: '/assets/images/shop/CoinsLevel5.webp',
    vip: '/assets/images/shop/CoinsLevel7.webp',
  },
}

function getSpecialOfferArtPath(config: SpecialOfferConfig, brandId: BrandId, layout: 'hero' | 'compact'): string {
  if (layout === 'hero' && config.variant === 'welcome' && FEATURED_ART_BY_BRAND[brandId]) {
    return FEATURED_ART_BY_BRAND[brandId]
  }

  if (layout === 'compact') {
    const brandVariantArt = COMPACT_ART_BY_BRAND_AND_VARIANT[brandId]?.[config.variant]
    if (brandVariantArt) return brandVariantArt
  }

  return getCoinImagePath(config.offer.coinImageLevel)
}

function SpecialOfferCardComponent({ config, onBuy, layout = 'compact' }: SpecialOfferCardProps) {
  const brandId = useBrandId()
  const { offer, headerText, variant } = config
  const savingsPercent = getSavingsPercent(offer.price, offer.oldPrice)
  const artPath = getSpecialOfferArtPath(config, brandId, layout)
  const usesFeaturedArt = artPath === FEATURED_ART_BY_BRAND[brandId]

  const handleBuy = useCallback(() => {
    onBuy(config)
  }, [config, onBuy])

  return (
    <m.article className={`sn-socard sn-socard--${variant} sn-socard--${layout}`} data-testid='special-offer-card'>
      {/* Header band */}
      <div className='sn-socard__header'>
        <span className='sn-socard__header-text'>{headerText}</span>
        {Boolean(savingsPercent) && <span className='sn-socard__header-save'>{savingsPercent}% OFF</span>}
      </div>

      {/* Coin artwork */}
      <div className='sn-socard__art' aria-hidden='true'>
        <img
          className={`sn-socard__coins${usesFeaturedArt ? ' sn-socard__coins--xainflow-featured' : ''}`}
          src={artPath}
          alt=''
          loading='lazy'
          draggable={false}
        />
      </div>

      {/* GC amount — the dominant focal point */}
      <div className='sn-socard__gc'>
        <span className='sn-socard__gc-amount'>{formatGC(offer.goldCoins)}</span>
        <span className='sn-socard__gc-label'>Gold Coins</span>
      </div>

      {/* Bonuses — SC with FREE badge, spins */}
      {(offer.sweepstakeCoins > 0 || offer.freeSpins > 0) && (
        <div className='sn-socard__bonuses'>
          {offer.sweepstakeCoins > 0 && (
            <div className='sn-socard__sc-row'>
              <span className='sn-socard__sc-amount'>+{offer.sweepstakeCoins} Free SC</span>
            </div>
          )}
          {offer.freeSpins > 0 && <span className='sn-socard__spins'>+{offer.freeSpins} Free Spins</span>}
        </div>
      )}

      {/* CTA — pinned to bottom */}
      <div className='sn-socard__footer'>
        <div className='sn-socard__cta-area'>
          <m.button
            data-testid='special-offer-card-buy'
            className='sn-socard__cta'
            whileTap={{ scale: 0.95 }}
            onClick={handleBuy}
            aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
          >
            {offer.oldPrice != null && offer.oldPrice > offer.price && (
              <span className='sn-socard__old-price'>{formatShopPrice(offer.oldPrice, offer.currency)}</span>
            )}
            <span className='sn-socard__price'>{formatShopPrice(offer.price, offer.currency)}</span>
          </m.button>
        </div>
      </div>
    </m.article>
  )
}

export const SpecialOfferCard = memo(SpecialOfferCardComponent)
