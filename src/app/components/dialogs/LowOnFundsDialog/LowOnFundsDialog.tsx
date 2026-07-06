/**
 * LowOnFundsDialog Component
 *
 * Modal displayed when user has insufficient funds to continue playing.
 * Accurately matches the native PlayFame LowOnCoinsModal design.
 *
 * Native structure (from native/playfame-app/src/modals/LowOnCoinsModal/):
 * - ModalWrapper with header text
 * - Content with SpecialOffersRow carousel
 * - Two action buttons (OutlineButton + ButtonFill)
 * - FooterText with legal links
 *
 * @see native/playfame-app/src/modals/LowOnCoinsModal/index.tsx
 * @see native/playfame-app/src/modals/LowOnCoinsModal/Content.tsx
 */

import { Modal } from '@/app/components/ui/Modal'
import { useBrandId } from '@/app/brands'
import { getLowFundsOffers, type LowFundsOffer } from '@/app/data/getLowFundsOffers'
import { useWalletActions } from '@/app/stores/core/useWalletStore'
import { useCallback, useMemo, useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { getLowFundsBrandUrls, getLowFundsDialogCopy, shouldShowLowFundsContinueState } from './LowOnFundsDialog.model'
import { LowOnFundsContinueState, LowOnFundsDefaultContent, LowOnFundsFooter } from './LowOnFundsDialog.parts'
import './LowOnFundsDialog.css'

export interface LowOnFundsDialogProps {
  /** Whether the dialog is open */
  isOpen: boolean
  /** Callback when dialog should close */
  onClose: () => void
  /** Current currency mode (GC or SC) */
  currency?: 'GC' | 'SC'
}

/**
 * LowOnFundsDialog - Modal for purchasing coins when balance is low.
 * Matches native PlayFame LowOnCoinsModal exactly.
 */
export function LowOnFundsDialog({ isOpen, onClose, currency = 'GC' }: LowOnFundsDialogProps) {
  const navigate = useNavigate()
  const brandId = useBrandId()
  const brandUrls = getLowFundsBrandUrls(brandId)
  const { addGC, addSC } = useWalletActions()
  const { clearTimeouts: clearPurchaseTimer, scheduleTimeout: schedulePurchaseTimer } = useTimeoutRegistry()

  // Get offers for the carousel
  const offers = useMemo(() => getLowFundsOffers(), [])

  // Carousel state
  const [activeIndex, setActiveIndex] = useState(0)
  const [isProcessing, setIsProcessing] = useState(false)
  const [purchasedOffer, setPurchasedOffer] = useState<LowFundsOffer | null>(null)
  const shouldShowContinueState = shouldShowLowFundsContinueState(brandId)

  // Reset carousel when dialog opens; clear pending purchase when closing.
  useEffect(() => {
    if (isOpen) {
      setActiveIndex(0)
      return
    }

    clearPurchaseTimer()

    setIsProcessing(false)
    setPurchasedOffer(null)
  }, [isOpen, clearPurchaseTimer])

  // Auto-rotate carousel every 8 seconds (matches native PLAY_INTERVAL)
  useEffect(() => {
    if (!isOpen || offers.length <= 1) return

    const interval = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % offers.length)
    }, 8000)

    return () => {
      clearInterval(interval)
    }
  }, [isOpen, offers.length])

  const dialogCopy = getLowFundsDialogCopy(currency)

  /**
   * Handle offer purchase (mock).
   * Adds the GC and SC from the offer to the wallet.
   */
  const handleBuy = useCallback(
    (offer: LowFundsOffer) => {
      setIsProcessing(true)

      clearPurchaseTimer()

      // Simulate purchase processing
      schedulePurchaseTimer(() => {
        addGC(offer.goldMoney)
        if (offer.sweepstakeMoney > 0) {
          addSC(offer.sweepstakeMoney)
        }
        setIsProcessing(false)
        if (shouldShowContinueState) {
          setPurchasedOffer(offer)
          return
        }
        onClose()
      }, 500)
    },
    [addGC, addSC, clearPurchaseTimer, onClose, schedulePurchaseTimer, shouldShowContinueState],
  )

  /**
   * Handle "Play Unlimited" / "Switch Currency" button.
   * Matches native onPlayUnlimited / onSwitchGameCurrency.
   */
  const handleSecondaryAction = useCallback(() => {
    onClose()
    // In native app: navigates to unlimited play games or switches currency
  }, [onClose])

  /**
   * Handle "Buy Gold Coins" / "Get Package" button.
   * Matches native onBuyGoldCoins.
   */
  const handlePrimaryAction = useCallback(() => {
    onClose()
    void navigate('/shop')
  }, [onClose, navigate])

  const handleTermsClick = useCallback(() => {
    window.open(brandUrls.terms, '_blank', 'noopener,noreferrer')
  }, [brandUrls.terms])

  const handleSweepstakesClick = useCallback(() => {
    window.open(brandUrls.sweepstakes, '_blank', 'noopener,noreferrer')
  }, [brandUrls.sweepstakes])

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full'>
      <Modal.Content className='low-funds-modal'>
        {purchasedOffer ? (
          <LowOnFundsContinueState purchasedOffer={purchasedOffer} onKeepPlaying={onClose} />
        ) : (
          <LowOnFundsDefaultContent
            activeIndex={activeIndex}
            brandId={brandId}
            dialogCopy={dialogCopy}
            isProcessing={isProcessing}
            offers={offers}
            onBuy={handleBuy}
            onPrimaryAction={handlePrimaryAction}
            onSecondaryAction={handleSecondaryAction}
          />
        )}

        {/* Footer - matches native FooterText */}
        <LowOnFundsFooter onTermsClick={handleTermsClick} onSweepstakesClick={handleSweepstakesClick} />
      </Modal.Content>
    </Modal>
  )
}

export default LowOnFundsDialog
