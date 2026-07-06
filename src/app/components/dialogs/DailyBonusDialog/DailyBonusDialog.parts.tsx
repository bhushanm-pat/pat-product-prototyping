import { m, type Variants } from 'motion/react'

import { fadeInUp, staggeredScale } from '@/app/animations/sharedVariants'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

import {
  getDailyBonusProgressPercent,
  getDailyRewardAmountClass,
  getDailyRewardAmountText,
  getDailyRewardIconSrc,
  getDailyRewardStatus,
  hasDailyRewardSecondarySc,
  type DailyReward,
  type DailyRewardStatus,
} from './DailyBonusDialog.model'

const dailyBonusContentVariants: Variants = fadeInUp({ duration: 0.3 })
const dailyBonusCardVariants = staggeredScale({ staggerDelay: 0.05, duration: 0.2 })

/**
 * Renders the animated daily bonus dialog title.
 *
 * @returns The dialog heading used by the daily bonus modal shell.
 */
export function DailyBonusDialogTitle() {
  return (
    <m.h2
      className='text-xl font-display text-[var(--color-text-primary)]'
      variants={dailyBonusContentVariants}
      initial='hidden'
      animate='visible'
    >
      Daily Rewards
    </m.h2>
  )
}

interface DailyBonusProgressBarProps {
  currentStreak: number
  totalDays?: number
}

const WEEK_MILESTONES = [0, 7, 14, 21, 28]

/**
 * Renders the 28-day daily bonus progress bar with weekly milestone markers.
 *
 * @param props - Current streak and optional total reward count for progress calculation.
 * @param props.currentStreak - Number of consecutive daily rewards collected.
 * @param props.totalDays - Number of days represented by the reward journey.
 * @returns The animated progress region with track and milestone labels.
 */
