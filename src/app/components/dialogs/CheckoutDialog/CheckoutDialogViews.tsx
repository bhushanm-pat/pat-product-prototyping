import { m } from 'motion/react'
import { ChevronDown, Fingerprint, LockKeyhole } from 'lucide-react'
import { useState } from 'react'

import { useBrand } from '@/app/brands'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'
import {
  ShopLegalInfoDialog,
  type ShopLegalTopic,
} from '@/app/components/shop-new/ShopLegalInfoDialog/ShopLegalInfoDialog'
import { Button } from '@/app/components/ui/Button'
import { Input } from '@/app/components/ui/Input'
import type { CheckoutOffer, CheckoutPhase } from './checkoutDialogTypes'
import { formatCheckoutNumber, formatCheckoutPrice, formatCheckoutSC } from './checkoutDialogFormatters'

const viewVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -20, transition: { duration: 0.2 } },
}

interface PurchaseViewProps {
  offer: CheckoutOffer
  onClose: () => void
  onPay: () => void
  showLegalText?: boolean
}

/**
 * Purchase screen with offer summary, express pay, card selector, and legal copy.
 */
export function PurchaseView({ offer, onPay, onClose, showLegalText = true }: PurchaseViewProps) {
  const [cvv, setCvv] = useState('')
  const [legalTopic, setLegalTopic] = useState<ShopLegalTopic | null>(null)
  const brand = useBrand()
  const formattedPrice = formatCheckoutPrice(offer.price, offer.currency)

  return (
    <m.div className='qp' variants={viewVariants} initial='hidden' animate='visible' exit='exit'>
      <div className='qp__title-bar'>
        <div className='qp__title-copy'>
          <span className='qp__title'>Quick Purchase</span>
          <span className='qp__subtitle'>Secure {brand.label} checkout</span>
        </div>
        <Button
          data-testid='checkout-dialog-close'
          variant='ghost'
          size='sm'
          className='qp__close-btn'
          onClick={onClose}
          aria-label='Close'
        >
          <BrandDialogIcon type='close' size={18} />
        </Button>
      </div>

      <div className='qp__divider' />

      <div className='qp__offer'>
        <div className='qp__offer-label'>
          <span className='qp__offer-amount'>GC {formatCheckoutNumber(offer.gcAmount)}</span>
        </div>

        <div className='qp__offer-features'>
          {offer.scAmount > 0 && (
            <div className='qp__offer-feature'>
              <div className='qp__offer-feature-icon'>
                <img src='/assets/images/icons/sc.webp' alt='Free Sweepstake Coins' />
              </div>
              <span className='qp__offer-feature-text'>Free SC {formatCheckoutSC(offer.scAmount)}</span>
            </div>
          )}
          {offer.freeSpins != null && offer.freeSpins > 0 && (
            <div className='qp__offer-feature'>
              <div className='qp__offer-feature-icon'>
                <img src='/assets/images/rewards/free-spins.webp' alt='Free SC Spins' />
              </div>
              <span className='qp__offer-feature-text'>{offer.freeSpins} Free SC Spins</span>
            </div>
          )}
          <div className='qp__offer-feature'>
            <div className='qp__offer-feature-icon'>
              <img src='/assets/images/icons/goldcoins.webp' alt='Exclusive GC Games' />
            </div>
            <span className='qp__offer-feature-text'>Exclusive GC Games</span>
          </div>
        </div>

        <div className='qp__offer-total'>
          {offer.oldPrice != null && offer.oldPrice > 0 && (
            <span className='qp__offer-old-price'>Was {formatCheckoutPrice(offer.oldPrice, offer.currency)}</span>
          )}
          <b className='qp__offer-price'>{formattedPrice}</b>
        </div>
      </div>

      <div className='qp__divider' />

      <div className='qp__express'>
        <button type='button' data-testid='checkout-express-pay' className='qp__express-btn' onClick={onPay}>
          <span className='qp__express-mark' aria-hidden='true'>
            <Fingerprint size={18} strokeWidth={2.5} />
          </span>{' '}
          Pay
        </button>
        <span className='qp__express-note'>Confirms with Face ID — no card details needed</span>
      </div>

      <div className='qp__pay-divider' role='presentation'>
        <span>or pay with card</span>
      </div>

      <div className='qp__payment'>
        <div className='qp__payment-label'>Select payment method</div>
        <div className='qp__card-selector'>
          <button type='button' className='qp__card-select' aria-label='Visa ending 4242. Change payment method'>
            <span className='qp__card-brand'>VISA</span>
            <span className='qp__card-number'>ending 4242</span>
            <span className='qp__card-expiry'>12/28</span>
            <span className='qp__card-change'>Change</span>
            <ChevronDown className='qp__card-chevron' aria-hidden='true' size={14} strokeWidth={2.4} />
          </button>
          <div className='qp__cvv-input'>
            <Input
              type='password'
              inputMode='numeric'
              maxLength={4}
              placeholder='CVV'
              value={cvv}
              onChange={(e) => {
                setCvv(e.target.value)
              }}
            />
          </div>
        </div>
      </div>

      <div className='qp__summary' aria-label='Order total'>
        <div className='qp__summary-row'>
          <span>Total today</span>
          <b>{formattedPrice}</b>
        </div>
        <div className='qp__summary-note'>
          <LockKeyhole aria-hidden='true' size={13} strokeWidth={2.5} />
          <span>Secure encrypted checkout</span>
        </div>
      </div>

      <m.div whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
        <Button
          data-testid='checkout-dialog-pay'
          variant='cta'
          size='lg'
          fullWidth
          className='qp__pay-btn'
          onClick={onPay}
        >
          Pay {formattedPrice}
        </Button>
      </m.div>

      {showLegalText ? (
        <>
          <p className='qp__legal'>
            No purchase necessary to play. Gold Coins are for entertainment purposes only. Free Sweepstake Coins can be
            redeemed for prizes. See{' '}
            <button
              type='button'
              className='qp__legal-link'
              data-testid='checkout-legal-terms'
              onClick={() => {
                setLegalTopic('terms')
              }}
            >
              Terms
            </button>{' '}
            and{' '}
            <button
              type='button'
              className='qp__legal-link'
              data-testid='checkout-legal-sweepstake-rules'
              onClick={() => {
                setLegalTopic('sweepstake-rules')
              }}
            >
              Sweepstake Rules
            </button>
            .
          </p>
          <ShopLegalInfoDialog
            topic={legalTopic}
            brandLabel={brand.label}
            onClose={() => {
              setLegalTopic(null)
            }}
          />
        </>
      ) : null}
    </m.div>
  )
}

