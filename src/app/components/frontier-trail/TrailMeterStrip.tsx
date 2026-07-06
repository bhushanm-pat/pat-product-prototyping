/**
 * TrailMeterStrip
 *
 * Slim (≤32px) persistent strip above the game page's jackpot bar that turns
 * settled spins into visible collection progress: 12 trail ticks fill toward
 * one earned Trail Pack, hard-capped per day with the cap honestly displayed.
 * Hidden entirely off-brand or without a brand-active album.
 */

import { AnimatePresence, m } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { playAppSound } from '@/app/audio/appAudioManager'
import { useBrandId } from '@/app/brands'
import { TRAIL_METER_NEAR_FULL_REMAINING, isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import { useTrailMeterData } from '@/app/stores/features/prototypes/useTrailMeterStore'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

/** Renders the play-linked Trail Meter strip for the MegaBonanza game page. */
export function TrailMeterStrip() {
  const brandId = useBrandId()
  const album = useActiveAlbum()
  const { ticks, target, dailyGrants, dailyCap, isCapped, isMeterEvent } = useTrailMeterData()

  const [showGrantFlash, setShowGrantFlash] = useState(false)
  const previousGrantsRef = useRef(dailyGrants)
  const { clearTimeouts: clearGrantFlashTimer, scheduleTimeout: scheduleGrantFlashTimer } = useTimeoutRegistry()

  useEffect(() => {
    if (dailyGrants > previousGrantsRef.current) {
      setShowGrantFlash(true)
      playAppSound('trail.meter.grant')
      clearGrantFlashTimer()
      scheduleGrantFlashTimer(() => {
        setShowGrantFlash(false)
      }, 1800)
      previousGrantsRef.current = dailyGrants
      return () => {
        clearGrantFlashTimer()
      }
    }
    previousGrantsRef.current = dailyGrants
  }, [dailyGrants, clearGrantFlashTimer, scheduleGrantFlashTimer])

  if (!isFrontierTrailSupported(brandId) || !album) return null

  const remaining = target - ticks
  const nearFull = !isCapped && remaining <= TRAIL_METER_NEAR_FULL_REMAINING

  return (
    <div className='trail-meter-layer'>
      <div
        data-testid='trail-meter-strip'
        className={`trail-meter${isCapped ? ' trail-meter--capped' : ''}${nearFull ? ' trail-meter--near-full' : ''}`}
      >
        <span className='trail-meter__lead' aria-hidden='true'>
          <WagonGlyph />
        </span>

        <span className='trail-meter__label'>
          <span className='trail-meter__title'>Trail Packs</span>
          {/* Caption precedence: capped (the harder truth) > live meter event > default */}
          <span className={`trail-meter__caption${!isCapped && isMeterEvent ? ' trail-meter__caption--event' : ''}`}>
            {isCapped ? 'Back tomorrow' : isMeterEvent ? `Event: ${String(target)} spins` : 'Spin to earn'}
          </span>
        </span>

        <span
          className='trail-meter__track'
          role='progressbar'
          aria-valuemin={0}
          aria-valuemax={target}
          aria-valuenow={isCapped ? target : ticks}
          aria-label={
            isCapped
              ? `Trail Meter capped: ${String(dailyCap)} of ${String(dailyCap)} trail packs earned today`
              : `Trail Meter: ${String(ticks)} of ${String(target)} spins toward a Trail Pack`
          }
        >
          {Array.from({ length: target }, (_, i) => (
            <span
              key={i}
              aria-hidden='true'
              className={`trail-meter__tick${(isCapped ? true : i < ticks) ? ' trail-meter__tick--filled' : ''}`}
            />
          ))}
        </span>

        <span data-testid='trail-meter-count' className='trail-meter__count'>
          {isCapped ? `${String(dailyCap)}/${String(dailyCap)}` : `${String(ticks)}/${String(target)}`}
        </span>

        {isCapped ? (
          <span data-testid='trail-meter-capped' className='trail-meter__cap trail-meter__cap--locked'>
            {String(dailyGrants)}/{String(dailyCap)} today
          </span>
        ) : (
          <span className='trail-meter__cap'>
            {String(dailyGrants)}/{String(dailyCap)} today
          </span>
        )}

        <AnimatePresence>
          {showGrantFlash && (
            <m.span
              className='trail-meter__grant'
              data-testid='trail-meter-grant'
              initial={{ opacity: 0, y: 6, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            >
              +1 Trail Pack
            </m.span>
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}

/** Tiny covered-wagon glyph for the strip lead (inline SVG, token-colored). */
function WagonGlyph() {
  return (
    <svg viewBox='0 0 24 18' width='18' height='14' fill='none' aria-hidden='true' focusable='false'>
      <path d='M2 9h20l-1.5-6.5A2 2 0 0 0 18.6 1H5.4a2 2 0 0 0-1.9 1.5L2 9Z' fill='currentColor' opacity='0.55' />
      <path d='M1 9h22v2.5H1z' fill='currentColor' />
      <circle cx='7' cy='14.5' r='2.6' stroke='currentColor' strokeWidth='1.6' />
      <circle cx='17' cy='14.5' r='2.6' stroke='currentColor' strokeWidth='1.6' />
    </svg>
  )
}
