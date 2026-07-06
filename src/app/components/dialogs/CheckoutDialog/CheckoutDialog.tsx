/**
 * CheckoutDialog Component
 *
 * Shared "Quick Purchase" checkout flow matching production QuickPurchaseDialog.
 * Layout: title bar → offer tile → divider → payment method → pay button → legal text.
 * State screens: in-progress (spinner), success (checkmark), failed (X).
 *
 * Used by: ShopPage, FlashOfferDialog, LowOnFundsDialog, and any purchase trigger.
 *
 * @see frontend/b2-playfame-ui/src/dialogs/QuickPurchaseDialog/
 */

import { Modal } from '@/app/components/ui'
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { AnimatePresence } from 'motion/react'
import { memo, useCallback, useEffect, useRef, useState } from 'react'
import { PurchaseView, StateView } from './CheckoutDialogViews'
import type { CheckoutDialogProps } from './checkoutDialogTypes'
import './CheckoutDialog.css'

export type { CheckoutDialogProps, CheckoutOffer } from './checkoutDialogTypes'

/* -----------------------------------------------------------------------------
 * Checkout phase state machine
 * -------------------------------------------------------------------------- */

type Phase = 'purchase' | 'in_progress' | 'success' | 'failed'

const PROCESSING_DELAY_MS = 1500

/* -----------------------------------------------------------------------------
 * CheckoutDialog
 * -------------------------------------------------------------------------- */

function CheckoutDialogComponent({
  isOpen,
  offer,
  onClose,
  onSuccess,
  successCtaLabel,
  successTitle,
  successBodyText,
  successSmallText,
  showLegalText = true,
}: CheckoutDialogProps) {
  const [phase, setPhase] = useState<Phase>('purchase')
  const { addGC, addSC } = useWalletActions()
  const { clearTimeouts: clearProcessingTimer, scheduleTimeout: scheduleProcessingTimer } = useTimeoutRegistry()
  const onSuccessRef = useRef(onSuccess)
  onSuccessRef.current = onSuccess

  // Reset phase when dialog opens
  useEffect(() => {
    if (isOpen) {
      setPhase('purchase')
    }
    return () => {
      clearProcessingTimer()
    }
  }, [isOpen, clearProcessingTimer])

  const handlePay = useCallback(() => {
    if (!offer) return
    setPhase('in_progress')
    clearProcessingTimer()

    scheduleProcessingTimer(() => {
      // Credit wallet
      addGC(offer.gcAmount)
      addSC(offer.scAmount)
      setPhase('success')
      onSuccessRef.current?.()
    }, PROCESSING_DELAY_MS)
  }, [offer, addGC, addSC, clearProcessingTimer, scheduleProcessingTimer])

  const handleClose = useCallback(() => {
    if (phase === 'in_progress') return
    onClose()
  }, [phase, onClose])

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      size='sm'
      showCloseButton={false}
      closeOnBackdropClick={phase !== 'in_progress'}
      closeOnEscape={phase !== 'in_progress'}
    >
      <Modal.Content className='qp-shell'>
        <AnimatePresence mode='wait'>
          {phase === 'purchase' && offer && (
            <PurchaseView
              key='purchase'
              offer={offer}
              onPay={handlePay}
              onClose={handleClose}
              showLegalText={showLegalText}
            />
          )}
          {(phase === 'in_progress' || phase === 'success' || phase === 'failed') && offer && (
            <StateView
              key={phase}
              stage={phase}
              offer={offer}
              onClose={handleClose}
              successCtaLabel={successCtaLabel}
              successTitle={successTitle}
              successBodyText={successBodyText}
              successSmallText={successSmallText}
            />
          )}
        </AnimatePresence>
      </Modal.Content>
    </Modal>
  )
}

CheckoutDialogComponent.displayName = 'CheckoutDialog'

export const CheckoutDialog = memo(CheckoutDialogComponent)
export default CheckoutDialog
