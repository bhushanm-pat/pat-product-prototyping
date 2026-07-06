/**
 * FlashOfferDialog
 *
 * 30-second time-limited purchase popup with three internal views:
 * OfferView (countdown + offer), CheckoutView (order summary), ProcessingView (spinner).
 */

import { useCallback } from 'react'
import { AnimatePresence } from 'motion/react'

import { Modal } from '@/app/components/ui/Modal'
import { useFlashOfferActions, useFlashOfferData, useIsFlashOfferVisible } from '@/app/stores/offers/useFlashOfferStore'

import { CheckoutView } from './CheckoutView'
import { OfferView } from './OfferView'
import { ProcessingView } from './ProcessingView'
import './FlashOfferDialog.css'

/**
 * Self-contained dialog that renders nothing when not visible.
 * Manages its own lifecycle via useFlashOfferStore.
 */
export function FlashOfferDialog() {
  const { status } = useFlashOfferData()
  const { dismiss } = useFlashOfferActions()
  const isVisible = useIsFlashOfferVisible()

  const handleClose = useCallback(() => {
    if (status === 'processing') return
    dismiss()
  }, [status, dismiss])

  return (
    <Modal
      isOpen={isVisible}
      onClose={handleClose}
      size='sm'
      showCloseButton={status !== 'processing'}
      closeOnBackdropClick={status !== 'processing'}
      closeOnEscape={status !== 'processing'}
      closeButtonClassName='flash-offer__close'
    >
      <Modal.Content className='flash-offer__content'>
        <AnimatePresence mode='wait'>
          {status === 'showing' && <OfferView key='offer' />}
          {status === 'checkout' && <CheckoutView key='checkout' />}
          {status === 'processing' && <ProcessingView key='processing' />}
        </AnimatePresence>
      </Modal.Content>
    </Modal>
  )
}
