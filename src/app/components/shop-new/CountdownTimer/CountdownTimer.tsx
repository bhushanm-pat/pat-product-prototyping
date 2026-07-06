/**
 * CountdownTimer Component
 *
 * Live countdown display with color transitions.
 * White (normal) → yellow (<1hr) → red (<5min) with pulse animation when urgent.
 * Uses aria-live for screen reader accessibility.
 */

import { useCountdown } from '@/app/hooks/countdown/useCountdown'
import { m } from 'motion/react'
import './CountdownTimer.css'

export interface CountdownTimerProps {
  expiresAt: number | null | undefined
  onExpire?: () => void
  /** Optional prefix text (e.g., "Ends in") */
  prefix?: string
}

/**
 * Renders the Countdown Timer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CountdownTimer({ expiresAt, onExpire, prefix }: CountdownTimerProps) {
  const { formatted, isExpired, isUrgent, isWarning } = useCountdown(expiresAt, onExpire)

  if (isExpired) return null

  const timerClass = ['sn-timer', isUrgent && 'sn-timer--urgent', isWarning && !isUrgent && 'sn-timer--warning']
    .filter(Boolean)
    .join(' ')

  return (
    <m.span
      className={timerClass}
      animate={isUrgent ? { scale: [1, 1.08, 1] } : { scale: 1 }}
      transition={isUrgent ? { duration: 0.5, repeat: Infinity } : undefined}
      aria-live='polite'
      aria-label={`${prefix ? prefix + ' ' : ''}${formatted} remaining`}
    >
      {prefix && <span className='sn-timer__prefix'>{prefix} </span>}
      <span className='sn-timer__value'>{formatted}</span>
    </m.span>
  )
}
