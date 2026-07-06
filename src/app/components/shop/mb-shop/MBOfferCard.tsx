/**
 * MBOfferCard
 *
 * Regular offer tile matching the MegaBonanza web shop redesign.
 * 67px-high dark horizontal row: coin image → "GC {amount}" → FreeSC tag → buy button.
 * No features bar, no white card — simple flat row on dark background.
 *
 * @see frontend/b2-megabonanza-ui/src/components/ShopTile/redesign/
 */

import type { ProcessedShopOffer } from '@/app/types/shop'
import { m } from 'motion/react'
import { memo } from 'react'

/** Coin image — matches getImageByGCAmount in the real codebase */
const COIN_IMG = '/assets/images/megabonanza/shop/coin_large.webp'

export interface MBOfferCardProps {
  offer: ProcessedShopOffer
  onBuy: (offer: ProcessedShopOffer) => void
}

/**
 * Get display tag from offer tags.
 * Filters internal tags, returns the last meaningful one.
 */
function getDisplayTag(tags: string[] = []): string | null {
  const filtered = tags.filter(
    (tag) => tag !== 'special_offer' && tag !== 'vip_offer' && !/^\+\d+\s?[Ff]ree\s+[Ss]pins$/i.test(tag),
  )
  return filtered[filtered.length - 1] ?? null
}

function MBOfferCardComponent({ offer, onBuy }: MBOfferCardProps) {
  const { formattedGoldCoins, formattedPrice, formattedOldPrice, sweepstakeMoney, tags } = offer

  const displayTag = getDisplayTag(tags)
  const scAmount = sweepstakeMoney ?? 0
  const scFormatted = scAmount > 0 ? scAmount.toFixed(scAmount % 1 === 0 ? 0 : 2) : null

  return (
    <m.article
      className='mb-offer-card'
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
    >
      {/* Tags overlay — absolute positioned at top-left */}
      {displayTag && (
        <div className='mb-offer-card__tags'>
          <span className='mb-offer-card__tag'>{displayTag}</span>
        </div>
      )}

      {/* Main horizontal row */}
      <div className='mb-offer-card__row'>
        <img src={COIN_IMG} alt='' className='mb-offer-card__coin' aria-hidden='true' />

        <span className='mb-offer-card__gc-text'>GC {formattedGoldCoins}</span>

        {scFormatted && <span className='mb-offer-card__sc-tag'>Free SC {scFormatted}</span>}

        <m.button
          data-testid='mboffer-card-buy'
          className='mb-offer-card__buy-btn'
          onClick={() => {
            onBuy(offer)
          }}
          whileTap={{ scale: 0.97 }}
        >
          {formattedOldPrice && <span className='mb-offer-card__old-price'>{formattedOldPrice}</span>}
          {formattedPrice}
        </m.button>
      </div>
    </m.article>
  )
}

MBOfferCardComponent.displayName = 'MBOfferCard'

export const MBOfferCard = memo(MBOfferCardComponent)
