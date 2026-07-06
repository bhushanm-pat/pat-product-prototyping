/**
 * ShineSweepButton — primary CTA with breathing scale and periodic shine sweep.
 *
 * Replaces the flat button used in baseline reward views with a "premium" feel:
 * a slow breath scale loop and a diagonal light sweep that passes every few
 * seconds, the combination that Monopoly-Go / CoinMaster CTAs use to pull the
 * eye. Colors, radius, and shadows all derive from brand tokens.
 */

import React from 'react'
import { m, useReducedMotion } from 'motion/react'

export interface ShineSweepButtonProps {
  onClick?: () => void
  children: React.ReactNode
  /** Entrance delay in seconds. Defaults to 0. */
  delaySec?: number
  /** Base className merged with token-driven defaults. */
  className?: string
  /** Forwarded test id. */
  'data-testid'?: string
}

/**
 * Renders the Shine Sweep Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ShineSweepButton: React.FC<ShineSweepButtonProps> = ({
  onClick,
  children,
  delaySec = 0,
  className,
  'data-testid': testId,
}) => {
  const reduce = useReducedMotion()
  return (
    <m.button
      type='button'
      onClick={onClick}
      data-testid={testId}
      initial={reduce === true ? { opacity: 0 } : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce === true ? 0.2 : 0.35,
        delay: delaySec,
        ease: [0.22, 1, 0.36, 1],
      }}
      whileHover={reduce === true ? undefined : { scale: 1.03 }}
      whileTap={{ scale: 0.96 }}
      className={`relative w-full py-3 rounded-[var(--radius-button)] overflow-hidden cursor-pointer ${className ?? ''}`}
      style={{
        background:
          'linear-gradient(180deg, color-mix(in oklch, var(--color-accent-secondary) 90%, var(--color-base-100) 10%) 0%, var(--color-accent-secondary) 60%, color-mix(in oklch, var(--color-accent-secondary) 80%, var(--color-base-0) 20%) 100%)',
        border: '1px solid color-mix(in oklch, var(--color-accent-secondary) 65%, var(--color-base-0) 35%)',
        boxShadow:
          '0 1px 0 color-mix(in oklch, var(--color-base-100) 35%, transparent) inset, 0 -2px 0 color-mix(in oklch, var(--color-accent-secondary) 70%, var(--color-base-0)) inset, 0 10px 20px color-mix(in oklch, var(--color-base-0) 40%, transparent)',
      }}
    >
      <m.span
        className='relative block text-sm font-black uppercase tracking-[0.25em]'
        style={{
          color: 'var(--color-accent-primary-50)',
          textShadow: '0 1px 0 color-mix(in oklch, var(--color-base-100) 35%, transparent)',
        }}
        animate={reduce === true ? undefined : { scale: [1, 1.03, 1] }}
        transition={
          reduce === true
            ? undefined
            : {
                duration: 1.8,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: delaySec + 0.8,
              }
        }
      >
        {children}
      </m.span>

      {reduce !== true && (
        <m.span
          aria-hidden='true'
          className='pointer-events-none absolute inset-0'
          style={{
            background:
              'linear-gradient(115deg, transparent 40%, color-mix(in oklch, var(--color-base-100) 55%, transparent) 50%, transparent 60%)',
            mixBlendMode: 'overlay',
          }}
          initial={{ x: '-140%' }}
          animate={{ x: ['-140%', '140%', '140%'] }}
          transition={{
            duration: 1.2,
            delay: delaySec + 0.9,
            ease: [0.22, 1, 0.36, 1],
            times: [0, 0.55, 1],
            repeat: Infinity,
            repeatDelay: 2.4,
          }}
        />
      )}
    </m.button>
  )
}