export function DailyBonusProgressBar({ currentStreak, totalDays = 28 }: DailyBonusProgressBarProps) {
  const progressPercent = getDailyBonusProgressPercent(currentStreak, totalDays)

  return (
    <m.div variants={dailyBonusContentVariants} initial='hidden' animate='visible'>
      <div className='mb-4 px-2'>
        {/* Progress bar background */}
        <div className='relative h-2 bg-[var(--color-base-20)] rounded-full overflow-hidden'>
          {/* Progress fill - green gradient like production */}
          <m.div
            className='absolute inset-y-0 left-0 rounded-full'
            style={sx({ background: 'var(--gradient-loyalty-progress)' })}
            initial={{ width: 0 }}
            animate={{ width: `${String(progressPercent)}%` }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        {/* Week milestone markers (0, 7, 14, 21, 28) */}
        <div className='flex justify-between mt-2'>
          {WEEK_MILESTONES.map((milestone) => {
            const isCompleted = currentStreak >= milestone
            return (
              <div key={milestone} className='flex flex-col items-center'>
                <div
                  className={cn(
                    'w-3 h-3 rounded-full transition-colors flex items-center justify-center',
                    isCompleted ? 'bg-[var(--color-primary-green)]' : 'bg-[var(--color-base-30)]',
                  )}
                />
                <span className='text-[10px] text-[var(--color-text-muted)] mt-1'>{milestone}</span>
              </div>
            )
          })}
        </div>
      </div>
    </m.div>
  )
}
interface DailyRewardCardProps {
  reward: DailyReward
  index: number
  onClaim: () => void
  canClaim: boolean
  isLast?: boolean
}

function DailyRewardCard({ reward, index, onClaim, canClaim, isLast = false }: DailyRewardCardProps) {
  const status: DailyRewardStatus = getDailyRewardStatus(reward, canClaim)
  const isClaimed = status === 'claimed'
  const isActive = status === 'active'
  const hasSecondarySc = hasDailyRewardSecondarySc(reward)
  const rewardIconSrc = getDailyRewardIconSrc(reward.type)
  const rewardAmountText = getDailyRewardAmountText(reward)
  const rewardAmountClass = getDailyRewardAmountClass(reward.type, status)

  return (
    <m.div
      custom={index}
      variants={dailyBonusCardVariants}
      initial='hidden'
      animate='visible'
      className={cn('relative rounded-xl overflow-hidden transition-all duration-200', isLast ? 'col-span-3' : '')}
    >
      {/* Card background - green border/overlay for active (production uses --color-primary-green) */}
      <div
        className={cn(
          'p-3 bg-gradient-to-br border transition-all duration-200',
          isClaimed
            ? 'from-[var(--color-base-10)] to-[var(--color-base-5)] grayscale border-[var(--color-border-subtle)]'
            : isActive
              ? 'from-[var(--color-primary-green)]/15 to-[var(--color-primary-green)]/5 border-[var(--color-primary-green)] ring-1 ring-[var(--color-primary-green)]/50'
              : 'from-[var(--color-base-10)] to-[var(--color-base-5)] border-[var(--color-border-subtle)]',
          isLast ? 'rounded-2xl' : 'rounded-xl',
        )}
      >
        {/* Day label - green for active */}
        <div className='text-center mb-2'>
          <span
            className={cn(
              'text-xs font-medium',
              isActive ? 'text-[var(--color-primary-green)]' : 'text-[var(--color-text-muted)]',
            )}
          >
            Day {reward.day}
          </span>
        </div>

        {/* Coin icon */}
        <div className={cn('flex justify-center mb-2', isLast ? 'gap-4' : '')}>
          <div
            className={cn(
              'rounded-lg bg-[var(--color-surface-base)] flex items-center justify-center',
              isLast ? 'w-14 h-14' : 'w-10 h-10',
            )}
          >
            <img
              src={rewardIconSrc}
              alt={reward.type}
              className={cn('object-contain', isLast ? 'w-10 h-10' : 'w-7 h-7')}
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          </div>
          {isLast && hasSecondarySc && (
            <div className='w-14 h-14 rounded-lg bg-[var(--color-surface-base)] flex items-center justify-center'>
              <img
                src='/assets/images/rewards/sweeps-coins.webp'
                alt='SC'
                className='w-10 h-10 object-contain'
                onError={(e) => {
                  e.currentTarget.style.display = 'none'
                }}
              />
            </div>
          )}
        </div>

        {/* Amount - green for SC like production */}
        <div className={cn('text-center', isLast ? 'flex justify-center gap-3' : '')}>
          <span className={cn('font-bold', isLast ? 'text-base' : 'text-sm', rewardAmountClass)}>
            {reward.type} {rewardAmountText}
          </span>
          {isLast && hasSecondarySc && (
            <span
              className={cn(
                'font-bold text-base',
                isClaimed ? 'text-[var(--color-text-muted)]' : 'text-[var(--color-primary-green)]',
              )}
            >
              + SC {(reward.scAmount ?? 0).toFixed(2)}
            </span>
          )}
        </div>

        {/* Active: Claim Now button - GREEN like production */}
        {isActive && (
          <m.button
            data-testid='daily-bonus-dialog-claim'
            onClick={onClaim}
            className='mt-2 w-full py-1.5 rounded-lg text-xs font-bold text-[var(--color-base-0)] hover:opacity-90 transition-opacity'
            style={sx({ background: 'var(--gradient-loyalty-progress)' })}
          >
            Claim Now
          </m.button>
        )}
      </div>

      {/* Claimed overlay - CENTERED like production (not top-right) */}
      {isClaimed && (
        <div className='absolute inset-0 flex items-center justify-center pointer-events-none'>
          <div className='rounded-full bg-[var(--color-success)] px-2.5 py-1 text-[10px] font-black uppercase leading-none text-[var(--color-base-0)] shadow-lg'>
            Done
          </div>
        </div>
      )}
    </m.div>
  )
}

interface DailyBonusRewardsGridProps {
  rewardRows: DailyReward[][]
  finalReward: DailyReward | null
  regularRewardCount: number
  onClaim: () => void
  canClaim: boolean
}

/**
 * Renders the daily bonus reward rows and final full-width reward card.
 *
 * @param props - Derived reward layout, claim state, and claim action.
 * @param props.rewardRows - Three-card reward rows rendered before the final reward.
 * @param props.finalReward - Final reward card that spans all three columns, when present.
 * @param props.regularRewardCount - Count used to preserve the final card animation index.
 * @param props.onClaim - Claim callback passed to active reward cards.
 * @param props.canClaim - Whether the active daily reward can be claimed.
 * @returns The reward grid for the daily bonus dialog.
 */
export function DailyBonusRewardsGrid({
  rewardRows,
  finalReward,
  regularRewardCount,
  onClaim,
  canClaim,
}: DailyBonusRewardsGridProps) {
  return (
    <div className='space-y-2 mb-3'>
      {rewardRows.map((row, rowIndex) => (
        <div key={row.map((r) => r.day).join('-')} className='grid grid-cols-3 gap-2'>
          {row.map((reward, i) => (
            <DailyRewardCard
              key={reward.day}
              reward={reward}
              index={rowIndex * 3 + i}
              onClaim={onClaim}
              canClaim={canClaim}
            />
          ))}
        </div>
      ))}

      {/* Final card (spans full width like production) */}
      {finalReward && (
        <div className='grid grid-cols-3 gap-2 mt-2'>
          <DailyRewardCard
            reward={finalReward}
            index={regularRewardCount}
            onClaim={onClaim}
            canClaim={canClaim}
            isLast
          />
        </div>
      )}
    </div>
  )
}

/**
 * Renders the active daily reward collection hint.
 *
 * @returns The animated tap-to-collect hint text.
 */
export function DailyBonusActiveHint() {
  return (
    <m.p
      variants={dailyBonusContentVariants}
      initial='hidden'
      animate='visible'
      className='text-xs text-center text-[var(--color-primary-green)] mb-3'
    >
      Tap to collect your daily reward!
    </m.p>
  )
}

interface DailyBonusLegalFooterProps {
  brandDomain: string
}

/**
 * Renders the daily bonus legal notices and brand-specific policy links.
 *
 * @param props - Footer configuration.
 * @param props.brandDomain - Domain used to build the legal link URLs.
 * @returns The animated legal footer for the daily bonus dialog.
 */
export function DailyBonusLegalFooter({ brandDomain }: DailyBonusLegalFooterProps) {
  return (
    <m.div variants={dailyBonusContentVariants} initial='hidden' animate='visible' className='text-center space-y-1'>
      <p className='text-[10px] text-[var(--color-text-muted)]'>
        Must be 18+ to participate.{' '}
        <a href={`https://${brandDomain}/terms`} className='text-[var(--color-cyan-400)] hover:underline'>
          Terms of Service
        </a>
        {' and '}
        <a href={`https://${brandDomain}/sweepstakes-rules`} className='text-[var(--color-cyan-400)] hover:underline'>
          Sweepstakes Rules
        </a>
        {' apply.'}
      </p>
      <p className='text-[10px] text-[var(--color-text-muted)]'>Daily bonuses must be collected on consecutive days.</p>
    </m.div>
  )
}
