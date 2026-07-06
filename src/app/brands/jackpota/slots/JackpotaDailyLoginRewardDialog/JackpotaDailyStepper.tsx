/**
 * JackpotaDailyStepper — prize-panel streak rail for Jackpota daily login.
 *
 * Uses compact prize tokens instead of the MegaBonanza connected node style:
 * claimed days become checks, today uses a gold-lit ring, locked days carry a
 * small lock, and the final chest day uses a gift marker.
 */

import { Fragment } from 'react'
import { Check, Gift, Lock, Star } from 'lucide-react'
import { m, useReducedMotion } from 'motion/react'

import type { JackpotaDailyView } from '@/app/data/daily-login/jackpotaDailyLogin'

interface JackpotaDailyStepperProps {
  /** Resolved ladder days for the current streak. */
  days: JackpotaDailyView[]
}

/** A day node is reached once the streak is on or past it. */
function isReached(status: JackpotaDailyView['status']): boolean {
  return status !== 'locked'
}

/**
 * Renders the Jackpota connected daily-login streak rail.
 *
 * @param props - Resolved ladder days for the current streak.
 * @returns The Jackpota streak rail.
 */
export function JackpotaDailyStepper({ days }: JackpotaDailyStepperProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className='jpdl-stepper' role='list' aria-label='Prize streak progress'>
      {days.map((day, index) => {
        const isCurrent = day.status === 'today'
        const connectorFilled = index > 0 && isReached(days[index - 1]?.status ?? 'locked')
        const nodeClass = [
          'jpdl-stepper__node',
          `is-${day.status}`,
          isCurrent && 'is-current',
          day.isMystery && 'is-mystery',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <Fragment key={day.day}>
            {index > 0 && (
              <span className={`jpdl-stepper__connector${connectorFilled ? ' is-filled' : ''}`} aria-hidden='true' />
            )}

            <div
              className={nodeClass}
              role='listitem'
              data-testid={`jpdl-step-${String(day.day)}`}
              data-status={isCurrent ? 'current' : day.status}
            >
              {isCurrent && !prefersReducedMotion && (
                <m.span
                  className='jpdl-stepper__ring'
                  aria-hidden='true'
                  initial={{ scale: 0.9, opacity: 0 }}
                  animate={{ scale: [0.9, 1.45, 1.9], opacity: [0, 0.68, 0] }}
                  transition={{ duration: 1.7, repeat: Infinity, ease: 'easeOut' }}
                />
              )}

              <span className='jpdl-stepper__face'>
                {day.status === 'claimed' ? (
                  <Check size={15} strokeWidth={3} aria-hidden='true' />
                ) : day.isMystery ? (
                  <Gift size={14} strokeWidth={2.5} aria-hidden='true' />
                ) : (
                  <span className='jpdl-stepper__num'>{day.day}</span>
                )}
              </span>

              {day.status === 'locked' && !day.isMystery && (
                <span className='jpdl-stepper__lock' aria-hidden='true'>
                  <Lock size={9} strokeWidth={2.5} />
                </span>
              )}

              {isCurrent && day.isBonus && (
                <span className='jpdl-stepper__star' aria-hidden='true'>
                  <Star size={11} strokeWidth={1} fill='currentColor' />
                </span>
              )}

              <span className='jpdl-stepper__label'>{day.panelLabel ?? (day.isMystery ? 'CHEST' : '')}</span>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
