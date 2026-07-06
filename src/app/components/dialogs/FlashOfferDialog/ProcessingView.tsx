import { useEffect, useRef } from 'react'
import { m } from 'motion/react'

import { useDialogActions } from '@/app/stores/core/useUIStore'
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { useFlashOfferActions, useFlashOfferData, useFlashOfferStore } from '@/app/stores/offers/useFlashOfferStore'

import { viewVariants } from './flashOfferUtils'

/** Purchase processing view that applies the completed flash-offer reward once. */
export function ProcessingView() {
  const { offer } = useFlashOfferData()
  const { reset } = useFlashOfferActions()
  const { addGC, addSC } = useWalletActions()
  const { openDialog } = useDialogActions()
  const hasCompletedRef = useRef(false)

  useEffect(() => {
    const unsubscribe = useFlashOfferStore.subscribe((state) => {
      if (state.status === 'purchased' && !hasCompletedRef.current && state.offer) {
        hasCompletedRef.current = true
        addGC(state.offer.gcAmount)
        addSC(state.offer.scAmount)
        reset()
        openDialog('purchaseSuccess')
      }
    })

    return () => {
      unsubscribe()
    }
  }, [addGC, addSC, reset, openDialog])

  if (!offer) return null

  return (
    <m.div className='flash-offer__processing' variants={viewVariants} initial='hidden' animate='visible' exit='exit'>
      <m.div
        className='flash-offer__spinner'
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      />
      <m.span
        className='flash-offer__processing-text'
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.3 }}
      >
        Processing your purchase...
      </m.span>
    </m.div>
  )
}
