import { useState } from 'react'
import { m } from 'motion/react'

import { useBrand } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { useFlashOfferActions, useFlashOfferData } from '@/app/stores/offers/useFlashOfferStore'

import { formatPrice, staggerContainer, staggerItem, viewVariants } from './flashOfferUtils'
import { getRewardIcon } from './rewardIcon'

/** Checkout view with order summary and mocked payment selection. */
export function CheckoutView() {
  const brand = useBrand()
  const { offer, pausedRemainingMs } = useFlashOfferData()
  const { cancelCheckout, confirmPurchase } = useFlashOfferActions()
  const [selectedPayment, setSelectedPayment] = useState<'card' | 'apple'>('card')

  if (!offer) return null

  const pausedSeconds = pausedRemainingMs !== null ? Math.ceil(pausedRemainingMs / 1000) : 0
  const checkoutFormattedPrice = formatPrice(offer.price, offer.currency)

  return (
    <m.div
      className='flash-offer__checkout'
      data-testid='flash-offer-checkout-view'
      variants={viewVariants}
      initial='hidden'
      animate='visible'
      exit='exit'
    >
      <m.div variants={staggerContainer} initial='hidden' animate='visible'>
        <m.div variants={staggerItem} className='flash-offer__timer-paused'>
          <span className='flash-offer__timer-paused-icon'>⏸</span>
          <span>Timer paused — {pausedSeconds}s remaining</span>
        </m.div>

        <m.div className='flash-offer__checkout-header' variants={staggerItem}>
          <span className='flash-offer__checkout-label'>Order Summary</span>
          <span className='flash-offer__checkout-offer-name'>{offer.title}</span>
        </m.div>

        <m.div className='flash-offer__summary' variants={staggerItem}>
          {offer.rewards.map((reward) => (
            <div key={reward.type} className='flash-offer__summary-row'>
              <div className='flash-offer__summary-currency'>
                <img
                  className='flash-offer__summary-icon'
                  src={getRewardIcon(reward, brand.currencyIcons)}
                  alt={reward.label}
                />
                <span className='flash-offer__summary-label'>{reward.label}</span>
              </div>
              <span className='flash-offer__summary-value'>{reward.amount}</span>
            </div>
          ))}
          <div className='flash-offer__summary-row'>
            <span className='flash-offer__summary-label'>Live Chat Access</span>
            <span className='flash-offer__summary-value'>Included</span>
          </div>
          <div className='flash-offer__summary-row'>
            <span className='flash-offer__summary-label'>Exclusive GC Games</span>
            <span className='flash-offer__summary-value'>Included</span>
          </div>
          <div className='flash-offer__summary-divider' />
          <div className='flash-offer__summary-row'>
            <span className='flash-offer__summary-label'>Total</span>
            <span className='flash-offer__summary-total'>{checkoutFormattedPrice}</span>
          </div>
        </m.div>

        <m.div className='flash-offer__payment-section' variants={staggerItem}>
          <div className='flash-offer__payment-label'>Payment Method</div>
          <div className='flash-offer__payment-options'>
            <Button
              data-testid='flash-offer-dialog-selected-payment'
              variant='ghost'
              className={`flash-offer__payment-option ${selectedPayment === 'card' ? 'flash-offer__payment-option--selected' : ''}`}
              onClick={() => {
                setSelectedPayment('card')
              }}
            >
              <div
                className={`flash-offer__payment-radio ${selectedPayment === 'card' ? 'flash-offer__payment-radio--selected' : ''}`}
              >
                {selectedPayment === 'card' && (
                  <m.div
                    className='flash-offer__payment-radio-dot'
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  />
                )}
              </div>
              <span className='flash-offer__payment-name'>Credit Card •••• 4242</span>
            </Button>

            <Button
              data-testid='flash-offer-dialog-selected-payment-2'
              variant='ghost'
              className={`flash-offer__payment-option ${selectedPayment === 'apple' ? 'flash-offer__payment-option--selected' : ''}`}
              onClick={() => {
                setSelectedPayment('apple')
              }}
            >
              <div
                className={`flash-offer__payment-radio ${selectedPayment === 'apple' ? 'flash-offer__payment-radio--selected' : ''}`}
              >
                {selectedPayment === 'apple' && (
                  <m.div
                    className='flash-offer__payment-radio-dot'
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 20 }}
                  />
                )}
              </div>
              <span className='flash-offer__payment-name'>Apple Pay</span>
            </Button>
          </div>
        </m.div>

        <m.div className='flash-offer__checkout-actions' variants={staggerItem}>
          <m.div whileTap={{ scale: 0.97 }} transition={{ type: 'spring', stiffness: 500, damping: 25 }}>
            <Button
              data-testid='flash-offer-dialog-confirm-purchase'
              variant='cta'
              size='lg'
              fullWidth
              className='flash-offer__primary-action'
              onClick={confirmPurchase}
            >
              CONFIRM PURCHASE
            </Button>
          </m.div>
          <Button
            data-testid='flash-offer-dialog-cancel-checkout'
            variant='ghost'
            size='sm'
            fullWidth
            className='flash-offer__secondary-action'
            onClick={cancelCheckout}
          >
            Cancel
          </Button>
        </m.div>
      </m.div>
    </m.div>
  )
}
