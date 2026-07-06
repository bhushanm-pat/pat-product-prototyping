/**
 * SpecialOffersCarousel Component
 *
 * Horizontal scrolling carousel for special/VIP offers at the top of the shop page.
 * Matches the PlayFame web SpecialOffers redesign: a titled section with
 * horizontally scrollable SpecialShopTile cards and pagination dots.
 *
 * @see frontend/b2-playfame-ui/src/components/SpecialOffers/redesign/index.tsx
 */

import { ShopTile } from '@/app/components/shop/ShopTile/ShopTile'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import type { ProcessedShopOffer } from '@/app/types/shop'
import { memo } from 'react'
import './SpecialOffersCarousel.css'

export interface SpecialOffersCarouselProps {
  /** Special/VIP offers to display in the carousel */
  offers: ProcessedShopOffer[]
  /** Click handler for the buy button */
  onBuy?: (offer: ProcessedShopOffer) => void
}

/**
 * SpecialOffersCarousel renders a horizontal scrolling section of special offer tiles.
 * Features a blurred decorative background and "Special Offers" title.
 *
 * @param props - Carousel props with offers array and buy handler
 * @returns Carousel section or null if no offers
 */
function SpecialOffersCarouselComponent({ offers, onBuy }: SpecialOffersCarouselProps) {
  const { ref: scrollRef } = useDragScroll()

  if (offers.length === 0) return null

  return (
    <section className='special-offers'>
      {/* Decorative blurred background */}
      <div className='special-offers__blur' aria-hidden='true' />

      {/* Section title */}
      <h2 className='special-offers__title'>Special Offers</h2>

      {/* Scrollable carousel */}
      <div className='special-offers__scroll' ref={scrollRef}>
        <div className='special-offers__track'>
          {offers.map((offer) => (
            <ShopTile key={offer.code} offer={offer} onBuy={onBuy} variant='carousel' />
          ))}
        </div>
      </div>
    </section>
  )
}

SpecialOffersCarouselComponent.displayName = 'SpecialOffersCarousel'

export const SpecialOffersCarousel = memo(SpecialOffersCarouselComponent)
export default SpecialOffersCarousel
