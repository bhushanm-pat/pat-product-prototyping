/**
 * SecondaryChip — compact prize chip for non-primary free-reward rows.
 *
 * Renders a rim-lit chip with an icon, a bold value, and a small uppercase
 * label. Used below the hero prize in gamified reward-view variants. Supports
 * an entrance stagger and an optional one-shot shine sweep across the chip.
 */

import React from 'react'
import { m, useReducedMotion } from 'motion/react'
import type { PrizePresentation } from '../rewardViewShared'

export interface SecondaryChipProps {
  row: PrizePresentation
  /** Absolute delay before this chip animates in (seconds). */
  delaySec?: number
  /** Run a single shine sweep after entrance. Defaults to true. */
  shine?: boolean
  /** Optional className override. */
  className?: string
}

/**
 * Renders the Secondary Chip mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SecondaryChip: React.FC<SecondaryChipProps> = ({ row, delaySec = 0, shine = true, className }) => {
  const reduce = useReducedMotion()
  return (
    <m.li
      className={`relative inline-flex items-center gap-2 px-3 py-2 rounded-[var(--radius-pill)] overflow-hidden ${className ?? ''}`}
      style={{
        background:
          'linear-gradient(180deg, color-mix(in oklch, var(--color-accent-primary-40) 92%, transparent) 0%, color-mix(in oklch, var(--color-accent-primary-50) 92%, transparent) 100%)',
        border: '1px solid color-mix(in oklch, var(--color-accent-secondary) 45%, transparent)',
        boxShadow:
          '0 1px 0 color-mix(in oklch, var(--color-accent-secondary) 30%, transparent) inset, 0 4px 10px color-mix(in oklch, var(--color-base-0) 35%, transparent)',
      }}
      initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 14, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        duration: reduce === true ? 0.2 : 0.45,
        delay: delaySec,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      {row.iconUrl != null && row.iconUrl !== '' && (
        <img
          src={row.iconUrl}
          alt=''
          aria-hidden='true'
          className='relative w-5 h-5 object-contain flex-shrink-0'
          style={{ filter: 'drop-shadow(0 1px 1px color-mix(in oklch, var(--color-base-0) 50%, transparent))' }}
        />
      )}
      <span
        className='relative text-sm font-black tabular-nums text-[var(--color-text-primary)]'
        style={{ textShadow: 'var(--shadow-text)' }}
      >
        {row.value === '' ? '—' : row.value}
      </span>
      <span className='relative text-[10px] font-bold uppercase tracking-[0.15em] text-[var(--color-text-muted)]'>
        {row.label}
      </span>

      {shine && reduce !== true && (
        <m.span
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            background:
              'linear-gradient(115deg, transparent 40%, color-mix(in oklch, var(--color-base-100) 45%, transparent) 50%, transparent 60%)',
            mixBlendMode: 'overlay',
          }}
          initial={{ x: '-140%' }}
          animate={{ x: '140%' }}
          transition={{
            duration: 0.85,
            delay: delaySec + 0.4,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      )}
    </m.li>
  )
}
