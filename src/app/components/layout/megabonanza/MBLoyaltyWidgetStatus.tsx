/**
 * MBLoyaltyWidgetStatus — Loyalty sidebar alternative A: "Status Card".
 *
 * Identity-first lens. Answers the three questions the original widget hides:
 *  - Where am I?  → hero tier badge + dominant tier name.
 *  - What's the clock?  → "Resets in Xd Xh" (MB loyalty is timeboxed).
 *  - What next / what's at stake?  → an original-style pill bar carrying the
 *    current-level knob, a "keep" marker at the retain threshold, and the
 *    next-level knob, plus a tasteful retain-status row (secured vs. how much
 *    is missing to hold the tier this period).
 *
 * Self-contained comparison widget — reads shared mock state, leaves the live
 * loyalty store/dialog untouched. See [[mbLoyaltyTiers]].
 */

import '@/app/styles/mb-loyalty-status-widget.css'
import { useMemo, type CSSProperties } from 'react'
import { m as MotionEl } from 'motion/react'
import { cn } from '@/app/utils/cn'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { formatMegaBonanzaLoyaltyTimeRemaining } from '@/app/brands/megabonanza/slots/loyaltyCountdown'
import {
  getMockMBLoyaltyState,
  mbAdvanceProgressPercentage,
  mbRetainMarkerPercentage,
  mbHasRetained,
  mbPointsToAdvance,
  mbPointsToRetain,
  MB_LOYALTY_POINTS_ABBR,
} from '@/app/data/mbLoyaltyTiers'

interface MBLoyaltyWidgetStatusProps {
  onClick?: () => void
  className?: string
  'data-testid'?: string
}

/**
 * Renders loyalty sidebar alternative A (Status Card).
 * @param props - Component props
 * @returns Identity-first loyalty status card
 */
export function MBLoyaltyWidgetStatus({
  onClick,
  className,
  'data-testid': dataTestId = 'mb-loyalty-widget-status',
}: MBLoyaltyWidgetStatusProps) {
  const openDialog = useUIStore((state) => state.openDialog)
  const state = useMemo(() => getMockMBLoyaltyState(), [])
  const expiresAt = useMemo(() => Date.now() + state.remainingMs, [state.remainingMs])
  const { nowMs } = useCurrentTime({ intervalMs: 60_000 })
  const timeLeft = formatMegaBonanzaLoyaltyTimeRemaining(expiresAt, nowMs)

  const progress = mbAdvanceProgressPercentage(state)
  const retainPct = mbRetainMarkerPercentage(state)
  const retained = mbHasRetained(state)
  const toAdvance = mbPointsToAdvance(state)
  const pts = MB_LOYALTY_POINTS_ABBR

  const handleClick = () => {
    openDialog('loyalty')
    onClick?.()
  }

  const barStyle = {
    '--mb-loyalty-fill': `${String(progress)}%`,
    '--mb-loyalty-keep': `${String(retainPct)}%`,
  } as CSSProperties

  const retainMsg = retained
    ? `${state.current.name} secured this period`
    : `${mbPointsToRetain(state).toLocaleString()} ${pts} to keep ${state.current.name}`

  return (
    <MotionEl.button
      data-testid={dataTestId}
      type='button'
      className={cn('mbl-card mbl-status', className)}
      onClick={handleClick}
      aria-label={`Loyalty: ${state.current.name} tier, ${String(state.pointsEarned)} of ${String(state.advanceThreshold)} ${pts} toward ${state.next?.name ?? 'max tier'}. ${retainMsg}. Resets in ${timeLeft}`}
    >
      <img src={state.current.image} alt='' aria-hidden='true' className='mbl-status__badge' />

      <div className='mbl-status__body'>
        <div className='mbl-status__top'>
          <span className='mbl-status__name'>{state.current.name}</span>
          <span className='mbl-card__clock'>
            <span className='mbl-card__clock-label'>Resets in</span> {timeLeft}
          </span>
        </div>

        {/* Original-style pill: current-level knob, "keep" marker, next-level knob */}
        <div className='mbl-status__progress' style={barStyle}>
          <span className='mbl-status__knob mbl-status__knob--current' aria-hidden='true' />
          <div className='mbl-status__track'>
            <span className='mbl-status__fill' />
            <span className='mbl-status__keep' aria-hidden='true' />
          </div>
          <span className='mbl-status__knob mbl-status__knob--next' aria-hidden='true' />
        </div>

        <div className='mbl-status__foot'>
          <span className='mbl-status__count'>
            {state.pointsEarned.toLocaleString()} / {state.advanceThreshold.toLocaleString()} {pts}
          </span>
          {state.next && (
            <span className='mbl-status__goal'>
              {toAdvance.toLocaleString()} {pts} to {state.next.name}
            </span>
          )}
        </div>

        <span className={cn('mbl-status__retain', retained ? 'is-safe' : 'is-risk')}>
          {retained && (
            <span className='mbl-status__retain-check' aria-hidden='true'>
              ✓
            </span>
          )}
          {retainMsg}
        </span>
      </div>
    </MotionEl.button>
  )
}

MBLoyaltyWidgetStatus.displayName = 'MBLoyaltyWidgetStatus'
