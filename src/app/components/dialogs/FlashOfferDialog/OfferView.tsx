import { m } from 'motion/react'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useFlashOfferActions, useFlashOfferData } from '@/app/stores/offers/useFlashOfferStore'

import { CountdownTimer } from './CountdownTimer'
import { RewardGrid } from './RewardGrid'
import {
  calcDiscount,
  formatPrice,
  formatSavings,
  priceReveal,
  staggerContainer,
  staggerItem,
  useCountdown,
  viewVariants,
} from './flashOfferUtils'

const priceGlowInitial = '0 0 0px color-mix(in oklch, var(--color-cyan-bright) 0%, transparent)'
const priceGlowVisible = '0 0 16px color-mix(in oklch, var(--color-cyan-bright) 40%, transparent)'

/** Main flash-offer sales view. */
export function OfferView() {
  const brand = useBrand()
  const { offer, expiresAt } = useFlashOfferData()
  const { startCheckout, expire, dismiss } = useFlashOfferActions()
  const remainingSeconds = useCountdown(expiresAt ?? 0, expire)

  if (!offer || expiresAt === null) return null

  const formattedPrice = formatPrice(offer.price, offer.currency)
  const formattedOldPrice = offer.oldPrice != null ? formatPrice(offer.oldPrice, offer.currency) : null
  const discount = offer.oldPrice != null ? calcDiscount(offer.oldPrice, offer.price) : null
  const savings = offer.oldPrice != null ? formatSavings(offer.oldPrice, offer.price, offer.currency) : null
  const isUrgent = remainingSeconds <= 10

  const cardClass = isUrgent ? 'flash-offer__card flash-offer__card--urgent' : 'flash-offer__card'
  const badgeClass = isUrgent
    ? 'flash-offer__discount-badge flash-offer__discount-badge--urgent'
    : 'flash-offer__discount-badge'

  return (
    <m.div className='flash-offer' variants={viewVariants} initial='hidden' animate='visible' exit='exit'>
      <m.div className='flash-offer__inner' variants={staggerContainer} initial='hidden' animate='visible'>
        {brand.flashOfferPopupImage && (
          <m.div data-testid='flash-offer-brand-art' className='flash-offer__brand-art' variants={staggerItem}>
            <img
              src={brand.flashOfferPopupImage}
              alt={`${brand.label} first deposit offer`}
              className='flash-offer__brand-art-image'
            />
          </m.div>
        )}

        <CountdownTimer remainingSeconds={remainingSeconds} ttlSeconds={offer.ttlSeconds} />

        <m.div variants={staggerItem}>
          <span data-testid='flash-offer-tagline' className='flash-offer__tagline'>
            {offer.tagline}
          </span>
        </m.div>

        <m.h2 data-testid='flash-offer-title' className='flash-offer__title' variants={staggerItem}>
          {offer.title}
        </m.h2>

        <m.div className={cardClass} variants={staggerItem}>
          <div className='flash-offer__card-shimmer' />
          {discount !== null && (
            <span data-testid='flash-offer-discount-badge' className={badgeClass}>
              {discount}% OFF
            </span>
          )}

          <RewardGrid rewards={offer.rewards} currencyIcons={brand.currencyIcons} />

          <m.div className='flash-offer__pricing' data-testid='flash-offer-pricing' variants={priceReveal}>
            <div className='flash-offer__pricing-row'>
              {formattedOldPrice && (
                <span className='flash-offer__old-price'>
                  <span className='flash-offer__was-label'>was</span>
                  {formattedOldPrice}
                </span>
              )}
              <m.span
                className='flash-offer__price'
                initial={{ scale: 1.15, textShadow: priceGlowInitial }}
                animate={{ scale: 1, textShadow: priceGlowVisible }}
                transition={{ duration: 0.5, delay: 0.5, ease: [0.22, 1, 0.36, 1] }}
              >
                {formattedPrice}
              </m.span>
            </div>

            {savings && (
              <m.div
                className='flash-offer__savings'
                data-testid='flash-offer-savings'
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7, duration: 0.3 }}
              >
                <img className='flash-offer__savings-icon' src='/assets/images/icons/you save icon.png' alt='' />
                You save {savings}
              </m.div>
            )}
          </m.div>

          <div data-testid='flash-offer-benefits' className='flash-offer__benefits'>
            <div className='flash-offer__benefit'>
              <span className='flash-offer__benefit-marker' aria-hidden='true'>
                Chat
              </span>
              <span className='flash-offer__benefit-text'>Live Chat Access</span>
            </div>
            <div className='flash-offer__benefit'>
              <span className='flash-offer__benefit-marker' aria-hidden='true'>
                VIP
              </span>
              <span className='flash-offer__benefit-text'>Exclusive GC Games</span>
            </div>
          </div>
        </m.div>

        <m.div className='flash-offer__buy-button' variants={staggerItem}>
          <p className='sr-only' aria-live='polite'>
            {offer.title}. Current price {formattedPrice}. {String(remainingSeconds)} seconds remaining.
            {remainingSeconds <= 5 ? ' Critical urgency.' : remainingSeconds <= 10 ? ' Warning urgency.' : ''}
          </p>
          <m.div whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
            <Button
              data-testid='flash-offer-dialog-start-checkout'
              variant='action'
              size='lg'
              fullWidth
              className='flash-offer__primary-action'
              onClick={startCheckout}
            >
              BUY NOW — {formattedPrice}
            </Button>
          </m.div>
        </m.div>

        <m.div variants={staggerItem}>
          <button data-testid='flash-offer-dialog-dismiss' className='flash-offer__dismiss' onClick={dismiss}>
            No thanks
          </button>
        </m.div>
      </m.div>
    </m.div>
  )
}
