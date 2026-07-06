/**
 * MegaBonanza Loyalty Dialog — timeboxed loyalty baseline.
 *
 * MB uses TIME_BOXED loyalty: time-limited tiers that reset at period end.
 * This brand-owned baseline is not an experiment variant.
 *
 * @param props - Loyalty dialog props derived from the loyalty store
 * @returns MegaBonanza loyalty dialog
 *
 * @example
 * ```tsx
 * <MegaBonanzaLoyalty {...loyaltyProps} isOpen onClose={() => {}} />
 * ```
 */

import { useMemo } from 'react'

import { Button, Modal } from '@/app/components/ui'
import { LOYALTY_LEVELS } from '@/app/data/loyaltyLevels'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import type { LoyaltyDialogProps } from '@/app/types/loyalty.d'
import { sx } from '@/shared/utils/sx'
import { formatMegaBonanzaLoyaltyTimeRemaining } from './loyaltyCountdown'

/** Countdown hook for timeboxed loyalty periods. */
function useMegaBonanzaLoyaltyCountdown(expiresAt: number | undefined): string {
  const { nowMs } = useCurrentTime({ enabled: expiresAt != null, intervalMs: 60_000 })
  return useMemo(
    () => (expiresAt != null ? formatMegaBonanzaLoyaltyTimeRemaining(expiresAt, nowMs) : ''),
    [expiresAt, nowMs],
  )
}

/** Golden progress bar matching MB loyalty theme. */
function GoldenProgressBar({ percentage }: { percentage: number }) {
  const clampedWidth = `${String(Math.min(100, Math.max(0, percentage)))}%`
  return (
    <div className='w-full h-3 rounded-full overflow-hidden' style={sx({ background: 'var(--color-base-10)' })}>
      <div
        className='h-full rounded-full transition-all duration-500'
        style={sx({ width: clampedWidth, background: 'var(--gradient-loyalty-progress)' })}
      />
    </div>
  )
}

function formatLadderThreshold(xpRequired: number | undefined, variantAbbreviation: string): string {
  return xpRequired === undefined || xpRequired === 0
    ? 'Start'
    : `${xpRequired.toLocaleString()} ${variantAbbreviation}`
}

/** One golden-path ladder row: rank disc, level name, threshold or state. */
function LevelLadderRow({
  rank,
  name,
  threshold,
  state,
  progressPercentage,
  formattedPct,
}: {
  rank: number
  name: string
  threshold: string
  state: 'done' | 'current' | 'next'
  progressPercentage: number
  formattedPct: string | number
}) {
  const isCurrent = state === 'current'
  const isDone = state === 'done'
  return (
    <li
      className='w-full rounded-xl px-3 py-2'
      data-testid={`loyalty-ladder-level-${String(rank)}`}
      data-state={state}
      style={sx({
        background: isCurrent
          ? 'color-mix(in oklch, var(--color-accent-primary) 14%, var(--color-surface-elevated))'
          : 'var(--color-surface-elevated)',
        border: isCurrent
          ? '1px solid var(--color-accent-primary)'
          : '1px solid color-mix(in oklch, var(--color-border-default) 60%, transparent)',
        opacity: isDone ? 0.62 : 1,
      })}
    >
      <div className='flex items-center gap-3'>
        <div
          className='w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-extrabold'
          style={sx({
            background: isCurrent ? 'var(--gradient-cta)' : 'var(--color-base-10)',
            color: isCurrent ? 'var(--color-base-0)' : 'var(--color-base-50)',
            border: `2px solid ${isCurrent ? 'var(--color-accent-primary)' : 'var(--color-border-default)'}`,
          })}
        >
          {isDone ? '✓' : rank}
        </div>
        <span
          className='flex-1 min-w-0 truncate text-sm font-bold'
          style={sx({ color: isCurrent ? 'var(--color-text-primary)' : 'var(--color-text-secondary)' })}
        >
          {name}
        </span>
        {isCurrent ? (
          <span
            className='shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase'
            style={sx({ background: 'var(--gradient-cta)', color: 'var(--color-base-0)' })}
          >
            You
          </span>
        ) : (
          <span
            className='shrink-0 text-xs font-semibold tabular-nums'
            style={sx({ color: 'var(--color-text-muted)' })}
          >
            {threshold}
          </span>
        )}
      </div>
      {isCurrent && (
        <div className='mt-2 flex items-center gap-2'>
          <div className='flex-1'>
            <GoldenProgressBar percentage={progressPercentage} />
          </div>
          <span className='text-[10px] font-bold tabular-nums' style={sx({ color: 'var(--color-text-accent)' })}>
            {formattedPct}%
          </span>
        </div>
      )}
    </li>
  )
}