function StateIcon({ stage }: { stage: CheckoutPhase }) {
  const variantClass =
    stage === 'in_progress'
      ? 'qp__state-icon--progress'
      : stage === 'success'
        ? 'qp__state-icon--success'
        : 'qp__state-icon--failed'

  return (
    <div className={`qp__state-icon ${variantClass}`}>
      <svg width='58' height='49' viewBox='0 0 58 49' fill='none'>
        {stage === 'in_progress' && (
          <g clipPath='url(#clip0)'>
            <path
              d='M45.5 19.84C43.39 19.84 41.48 18.98 40.1 17.6L45.5 12.2V4.57C49.72 4.57 53.14 7.99 53.14 12.2C53.14 16.42 49.72 19.84 45.5 19.84Z'
              fill='var(--color-warning)'
            />
            <path
              fillRule='evenodd'
              clipRule='evenodd'
              d='M57.5 12.2C57.5 18.83 52.13 24.2 45.5 24.2C38.87 24.2 33.5 18.83 33.5 12.2C33.5 5.58 38.87.2 45.5.2 52.13.2 57.5 5.58 57.5 12.2Zm-2.18 0C55.32 17.63 50.92 22.02 45.5 22.02 40.08 22.02 35.68 17.63 35.68 12.2 35.68 6.78 40.08 2.38 45.5 2.38 50.92 2.38 55.32 6.78 55.32 12.2Z'
              fill='var(--color-warning)'
            />
          </g>
        )}
        {stage === 'success' && (
          <g clipPath='url(#clip0)'>
            <path
              fillRule='evenodd'
              clipRule='evenodd'
              d='M45.5.2C38.87.2 33.5 5.58 33.5 12.2 33.5 18.83 38.87 24.2 45.5 24.2 52.13 24.2 57.5 18.83 57.5 12.2 57.5 5.58 52.13.2 45.5.2Zm-.53 16.09 6.12-6.21c.54-.54.54-1.43 0-1.98-.26-.26-.61-.41-.97-.41-.37 0-.71.15-.97.41L44 13.33l-2.15-2.17c-.26-.27-.61-.41-.97-.41-.37 0-.71.15-.97.41-.26.26-.4.61-.4.99 0 .37.14.72.4.99l3.12 3.16c.26.26.61.41.97.41.37 0 .72-.15.98-.41Z'
              fill='var(--color-success)'
            />
          </g>
        )}
        {stage === 'failed' && (
          <g clipPath='url(#clip0)'>
            <path
              fillRule='evenodd'
              clipRule='evenodd'
              d='M53.75 12.2c0 4.56-3.69 8.25-8.25 8.25-1.5 0-2.91-.4-4.12-1.1l11.27-11.27c.7 1.21 1.1 2.62 1.1 4.12Zm-15.11 4.59 11.44-11.44C48.77 4.47 47.2 3.95 45.5 3.95c-4.56 0-8.25 3.69-8.25 8.25 0 1.7.51 3.27 1.39 4.59ZM57.5 12.2c0 6.63-5.37 12-12 12s-12-5.37-12-12S38.87.2 45.5.2s12 5.38 12 12Z'
              fill='var(--color-error)'
            />
          </g>
        )}
        <path
          fillRule='evenodd'
          clipRule='evenodd'
          d='M29.14 11.3H11.29c-.03-.11-.06-.23-.08-.34-.5-2.05-.94-3.86-2.95-5.15C7.17 5.12 5.87 4.84 4.42 4.8H2.08C1.23 4.8.5 5.53.5 6.39c0 .9.73 1.64 1.58 1.64h2.3c.89 0 1.66.16 2.22.53.57.33.97.94 1.21 1.84l5.41 20.78c.89 3.56 1.78 5.53 3.48 6.67 1.66 1.1 3.72 1.19 7.07 1.15h18.26c.85 0 1.58-.7 1.58-1.6 0-.86-.69-1.6-1.58-1.6H23.81c-2.71.04-4.32 0-5.25-.61-.77-.53-1.34-1.68-1.9-3.81h25.86c.73 0 1.37-.49 1.53-1.23l.49-2H15.77l-3.6-13.71h17.2c-.16-.8-.25-1.62-.25-2.47 0-.24.01-.49.02-.73ZM25.64 18.14c0-.5.49-.91 1.1-.91.61 0 1.1.41 1.1.91v6.17c0 .51-.49.91-1.1.91-.61 0-1.1-.4-1.1-.91v-6.17Zm-6.58 0c0-.5.49-.91 1.1-.91.6 0 1.1.41 1.1.91v6.17c0 .51-.5.91-1.1.91-.61 0-1.1-.4-1.1-.91v-6.17ZM37.34 40.94c2.14 0 3.88 1.76 3.88 3.93 0 2.17-1.74 3.93-3.88 3.93s-3.88-1.76-3.88-3.93c0-2.17 1.74-3.93 3.88-3.93Zm-17.01 0c2.14 0 3.88 1.76 3.88 3.93 0 2.17-1.74 3.93-3.88 3.93s-3.88-1.76-3.88-3.93c0-2.17 1.74-3.93 3.88-3.93Z'
          fill='white'
        />
        <defs>
          <clipPath id='clip0'>
            <rect width='24' height='24' fill='white' transform='translate(33.5 .2)' />
          </clipPath>
        </defs>
      </svg>
    </div>
  )
}

