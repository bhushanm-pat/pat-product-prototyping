/**
 * MBSpecialOffersCarousel
 *
 * Horizontal scrolling carousel for special offers and a daily reward card.
 * Matches the redesign SpecialOffers layout with B2Carousel-style scroll.
 *
 * @see frontend/b2-megabonanza-ui/src/components/SpecialOffers/redesign/
 */

import type { ProcessedShopOffer } from '@/app/types/shop'
import { memo, useCallback, useRef, useState } from 'react'
import { MBSpecialOfferCard } from './MBSpecialOfferCard'
import { MBDailyRewardCard } from './MBDailyRewardCard'

export interface MBSpecialOffersCarouselProps {
  offers: ProcessedShopOffer[]
  onBuy: (offer: ProcessedShopOffer) => void
}

const CARD_WIDTH = 224
const GAP = 0

function MBSpecialOffersCarouselComponent({ offers, onBuy }: MBSpecialOffersCarouselProps) {
  const scrollRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)

  const totalItems = offers.length + 1

  const handleScroll = useCallback(() => {
    const el = scrollRef.current
    if (!el) return
    const index = Math.round(el.scrollLeft / (CARD_WIDTH + GAP))
    setActiveIndex(Math.max(0, Math.min(index, totalItems - 1)))
  }, [totalItems])

  const scrollToIndex = useCallback((index: number) => {
    const el = scrollRef.current
    if (!el) return
    el.scrollTo({ left: index * (CARD_WIDTH + GAP), behavior: 'smooth' })
  }, [])

  if (offers.length === 0) return null

  return (
    <div className='mb-shop__carousel'>
      <div className='mb-shop__carousel-scroll' ref={scrollRef} onScroll={handleScroll}>
        {offers.map((offer) => (
          <MBSpecialOfferCard key={offer.code} offer={offer} onBuy={onBuy} />
        ))}

        {/* Daily reward card — matching production DailyRewardCard */}
        <MBDailyRewardCard />
      </div>

      {totalItems > 1 && (
        <div className='mb-shop__dots' role='tablist' aria-label='Offer navigation'>
          {Array.from({ length: totalItems }, (_, i) => (
            <button
              data-testid='mbspecial-offers-carousel-scroll-to-index'
              key={i}
              className={`mb-shop__dot ${i === activeIndex ? 'mb-shop__dot--active' : ''}`}
              onClick={() => {
                scrollToIndex(i)
              }}
              role='tab'
              aria-selected={i === activeIndex}
              aria-label={`Offer ${String(i + 1)}`}
            />
          ))}
        </div>
      )}
    </div>
  )
}

MBSpecialOffersCarouselComponent.displayName = 'MBSpecialOffersCarousel'

export const MBSpecialOffersCarousel = memo(MBSpecialOffersCarouselComponent)
