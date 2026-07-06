/**
 * JPShopBannerCarousel
 *
 * Data-driven Jackpota top-shop offer carousel. Slides are compact shop
 * cards instead of page heroes, so campaign banners, referral, daily reward,
 * and chain offers can coexist in one horizontal merchandising rail.
 */

import { PRESET_IDS, FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG } from '@/app/data/presets'
import { formatGC, formatShopPrice, getSavingsPercent } from '@/app/data/shopNewData'
import { useChainOfferRegistry } from '@/app/chainoffer-simulator/stores/useChainOfferRegistry'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import { useSelectedOfferActions } from '@/app/stores/offers/useSelectedOffer'
import type { SpecialOfferConfig } from '@/app/types/shopNew'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'
import { memo, useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'

const PURCHASE_ART = '/assets/images/shop-new/xainflow-fresh-jackpota-chest-cutout.png'
const REFER_ART = '/assets/images/shop-new/xainflow-jackpota-refer-friend-cutout.png'
const CHAIN_ART = '/assets/images/shop-new/xainflow-jackpota-bundle-rewards-cutout.png'

/** Accumulated wheel delta required before a gesture pages to the next slide. */
const WHEEL_PAGE_THRESHOLD = 40
/** Quiet period after the last wheel event before a new gesture may page again. */
const WHEEL_GESTURE_IDLE_MS = 150

type JPShopBannerSlide =
  | { id: 'featured'; kind: 'purchase'; config: SpecialOfferConfig }
  | { id: 'refer'; kind: 'referral' }
  | { id: 'chain'; kind: 'chainOffer' }

export interface JPShopBannerCarouselProps {
  featuredOffer?: SpecialOfferConfig
  onBuy: (config: SpecialOfferConfig) => void
}

function ensureJackpotaChainOffer(): void {
  const registry = useChainOfferRegistry.getState()

  if (!registry.items.has(PRESET_IDS.figmaChainOfferJackpota)) {
    registry.create(PRESET_IDS.figmaChainOfferJackpota, FIGMA_CHAIN_OFFER_CLASSIC_JACKPOTA_CONFIG)
    registry.markInitialized()
  }
}

function JPShopBannerCarouselComponent({ featuredOffer, onBuy }: JPShopBannerCarouselProps) {
  const prefersReducedMotion = useReducedMotion()
  const { ref: trackRef, isDragging } = useDragScroll()
  const [activeIndex, setActiveIndex] = useState(0)
  const navigate = useNavigate()
  const { selectOffer } = useSelectedOfferActions()
  const { clearTimeouts: clearWheelGestureTimer, scheduleTimeout: scheduleWheelGestureTimer } = useTimeoutRegistry()

  const slides = useMemo<JPShopBannerSlide[]>(() => {
    const base: JPShopBannerSlide[] = [
      { id: 'refer', kind: 'referral' },
      { id: 'chain', kind: 'chainOffer' },
    ]

    return featuredOffer ? [{ id: 'featured', kind: 'purchase', config: featuredOffer }, ...base] : base
  }, [featuredOffer])

  const slideCount = slides.length

  const scrollToSlide = useCallback(
    (index: number) => {
      const track = trackRef.current
      const target = track?.querySelector<HTMLElement>(`[data-slide-index="${String(index)}"]`)
      if (!target) return

      target.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
        inline: 'start',
      })
      setActiveIndex(index)
    },
    [prefersReducedMotion, trackRef],
  )

  const moveBy = useCallback(
    (delta: number) => {
      scrollToSlide((activeIndex + delta + slides.length) % slides.length)
    },
    [activeIndex, scrollToSlide, slides.length],
  )

  const updateActiveSlide = useCallback(() => {
    const track = trackRef.current
    if (!track) return

    const slideEls = Array.from(track.querySelectorAll<HTMLElement>('[data-slide-index]'))
    const nearest = slideEls.reduce(
      (best, slide, index) => {
        const distance = Math.abs(slide.offsetLeft - track.scrollLeft)
        return distance < best.distance ? { index, distance } : best
      },
      { index: 0, distance: Number.POSITIVE_INFINITY },
    )

    setActiveIndex(nearest.index)
  }, [trackRef])

  // Wheel gestures page slide-by-slide. Incremental scrollLeft updates are
  // useless here: the track's mandatory scroll-snap re-snaps after every
  // programmatic assignment, so small touchpad deltas would be swallowed.
  // Instead a gesture accumulates delta until it crosses the paging threshold,
  // then locks until wheel events go quiet (covers touchpad inertia tails).
  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const gesture = { accum: 0, locked: false }

    const nearestSlideIndex = (): number => {
      const slideEls = Array.from(track.querySelectorAll<HTMLElement>('[data-slide-index]'))
      let nearest = 0
      let nearestDistance = Number.POSITIVE_INFINITY

      slideEls.forEach((slide, index) => {
        const distance = Math.abs(slide.offsetLeft - track.scrollLeft)
        if (distance < nearestDistance) {
          nearest = index
          nearestDistance = distance
        }
      })

      return nearest
    }

    const handleWheel = (e: WheelEvent) => {
      const dominantDelta = Math.abs(e.deltaX) >= Math.abs(e.deltaY) ? e.deltaX : e.deltaY
      if (dominantDelta === 0) return

      const direction = dominantDelta > 0 ? 1 : -1
      const target = nearestSlideIndex() + direction
      const canPage = target >= 0 && target < slideCount
      if (!canPage && !gesture.locked) return

      e.preventDefault()
      clearWheelGestureTimer()
      scheduleWheelGestureTimer(() => {
        gesture.accum = 0
        gesture.locked = false
      }, WHEEL_GESTURE_IDLE_MS)

      if (gesture.locked) return
      if (Math.sign(gesture.accum) !== direction) gesture.accum = 0
      gesture.accum += dominantDelta
      if (Math.abs(gesture.accum) < WHEEL_PAGE_THRESHOLD) return

      gesture.locked = true
      gesture.accum = 0
      scrollToSlide(target)
    }

    track.addEventListener('wheel', handleWheel, { passive: false })

    return () => {
      clearWheelGestureTimer()
      track.removeEventListener('wheel', handleWheel)
    }
  }, [scrollToSlide, slideCount, trackRef, clearWheelGestureTimer, scheduleWheelGestureTimer])

  const openReferFriend = useCallback(() => {
    void navigate('/refer-friend?b=jackpota')
  }, [navigate])

  const openChainOffer = useCallback(() => {
    ensureJackpotaChainOffer()
    selectOffer(PRESET_IDS.figmaChainOfferJackpota, 'chainOffer', 'figmaChainOffer')
  }, [selectOffer])

  return (
    <section className='jpsf-banners' data-testid='jp-banner-carousel' aria-label='Special Offers'>
      <div className='jpsf-banners__header'>
        <h2 className='jpsf-banners__title'>Special Offers</h2>
        <div className='jpsf-banners__controls' aria-label='Special offer carousel controls'>
          <button
            type='button'
            data-testid='jp-banner-carousel-prev'
            className='jpsf-banners__nav'
            onClick={() => {
              moveBy(-1)
            }}
            aria-label='Previous special offer'
          >
            <ChevronLeft size={15} aria-hidden='true' />
          </button>
          <button
            type='button'
            data-testid='jp-banner-carousel-next'
            className='jpsf-banners__nav'
            onClick={() => {
              moveBy(1)
            }}
            aria-label='Next special offer'
          >
            <ChevronRight size={15} aria-hidden='true' />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className={`jpsf-banners__track${isDragging ? ' jpsf-banners__track--dragging' : ''}`}
        onScroll={updateActiveSlide}
      >
        {slides.map((slide, index) => {
          if (slide.kind === 'purchase') {
            const { offer, headerText, variant } = slide.config
            const savingsPercent = getSavingsPercent(offer.price, offer.oldPrice)

            return (
              <m.article
                key={slide.id}
                data-testid='jp-hero-offer'
                data-slide-index={index}
                className='jpsf-banner-card jpsf-banner-card--purchase'
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.28 }}
                aria-label='Featured Gold Coin package'
              >
                <span className='jpsf-banner-card__flag'>
                  {variant === 'welcome' ? 'FIRST PURCHASE OFFER' : headerText}
                </span>
                {savingsPercent != null && savingsPercent > 0 && (
                  <span className='jpsf-banner-card__save'>{savingsPercent}% OFF</span>
                )}
                <div className='jpsf-banner-card__body'>
                  <img
                    className='jpsf-banner-card__art'
                    src={PURCHASE_ART}
                    alt=''
                    aria-hidden='true'
                    draggable={false}
                  />
                  <div className='jpsf-banner-card__content'>
                    <span className='jpsf-banner-card__headline'>{formatGC(offer.goldCoins)}</span>
                    <span className='jpsf-banner-card__label'>Gold Coins</span>
                    <span className='jpsf-banner-card__bonus'>+{offer.sweepstakeCoins} Free SC</span>
                    {offer.freeSpins > 0 && (
                      <span className='jpsf-banner-card__sub'>+{offer.freeSpins} Free Spins on select games</span>
                    )}
                    {variant === 'welcome' && (
                      <span className='jpsf-banner-card__sub'>Available until your first purchase</span>
                    )}
                    <button
                      type='button'
                      data-testid='jp-hero-offer-buy'
                      className='jpsf-banner-card__cta jpsf-banner-card__cta--primary'
                      onClick={() => {
                        onBuy(slide.config)
                      }}
                      aria-label={`Buy ${formatGC(offer.goldCoins)} Gold Coins for ${formatShopPrice(offer.price, offer.currency)}`}
                    >
                      {offer.oldPrice != null && (
                        <span className='jpsf-banner-card__old-price'>
                          {formatShopPrice(offer.oldPrice, offer.currency)}
                        </span>
                      )}
                      <span className='jpsf-banner-card__price'>{formatShopPrice(offer.price, offer.currency)}</span>
                    </button>
                  </div>
                </div>
              </m.article>
            )
          }

          if (slide.kind === 'referral') {
            return (
              <m.article
                key={slide.id}
                data-testid='jp-refer-banner-slide'
                data-slide-index={index}
                className='jpsf-banner-card jpsf-banner-card--referral'
                initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
                animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
                transition={{ duration: 0.28, delay: 0.04 }}
                aria-label='Refer a Friend offer'
              >
                <span className='jpsf-banner-card__flag'>REFER A FRIEND</span>
                <div className='jpsf-banner-card__body'>
                  <img className='jpsf-banner-card__art' src={REFER_ART} alt='' aria-hidden='true' draggable={false} />
                  <div className='jpsf-banner-card__content'>
                    <span className='jpsf-banner-card__headline'>Refer a Friend</span>
                    <span className='jpsf-banner-card__bonus'>Up to 100 Free SC</span>
                    <span className='jpsf-banner-card__sub'>Invite friends and earn extra GC too</span>
                    <button
                      type='button'
                      data-testid='jp-refer-banner-open'
                      className='jpsf-banner-card__cta jpsf-banner-card__cta--secondary'
                      onClick={openReferFriend}
                    >
                      Invite
                    </button>
                  </div>
                </div>
              </m.article>
            )
          }

          return (
            <m.article
              key={slide.id}
              data-testid='jp-chain-banner-slide'
              data-slide-index={index}
              className='jpsf-banner-card jpsf-banner-card--chain'
              initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              animate={prefersReducedMotion ? { opacity: 1 } : { opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: 0.12 }}
              aria-label='Chain Offer'
            >
              <span className='jpsf-banner-card__flag'>CHAIN OFFER</span>
              <div className='jpsf-banner-card__body'>
                <img className='jpsf-banner-card__art' src={CHAIN_ART} alt='' aria-hidden='true' draggable={false} />
                <div className='jpsf-banner-card__content'>
                  <span className='jpsf-banner-card__headline'>Power Boost</span>
                  <span className='jpsf-banner-card__bonus'>Unlock GC + Free SC rewards</span>
                  <span className='jpsf-banner-card__sub'>Complete each step for the next prize</span>
                  <button
                    type='button'
                    data-testid='jp-chain-banner-open'
                    className='jpsf-banner-card__cta jpsf-banner-card__cta--secondary'
                    onClick={openChainOffer}
                  >
                    View Chain
                  </button>
                </div>
              </div>
            </m.article>
          )
        })}
      </div>

      <div className='jpsf-banners__dots' aria-hidden='true'>
        {slides.map((slide, index) => (
          <button
            key={slide.id}
            type='button'
            data-testid='jp-banner-carousel-dot'
            className={`jpsf-banners__dot${activeIndex === index ? ' jpsf-banners__dot--active' : ''}`}
            tabIndex={-1}
            onClick={() => {
              scrollToSlide(index)
            }}
          />
        ))}
      </div>
    </section>
  )
}

export const JPShopBannerCarousel = memo(JPShopBannerCarouselComponent)