/**
 * Renders the Mega Bonanza Loyalty mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function MegaBonanzaLoyalty({
  isOpen,
  onClose,
  levelCurrent,
  levelNext,
  progressPercentage,
  percentageDecimals = 0,
  xpCurrent,
  xpVariant,
  levelExpiresAt,
  detailsUrl,
  termsUrl,
}: LoyaltyDialogProps) {
  const timeLeft = useMegaBonanzaLoyaltyCountdown(levelExpiresAt)
  const formattedXP = xpCurrent.toLocaleString()
  const formattedPct =
    percentageDecimals > 0 ? progressPercentage.toFixed(percentageDecimals) : Math.round(progressPercentage)

  return (
    <Modal isOpen={isOpen} onClose={onClose} size='full' showCloseButton closeOnBackdropClick closeOnEscape>
      <Modal.Content className='p-0 rounded-2xl overflow-hidden bg-[var(--color-surface-card)] border border-[var(--color-border-subtle)]'>
        <div className='flex flex-col items-center gap-3 py-5 px-4'>
          <div className='text-center'>
            <h2
              className='text-xl font-extrabold uppercase tracking-wider'
              style={sx({ color: 'var(--color-accent-primary)' })}
            >
              Loyalty Lounge
            </h2>
            <p className='text-xs mt-0.5' style={sx({ color: 'var(--color-text-muted)' })}>
              Your golden path to bigger rewards
            </p>
          </div>

          {timeLeft && (
            <div
              className='w-full rounded-lg px-3 py-2 flex items-center justify-between'
              style={sx({ background: 'var(--color-base-5)', border: '1px solid var(--color-border-default)' })}
            >
              <span className='text-xs font-medium' style={sx({ color: 'var(--color-text-muted)' })}>
                Current period ends in
              </span>
              <span
                className='text-sm font-bold tabular-nums'
                style={sx({ color: 'var(--color-accent-secondary-75)' })}
              >
                {timeLeft}
              </span>
            </div>
          )}

          {/* The golden path itself: every period level, with the player's
              position and live progress on the current rung */}
          <ol className='w-full flex flex-col gap-1.5 list-none m-0 p-0' aria-label='Loyalty levels this period'>
            {LOYALTY_LEVELS.map((level) => (
              <LevelLadderRow
                key={level.rank}
                rank={level.rank}
                name={level.name}
                threshold={formatLadderThreshold(level.xpRequired, xpVariant.variantAbbreviation)}
                state={level.rank < levelCurrent.rank ? 'done' : level.rank === levelCurrent.rank ? 'current' : 'next'}
                progressPercentage={progressPercentage}
                formattedPct={formattedPct}
              />
            ))}
          </ol>

          <div
            className='w-full rounded-xl p-3 flex items-center justify-between'
            style={sx({ background: 'var(--color-surface-elevated)' })}
          >
            <div>
              <span className='text-[10px] font-medium' style={sx({ color: 'var(--color-text-muted)' })}>
                Total {xpVariant.variantAbbreviation}
              </span>
              <div className='text-lg font-extrabold' style={sx({ color: 'var(--color-text-accent)' })}>
                {formattedXP}
              </div>
            </div>
            {xpVariant.iconUrlLg && (
              <img src={xpVariant.iconUrlLg} alt={xpVariant.variantName} className='w-8 h-8 object-contain' />
            )}
          </div>

          <div
            className='w-full rounded-lg p-2.5 text-center'
            style={sx({ background: 'var(--color-base-5)', border: '1px solid var(--color-border-default)' })}
          >
            <p className='text-xs' style={sx({ color: 'var(--color-text-secondary)' })}>
              Earn {xpVariant.variantName} to reach Level {levelNext.rank} before the period ends!
            </p>
          </div>

          {(detailsUrl || termsUrl) && (
            <div className='flex justify-center items-center gap-2'>
              {detailsUrl && (
                <Button
                  data-testid='mega-bonanza-loyalty-open'
                  variant='outline'
                  size='sm'
                  onClick={() => window.open(detailsUrl, '_blank', 'noopener,noreferrer')}
                  className='py-0.5 px-2.5'
                >
                  Learn More
                </Button>
              )}
              {termsUrl && (
                <Button
                  data-testid='mega-bonanza-loyalty-open-2'
                  variant='link'
                  size='sm'
                  onClick={() => window.open(termsUrl, '_blank', 'noopener,noreferrer')}
                  className='py-0.5 px-2.5'
                >
                  Terms
                </Button>
              )}
            </div>
          )}
        </div>
      </Modal.Content>
    </Modal>
  )
}
