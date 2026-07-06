/**
 * ShopTile Component (Web Redesign)
 *
 * Displays a shop offer tile matching the PlayFame web redesign.
 * Structure: Full-width tag header band → GC amount → SC pill → FS pill → Buy button.
 * The tag header is a full-width band with rounded top corners and a bottom border.
 * A small icon (coins/ruby/medal) overlaps the top-left corner.
 *
 * @see frontend/b2-playfame-ui/src/components/ShopTile/redesign/index.tsx
 * @see frontend/b2-playfame-ui/src/components/ShopTile/redesign/components/Tags/styles.module.scss
 */

import { getBadgeImageUrl } from '@/app/data/getShopOffers'
import type { ProcessedShopOffer } from '@/app/types/shop'
import { m } from 'motion/react'
import { memo } from 'react'
import './ShopTile.css'

export interface ShopTileProps {
  /** Processed offer data for display */
  offer: ProcessedShopOffer
  /** Click handler for the buy button */
  onBuy?: (offer: ProcessedShopOffer) => void
  /** Render as special offer tile (wider, in carousel) */
  variant?: 'grid' | 'carousel'
}

/** SC currency icon URL */
const SC_CURRENCY_URL = '/assets/images/rewards/sweeps-coins.webp'

/** Free spins tag pattern */
const FREE_SPINS_PATTERN = /^\+\d+\s?[Ff]ree\s+[Ss]pins$/i

/**
 * Get the display tag text for an offer.
 * Filters out internal tags and free spins. Returns the last meaningful tag.
 */
function getDisplayTag(tags: string[] = []): string {
  const displayTags = tags.filter(
    (tag) => tag !== 'special_offer' && tag !== 'vip_offer' && !FREE_SPINS_PATTERN.test(tag),
  )
  const lastTag = displayTags[displayTags.length - 1]
  return lastTag ? lastTag.split('_').join(' ') : 'Gold Coins Package'
}

/**
 * ShopTile renders a single offer tile in the redesigned web shop style.
 */
function ShopTileComponent({ offer, onBuy, variant = 'grid' }: ShopTileProps) {
  const {
    badgeType,
    isVip,
    isSpecial,
    formattedGoldCoins,
    formattedPrice,
    formattedOldPrice,
    sweepstakeMoney,
    goldMoney,
    tags,
  } = offer

  const badgeImageUrl = getBadgeImageUrl(badgeType, goldMoney)
  const freeSpinsTag = tags.find((tag) => FREE_SPINS_PATTERN.test(tag))?.toUpperCase()
  const displayTag = getDisplayTag(tags)
  const isCarousel = variant === 'carousel'
  const isInStore = !isCarousel

  const rootClass = [
    'stv2',
    isCarousel ? 'stv2--carousel' : '',
    isVip ? 'stv2--vip' : '',
    isSpecial && !isVip ? 'stv2--special' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const tagClass = [
    'stv2__tag-header',
    isVip ? 'stv2__tag-header--vip' : '',
    isInStore ? 'stv2__tag-header--instore' : '',
    isSpecial && !isVip ? 'stv2__tag-header--special' : '',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <m.article
      data-testid='shop-tile'
      className={rootClass}
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
    >
      {/* Icon overlapping top-left of tag header */}
      <img src={badgeImageUrl} alt='' className='stv2__icon' aria-hidden='true' />

      {/* Full-width tag header band */}
      <div className={tagClass}>
        <span className={`stv2__tag-text ${!isVip ? 'stv2__tag-text--rows' : ''}`}>{displayTag}</span>
      </div>

      {/* Offer information section */}
      <div className='stv2__info'>
        {/* GC Amount */}
        <h4 className={`stv2__gc-amount ${isVip ? 'stv2__gc-amount--vip' : ''}`}>
          {formattedGoldCoins}
          <span className='stv2__gc-label'>Gold Coins</span>
        </h4>

        {/* Free SC pill */}
        {sweepstakeMoney != null && sweepstakeMoney > 0 && (
          <span className='stv2__sc-pill'>
            <img src={SC_CURRENCY_URL} alt='' className='stv2__sc-icon' aria-hidden='true' />
            FREE SC {sweepstakeMoney}
          </span>
        )}

        {/* Free Spins pill */}
        {freeSpinsTag && <span className='stv2__fs-pill'>{freeSpinsTag}</span>}

        {/* Buy button */}
        <m.button
          data-testid='shop-tile-buy-btn'
          className='stv2__buy-btn'
          onClick={() => onBuy?.(offer)}
          whileTap={{ scale: 0.97 }}
        >
          <span className='stv2__price'>{formattedPrice}</span>
          {formattedOldPrice && <span className='stv2__old-price'>Was {formattedOldPrice}</span>}
        </m.button>
      </div>
    </m.article>
  )
}

ShopTileComponent.displayName = 'ShopTile'

export const ShopTile = memo(ShopTileComponent)
export default ShopTile