interface StateViewProps {
  offer: CheckoutOffer
  onClose: () => void
  stage: CheckoutPhase
  successBodyText?: string | null
  successCtaLabel?: string
  successSmallText?: string | null
  successTitle?: string
}

/**
 * Status screen shown while processing, after success, or after failure.
 */
export function StateView({
  stage,
  offer,
  onClose,
  successCtaLabel = 'Continue Playing',
  successTitle,
  successBodyText,
  successSmallText,
}: StateViewProps) {
  const brand = useBrand()
  const successFootnote =
    successSmallText === null
      ? null
      : (successSmallText ?? `This charge will appear on your statement as "${brand.label} GC Package".`)
  const titles: Record<string, string> = {
    in_progress: 'Purchase in progress',
    success: successTitle ?? 'Thank you for your purchase!',
    failed: 'Purchase failed',
  }
  const successBody =
    successBodyText === null
      ? null
      : (successBodyText ?? (
          <>
            You purchased <b>{formatCheckoutNumber(offer.gcAmount)} Gold Coins</b> for{' '}
            <b>{formatCheckoutPrice(offer.price, offer.currency)}</b>
          </>
        ))

  return (
    <m.div className='qp__state' variants={viewVariants} initial='hidden' animate='visible' exit='exit'>
      <StateIcon stage={stage} />
      <h3 className='qp__state-title'>{titles[stage]}</h3>

      {stage === 'in_progress' && <p className='qp__state-body'>Confirming your payment, please wait...</p>}

      {stage === 'success' && (
        <div className='qp__state-wrapper'>
          {successBody !== null ? <p className='qp__state-body'>{successBody}</p> : null}
          <Button
            data-testid='checkout-confirm-purchase'
            variant='cta'
            size='lg'
            fullWidth
            className='qp__state-btn'
            onClick={onClose}
          >
            {successCtaLabel}
          </Button>
          {successFootnote ? <p className='qp__state-small'>{successFootnote}</p> : null}
        </div>
      )}

      {stage === 'failed' && (
        <div className='qp__state-wrapper'>
          <p className='qp__state-body'>Please try again or contact customer support.</p>
          <Button
            data-testid='checkout-error-retry'
            variant='cta'
            size='lg'
            fullWidth
            className='qp__state-btn'
            onClick={onClose}
          >
            Try Again
          </Button>
        </div>
      )}
    </m.div>
  )
}
