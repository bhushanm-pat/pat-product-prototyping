/**
 * MBSpecialOfferCard
 *
 * Special/VIP offer card for the MegaBonanza shop carousel.
 * Matches the redesign SpecialShopTile: dark background card,
 * coin image overlapping at top, tag area, GC title, buy button,
 * animated running line (marquee) at bottom in red bar.
 *
 * @see frontend/b2-megabonanza-ui/src/components/ShopTile/redesign/components/SpecialShopTile/
 * @see frontend/b2-megabonanza-ui/src/components/ShopTile/redesign/components/SpecialShopCard/
 */

import { formatAmount, formatPrice } from '@/app/data/getShopOffers'
import type { ProcessedShopOffer } from '@/app/types/shop'
import { m } from 'motion/react'
import { memo } from 'react'

/** SC currency icon */
const SC_ICON = '/assets/images/rewards/sweeps-coins.webp'
/** Coin image */
const COIN_IMG = '/assets/images/megabonanza/shop/coin_large.webp'
/** Chat icon for running line */
const CHAT_ICON = '/assets/images/megabonanza/shop/chat.svg'

export interface MBSpecialOfferCardProps {
  offer: ProcessedShopOffer
  onBuy: (offer: ProcessedShopOffer) => void
}

function MBSpecialOfferCardComponent({ offer, onBuy }: MBSpecialOfferCardProps) {
  const gcAmount = formatAmount(offer.goldMoney)
  const currentPrice = formatPrice(offer.price, offer.currency)
  const oldPrice = offer.oldPrice != null ? formatPrice(offer.oldPrice, offer.currency) : null
  const scAmount = offer.sweepstakeMoney ?? 0
  const scFormatted = scAmount > 0 ? scAmount.toFixed(scAmount % 1 === 0 ? 0 : 2) : null

  return (
    <m.article
      className='mb-special-card'
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* Green SC label above card */}
      {scFormatted && <span className='mb-special-card__sc-label'>Free SC {scFormatted}</span>}

      {/* Dark card body */}
      <div className='mb-special-card__body'>
        {/* Coin image — overlapping above */}
        <figure className='mb-special-card__coin-figure'>
          <img src={COIN_IMG} alt='' className='mb-special-card__coin-img' aria-hidden='true' />
        </figure>

        {/* Title */}
        <h3 className='mb-special-card__title'>
          <span className='mb-special-card__title-amount'>{gcAmount}</span> Gold Coins
        </h3>

        {/* Buy button */}
        <m.button
          data-testid='mbspecial-offer-card-buy'
          className='mb-special-card__btn'
          onClick={() => {
            onBuy(offer)
          }}
          whileTap={{ scale: 0.97 }}
        >
          {oldPrice && <span className='mb-special-card__old-price'>{oldPrice}</span>}
          Get Now for {currentPrice}
        </m.button>
      </div>

      {/* Red running line at bottom */}
      <div className='mb-special-card__running-line'>
        <div className='mb-special-card__running-line-track'>
          {/* Duplicate content for seamless loop */}
          {[0, 1].map((key) => (
            <div key={key} className='mb-special-card__running-line-content' aria-hidden={key === 1}>
              {scAmount > 0 && (
                <span className='mb-special-card__rl-item'>
                  <img src={SC_ICON} alt='' className='mb-special-card__rl-icon' />
                  Free Sweepstake Coins {scFormatted}
                </span>
              )}
              <span className='mb-special-card__rl-item'>
                <img src={CHAT_ICON} alt='' className='mb-special-card__rl-icon' />
                Live Chat Access
              </span>
            </div>
          ))}
        </div>
      </div>
    </m.article>
  )
}

MBSpecialOfferCardComponent.displayName = 'MBSpecialOfferCard'

export const MBSpecialOfferCard = memo(MBSpecialOfferCardComponent)
