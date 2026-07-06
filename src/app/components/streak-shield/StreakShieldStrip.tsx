/**
 * StreakShieldStrip — compact protection band inside DailyBonusDialog.
 *
 * One ≤56px row under the host progress bar. State precedence (design
 * rev 2): save > post-claim confirm (4s status swap, no height change) >
 * armed > forging (with optional one-time "Streak reset." prefix).
 * Behavior comes from the shared useStreakShieldStripState machine;
 * fails closed (renders null) on unsupported brands.
 */

import { m } from 'motion/react'
import { FORGE_TARGET, useStreakShieldStripState } from './useStreakShieldStripState'

const SHIELD_MEDALLION_IMAGE = '/assets/images/prototypes/streak-shield/shield-medallion.png'

/**
 * Renders the streak-shield status band for supported brands.
 *
 * @returns The shield strip, or null on unsupported brands.
 */
export function StreakShieldStrip() {
  const shield = useStreakShieldStripState()

  if (!shield.supported) return null

  const saving = shield.state === 'save'
  const armed = shield.state === 'armed'

  return (
    <section
      className={`streak-shield${saving ? ' streak-shield--save' : ''}${armed ? ' streak-shield--armed' : ''}`}
      aria-label='Streak shield'
      data-testid='streak-shield-strip'
    >
      <m.img
        key={armed || saving ? 'filled' : 'outline'}
        className='streak-shield__icon'
        src={SHIELD_MEDALLION_IMAGE}
        alt=''
        draggable={false}
        initial={{ scale: 0.6 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 420, damping: 18 }}
        aria-hidden
      />

      <span className='streak-shield__text'>
        <span
          className='streak-shield__status'
          role={shield.state === 'confirm' ? 'status' : undefined}
          data-testid='streak-shield-status'
          data-state={shield.state}
        >
          {shield.statusText}
        </span>
        <span className='streak-shield__subtitle' data-testid='streak-shield-subtitle'>
          {shield.resetPrefix && (
            <span className='streak-shield__reset' data-testid='streak-shield-reset-prefix'>
              Streak reset.{' '}
            </span>
          )}
          {shield.dailyFsPending ? (
            <button
              type='button'
              className='streak-shield__fs-cta'
              data-testid='streak-shield-fs-cta'
              onClick={shield.openFreeSpins}
            >
              Choose a game for your Free Spins
            </button>
          ) : (
            shield.subtitleText
          )}
        </span>
      </span>

      {shield.pipsVisible && (
        <span
          className='streak-shield__pips'
          data-testid='streak-shield-pips'
          aria-label={`Shield forging: ${String(shield.forgeProgress)} of ${String(FORGE_TARGET)} days`}
        >
          {Array.from({ length: FORGE_TARGET }, (_, i) => (
            <span
              key={i}
              className={`streak-shield__pip${i < shield.forgeProgress ? ' streak-shield__pip--filled' : ''}`}
              aria-hidden
            />
          ))}
        </span>
      )}
    </section>
  )
}
