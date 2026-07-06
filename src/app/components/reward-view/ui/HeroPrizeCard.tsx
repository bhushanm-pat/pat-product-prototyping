/**
 * HeroPrizeCard — centerpiece display for the primary free reward.
 *
 * Combines a halo glow, a rotating ray disc, an oversized icon, and a count-up
 * numeral with a settle-bounce. Used by the high-quality gamified reward-view
 * variants (Vault Unlock, Starfall Jackpot) to give the primary prize the
 * visual weight it has in Monopoly-Go / CoinMaster style reward modals.
 */

import React from 'react'
import { m, useReducedMotion } from 'motion/react'
import { CountUpValue } from './CountUpValue'
import type { PrizePresentation } from '../rewardViewShared'

export interface HeroPrizeCardProps {
  row: PrizePresentation
  /** Seconds to delay before the card animates in. */
  delaySec?: number
  /** Seconds of count-up animation duration. Defaults to 0.9. */
  countDurationSec?: number
  /** Optional className override. */
  className?: string
}

function parseValueToNumber(value: string): number {
  if (value === '') return 0
  const stripped = value.replace(/,/g, '')
  if (stripped.endsWith('M')) return Number.parseFloat(stripped) * 1_000_000
  if (stripped.endsWith('K')) return Number.parseFloat(stripped) * 1_000
  const parsed = Number.parseFloat(stripped)
  return Number.isFinite(parsed) ? parsed : 0
}

/**
 * Renders the Hero Prize Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const HeroPrizeCard: React.FC<HeroPrizeCardProps> = ({
  row,
  delaySec = 0,
  countDurationSec = 0.9,
  className,
}) => {
  const reduce = useReducedMotion()
  const numeric = parseValueToNumber(row.value)
  const settleDelay = delaySec + (countDurationSec - 0.1)

  return (
    <m.div
      className={`relative flex flex-col items-center gap-1 ${className ?? ''}`}
      initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 18, scale: 0.85 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={
        reduce === true
          ? { duration: 0.2, delay: delaySec }
          : { delay: delaySec, type: 'spring', stiffness: 240, damping: 18 }
      }
    >
      {/* Halo glow disc */}
      <m.span
        aria-hidden='true'
        className='pointer-events-none absolute'
        style={{
          width: 180,
          height: 180,
          top: -20,
          left: '50%',
          marginLeft: -90,
          borderRadius: '50%',
          background:
            'radial-gradient(circle, color-mix(in oklch, var(--color-accent-secondary) 55%, transparent) 0%, transparent 65%)',
          filter: 'blur(4px)',
        }}
        initial={reduce === true ? { opacity: 0.6 } : { opacity: 0, scale: 0.5 }}
        animate={reduce === true ? { opacity: 0.6 } : { opacity: [0, 0.85, 0.65], scale: [0.5, 1.15, 1] }}
        transition={{ duration: 0.7, delay: delaySec, times: [0, 0.45, 1], ease: 'easeOut' }}
      />

      {/* Icon with settle bounce */}
      <m.div
        className='relative'
        style={{ width: 88, height: 88 }}
        initial={reduce === true ? { opacity: 0 } : { opacity: 0, scale: 0.35, rotate: -18 }}
        animate={
          reduce === true ? { opacity: 1 } : { opacity: 1, scale: [0.35, 1.12, 0.96, 1], rotate: [-18, 6, -2, 0] }
        }
        transition={{
          duration: reduce === true ? 0.2 : 0.7,
          delay: delaySec + 0.05,
          times: reduce === true ? undefined : [0, 0.55, 0.8, 1],
          ease: [0.22, 1, 0.36, 1],
        }}
      >
        {row.iconUrl != null && row.iconUrl !== '' ? (
          <img
            src={row.iconUrl}
            alt=''
            aria-hidden='true'
            className='w-full h-full object-contain'
            style={{ filter: 'drop-shadow(0 6px 10px color-mix(in oklch, var(--color-base-0) 50%, transparent))' }}
          />
        ) : (
          <div className='w-full h-full rounded-full bg-[var(--color-surface-elevated)]' />
        )}
      </m.div>

      {/* Numeric value */}
      {numeric > 0 ? (
        <m.div
          className='relative inline-block leading-none'
          initial={{ scale: 1 }}
          animate={reduce === true ? { scale: 1 } : { scale: [1, 1.18, 1] }}
          transition={{
            duration: 0.45,
            delay: settleDelay,
            times: [0, 0.5, 1],
            ease: 'easeOut',
          }}
        >
          <CountUpValue
            target={numeric}
            delaySec={delaySec + 0.1}
            durationSec={countDurationSec}
            className='text-[40px] font-black tabular-nums text-[var(--color-text-primary)]'
            style={{
              textShadow:
                'var(--shadow-text), 0 2px 0 var(--color-accent-primary-50), 0 5px 12px color-mix(in oklch, var(--color-base-0) 55%, transparent)',
              WebkitTextStroke: '0.8px var(--color-accent-primary-75)',
            }}
          />
        </m.div>
      ) : row.value !== '' ? (
        <span
          className='text-[28px] font-black tabular-nums text-[var(--color-text-primary)] leading-none'
          style={{ textShadow: 'var(--shadow-text)' }}
        >
          {row.value}
        </span>
      ) : null}

      {/* Label */}
      <m.span
        className='text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--color-text-muted)]'
        initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: delaySec + 0.3 }}
      >
        {row.label}
      </m.span>
    </m.div>
  )
}
