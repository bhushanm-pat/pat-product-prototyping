import type { CSSProperties } from 'react'
import { m, AnimatePresence } from 'motion/react'

import { scaleIn } from './flashOfferUtils'

interface CountdownTimerProps {
  remainingSeconds: number
  ttlSeconds: number
}

/** Animated countdown ring with urgency styling. */
export function CountdownTimer({ remainingSeconds, ttlSeconds }: CountdownTimerProps) {
  const progress = Math.max(0, Math.min(1, remainingSeconds / ttlSeconds))
  const ringStyle = { '--flash-offer-progress': `${String(progress * 360)}deg` } as CSSProperties

  const urgencyClass =
    remainingSeconds <= 5
      ? 'flash-offer__timer-circle-progress--critical'
      : remainingSeconds <= 10
        ? 'flash-offer__timer-circle-progress--urgent'
        : ''

  const textClass =
    remainingSeconds <= 5
      ? 'flash-offer__timer-text--critical'
      : remainingSeconds <= 10
        ? 'flash-offer__timer-text--urgent'
        : ''

  const timerClass =
    remainingSeconds <= 5
      ? 'flash-offer__timer flash-offer__timer--critical'
      : remainingSeconds <= 10
        ? 'flash-offer__timer flash-offer__timer--warning'
        : 'flash-offer__timer'

  return (
    <m.div className={timerClass} data-testid='flash-offer-timer' variants={scaleIn}>
      <div className={`flash-offer__timer-ring ${urgencyClass}`} style={ringStyle} aria-hidden='true' />
      <AnimatePresence mode='popLayout'>
        <m.span
          key={remainingSeconds}
          className={`flash-offer__timer-text ${textClass}`}
          initial={{ scale: 1.06, opacity: 0.7 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.15, ease: 'easeOut' }}
        >
          {remainingSeconds}s
        </m.span>
      </AnimatePresence>
    </m.div>
  )
}
