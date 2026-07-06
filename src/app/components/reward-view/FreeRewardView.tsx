/**
 * FreeRewardView — baseline (original) result view for free prizes.
 *
 * Calm / minimal layout: headline + stacked prize rows + collect button.
 * Brand-neutral: all colors and radii come from CSS tokens so PlayFame and
 * MegaBonanza tokens paint it correctly without code changes.
 */

import React from 'react'
import { m, useReducedMotion } from 'motion/react'
import type { FreeRewardViewProps } from './types'
import { toPresentations } from './rewardViewShared'

/**
 * Renders the Free Reward View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const FreeRewardView: React.FC<FreeRewardViewProps> = ({
  prizes,
  title = 'You Won!',
  buttonText = 'COLLECT',
  onCollect,
}) => {
  const rows = toPresentations(prizes)
  const reduceMotion = useReducedMotion()

  return (
    <div
      data-testid='free-reward-view'
      className='w-full max-w-[360px] mx-auto px-5 py-6 rounded-[var(--radius-2xl)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)] flex flex-col items-stretch gap-4'
    >
      <h2
        className='text-center text-xl font-bold tracking-wide uppercase text-[var(--color-text-primary)]'
        style={{ textShadow: 'var(--shadow-text)' }}
      >
        {title}
      </h2>

      <ul className='flex flex-col gap-2 list-none m-0 p-0'>
        {rows.map((row, idx) => (
          <m.li
            key={`${row.key}-${String(idx)}`}
            initial={reduceMotion ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25, delay: idx * 0.05 }}
            className='flex items-center gap-3 px-4 py-3 rounded-[var(--radius-lg)] bg-[var(--color-accent-primary-50)] border border-[var(--border-subtle,transparent)]'
          >
            {row.iconUrl != null && row.iconUrl !== '' ? (
              <img src={row.iconUrl} alt='' aria-hidden='true' className='w-8 h-8 object-contain flex-shrink-0' />
            ) : (
              <div
                className='w-8 h-8 rounded-full bg-[var(--color-surface-elevated)] flex-shrink-0'
                aria-hidden='true'
              />
            )}

            <span className='flex-1 text-sm font-medium text-[var(--color-text-secondary)] uppercase tracking-wider'>
              {row.label}
            </span>

            {row.value !== '' && (
              <span className='text-base font-bold text-[var(--color-text-primary)] tabular-nums'>{row.value}</span>
            )}
          </m.li>
        ))}
      </ul>

      <button
        type='button'
        onClick={onCollect}
        data-testid='free-reward-view-collect'
        className='mt-2 w-full py-3 rounded-[var(--radius-button)] bg-[var(--color-accent-secondary)] text-[var(--color-accent-primary-50)] text-sm font-bold uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition cursor-pointer'
      >
        {buttonText}
      </button>
    </div>
  )
}

export default FreeRewardView
