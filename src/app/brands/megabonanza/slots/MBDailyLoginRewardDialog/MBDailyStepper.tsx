/**
 * MBDailyStepper — the 7-day streak rail for the MegaBonanza daily-login view.
 *
 * Connected nodes: claimed days collapse to a check, the current day glows
 * with a ring pulse (and a star on bonus days), locked days carry a padlock,
 * and day 7 is the gold mystery node. Connectors fill as the streak advances.
 */

import { m, useReducedMotion } from 'motion/react'
import { Check, Lock, Star } from 'lucide-react'
import { Fragment } from 'react'

import type { MegaBonanzaDailyView } from '@/app/data/daily-login/megabonanzaDailyLogin'

interface MBDailyStepperProps {
  /** Resolved ladder days for the current streak. */
  days: MegaBonanzaDailyView[]
}

/** A day node is "reached" once the streak is on or past it. */
function isReached(status: MegaBonanzaDailyView['status']): boolean {
  return status !== 'locked'
}

/**
 * Renders the connected 7-day streak rail.
 *
 * @param props - Resolved ladder days for the current streak.
 * @returns The streak stepper.
 */
export function MBDailyStepper({ days }: MBDailyStepperProps) {
  const prefersReducedMotion = useReducedMotion()

  return (
    <div className='mbdl-stepper' role='list' aria-label='Daily login streak progress'>
      {days.map((day, index) => {
        const isCurrent = day.status === 'today'
        const connectorFilled = index > 0 && isReached(days[index - 1]?.status ?? 'locked')
        const nodeClass = [
          'mbdl-stepper__node',
          `is-${day.status}`,
          isCurrent && 'is-current',
          day.isMystery && 'is-mystery',
        ]
          .filter(Boolean)
          .join(' ')

        return (
          <Fragment key={day.day}>
            {index > 0 && (
              <span className={`mbdl-stepper__connector${connectorFilled ? ' is-filled' : ''}`} aria-hidden='true' />
            )}

            <div
              className={nodeClass}
              role='listitem'
              data-testid={`mbdl-step-${String(day.day)}`}
              data-status={isCurrent ? 'current' : day.status}
            >
              {isCurrent && !prefersReducedMotion && (
                <m.span
                  className='mbdl-stepper__ring'
                  aria-hidden='true'
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: [0.85, 1.5, 2], opacity: [0, 0.7, 0] }}
                  transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
                />
              )}

              <span className='mbdl-stepper__face'>
                {day.status === 'claimed' ? (
                  <Check size={15} strokeWidth={3} aria-hidden='true' />
                ) : day.isMystery ? (
                  <Star size={13} strokeWidth={2.5} aria-hidden='true' />
                ) : (
                  <span className='mbdl-stepper__num'>{day.day}</span>
                )}
              </span>

              {day.status === 'locked' && !day.isMystery && (
                <span className='mbdl-stepper__lock' aria-hidden='true'>
                  <Lock size={9} strokeWidth={2.5} />
                </span>
              )}

              {isCurrent && day.isBonus && (
                <span className='mbdl-stepper__star' aria-hidden='true'>
                  <Star size={11} strokeWidth={1} fill='currentColor' />
                </span>
              )}

              <span className='mbdl-stepper__label'>
                {day.isMystery ? 'MYSTERY' : isCurrent && day.isBonus ? 'BONUS' : ''}
              </span>
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
