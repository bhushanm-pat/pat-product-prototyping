/**
 * PostPurchaseUpsell Component
 *
 * Slides up shortly after purchase success.
 * Offers an exact Gold Coin top-up through checkout.
 * Auto-dismisses after a short decision window.
 */

import { X } from 'lucide-react'
import { m, AnimatePresence } from 'motion/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'
import './PostPurchaseUpsell.css'

export interface PostPurchaseUpsellProps {
  gcAmount: number
  bonusPrice: number
  currency: string
  onAccept: () => void
  onDismiss: () => void
}

const SHOW_DELAY_MS = 1400
const AUTO_DISMISS_MS = 13_000
const DISMISS_ANIMATION_MS = 300

function getRuntimeLocale(): string | undefined {
  if (typeof navigator === 'undefined') return undefined

  return navigator.languages[0] ?? navigator.language
}

/**
 * Renders the Post Purchase Upsell mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PostPurchaseUpsell({ gcAmount, bonusPrice, currency, onAccept, onDismiss }: PostPurchaseUpsellProps) {
  const [isVisible, setIsVisible] = useState(false)
  const [isDismissing, setIsDismissing] = useState(false)
  const onDismissRef = useRef(onDismiss)
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()
  onDismissRef.current = onDismiss
  const runtimeLocale = getRuntimeLocale()
  const formattedGcAmount = gcAmount.toLocaleString(runtimeLocale)
  const formattedBonusPrice = bonusPrice.toLocaleString(runtimeLocale, { style: 'currency', currency })

  useEffect(() => {
    scheduleTimeout(() => {
      setIsVisible(true)
    }, SHOW_DELAY_MS)
    scheduleTimeout(() => {
      setIsDismissing(true)
      scheduleTimeout(() => {
        onDismissRef.current()
      }, DISMISS_ANIMATION_MS)
    }, AUTO_DISMISS_MS)
  }, [scheduleTimeout])

  const handleDismiss = useCallback(() => {
    clearTimeouts()
    setIsDismissing(true)
    scheduleTimeout(() => {
      onDismissRef.current()
    }, DISMISS_ANIMATION_MS)
  }, [clearTimeouts, scheduleTimeout])

  return (
    <AnimatePresence>
      {isVisible && !isDismissing && (
        <m.div
          className='sn-upsell'
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        >
          <button
            data-testid='post-purchase-upsell-dismiss'
            className='sn-upsell__dismiss'
            onClick={handleDismiss}
            aria-label='Dismiss upsell'
          >
            <X aria-hidden='true' size={14} strokeWidth={3} />
          </button>
          <span className='sn-upsell__text'>
            Optional top-up: <strong>{formattedGcAmount} Gold Coins</strong> for longer sessions.
          </span>
          <m.button
            data-testid='post-purchase-upsell-accept'
            className='sn-upsell__cta'
            whileTap={{ scale: 0.95 }}
            onClick={onAccept}
            aria-label={`Buy ${formattedGcAmount} Gold Coins for ${formattedBonusPrice}`}
          >
            Buy GC {formattedBonusPrice}
          </m.button>
        </m.div>
      )}
    </AnimatePresence>
  )
}
