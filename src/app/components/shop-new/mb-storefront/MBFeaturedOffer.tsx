/**
 * MBFeaturedOffer
 *
 * MegaBonanza featured first-purchase / daily-deal card. Uses the
 * production special-offer surface language: dark warm gradient panel,
 * brand tag band, production coin-pile art, flat shop-button CTA.
 * Strikethrough pricing appears only on the genuinely conditional
 * first-purchase offer.
 */

import { formatGC, formatShopPrice, getSavingsPercent } from '@/app/data/shopNewData'
import type { SpecialOfferConfig } from '@/app/types/shopNew'
import { m } from 'motion/react'
import { memo, useCallback } from 'react'

// Hero art comes from the same value-ladder family as the grid cards so the
// whole shop reads one art language; the welcome offer (10M GC) shows more
// wealth than the daily deal (5.5M GC).
const FEATURED_ART = '/assets/images/megabonanza/shop/value-tier-5-sacks-bars.png'
const DEAL_ART = '/assets/images/megabonanza/shop/value-tier-4-sack.png'

export interface MBFeaturedOfferProps {
  config: SpecialOfferConfig
  onBuy: (config: SpecialOfferConfig) => void
}

function MBFeaturedOfferComponent({ config, onBuy }: MBFeaturedOfferProps) {
  const { offer, headerText, variant } = config
  const savingsPercent = getSavingsPercent(offer.price, offer.oldPrice)

  const handleBuy = useCallback(() => {
    onBuy(config)
  }, [config, onBuy])

  return (
    <m.section
      data-testid='mb-featured-offer'
      className='mbsf-featured'
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, delay: 0.05 }}
      aria-label='Featured Gold Coin package'
    >
      <div className='mbsf-featured__band'>
        <span className='mbsf-featured__band-title'>{headerText}</span>
        {savingsPercent != null && savingsPercent > 0 && (
          <span className='mbsf-featured__band-save'>{savingsPercent}% OFF</span>
        )}
      </div>

      <div className='mbsf-featured__body'>
        <div className='mbsf-featured__info'>
          <span className='mbsf-featured__gc'>
            <span className='mbsf-featured__gc-amount'>{formatGC(offer.goldCoins)}</span>
            <span className='mbsf-featured__gc-label'>Gold Coins</span>
          </span>

          {(offer.sweepstakeCoins > 0 || offer.freeSpins > 0) && (
            <span className='mbsf-featured__chips'>
              {offer.sweepstakeCoins > 0 && <span className='mbsf-featured__sc'>+{offer.sweepstakeCoins} Free SC</span>}
              {offer.freeSpins > 0 && <span className='mbsf-featured__spins'>+{offer.freeSpins} Free SC Spins</span>}
            </span>
          )}

          <span className='mbsf-featured__once'>
            {variant === 'welcome' ? 'One-time offer for new players' : 'Daily featured package'}
            {offer.freeSpins > 0 && <span className='mbsf-featured__spins-note'>Free SC Spins on select games</span>}
          </span>

          <m.button
            data-testid='mb-featured-offer-buy'
            className='mbsf-featured__buy'
            whileTap={{ scale: 0.96 }}
            onClick={handleBuy}
            aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
          >
            {/* 4Ss-specific CTA: the one-time welcome deal is claimed, not browsed */}
            {variant === 'welcome' && <span className='mbsf-featured__buy-verb'>Claim</span>}
            {offer.oldPrice != null && offer.oldPrice > offer.price && (
              <span className='mbsf-featured__old-price'>Was {formatShopPrice(offer.oldPrice, offer.currency)}</span>
            )}
            <span className='mbsf-featured__price'>{formatShopPrice(offer.price, offer.currency)}</span>
          </m.button>
        </div>

        <img
          className='mbsf-featured__art'
          src={variant === 'welcome' ? FEATURED_ART : DEAL_ART}
          alt=''
          aria-hidden='true'
          draggable={false}
        />
      </div>
    </m.section>
  )
}

export const MBFeaturedOffer = memo(MBFeaturedOfferComponent)
