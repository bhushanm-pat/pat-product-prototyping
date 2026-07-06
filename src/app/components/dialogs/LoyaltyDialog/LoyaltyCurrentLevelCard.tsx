import { cn } from '@/app/utils/cn'

import type { LoyaltyCurrentLevelCardProps } from '@/app/types/loyalty.d'

import {} from './LoyaltyLevelIcon'
import { LoyaltyProgressBar } from './LoyaltyProgressBar'

/**
 * LoyaltyCurrentLevelCard displays the current level stats card.
 *
 * Exact match to production ProgressCard:
 * @see frontend/patrianna-ui-features/packages/loyalty/src/components/ProgressCard
 */
export function LoyaltyCurrentLevelCard({
  levelType,
  levelCurrent,
  levelNext,
  progressPercentage,
  percentageDecimals = 0,
  starlightImageSrc,
  className,
}: LoyaltyCurrentLevelCardProps) {
  const levelDisplayName =
    levelType === 'NAMED' ? levelCurrent.name : `${levelCurrent.name} ${String(levelCurrent.rank)}`

  return (
    // .root - exact match to ProgressCard.module.scss
    <div
      className={cn(
        'relative',
        'flex flex-col', // display: flex; flex-direction: column;
        'flex-auto', // flex: 1 1 auto;
        'gap-4', // gap: 1rem;
        'bg-base-10', // --loyalty-progress-card-background: var(--base-10)
        'rounded-lg', // --loyalty-progress-card-border-radius: 0.5rem
        'overflow-visible', // needed for progress bar icon overflow
        // --loyalty-progress-card-padding: 0.625rem 0.75rem 1.5rem (PlayFame)
        'pt-[0.625rem] px-3 pb-6',
        className,
      )}
    >
      {/* .backgroundImage */}
      {starlightImageSrc && (
        <img
          src={starlightImageSrc}
          alt=''
          aria-hidden='true'
          className='absolute top-0 left-[-1rem] w-[14rem] pointer-events-none'
        />
      )}

      {/* .headerRow - exact match */}
      <div className='relative flex items-center justify-between'>
        {/* LevelIcon with .levelIcon class */}
        {/* Size from CSS: --loyalty-level-icon-width: 6.75rem, --loyalty-level-icon-height: 6.25rem */}
        <img
          src={levelCurrent.icon}
          alt={`Level ${String(levelCurrent.rank)} badge`}
          className='w-[6.75rem] h-[6.25rem] object-contain relative z-[1]'
        />

        {/* .titleContainer - flex: 1 1 auto */}
        <div className='flex-auto'>
          {/* .generalText */}
          <h5 className='text-base font-bold text-white text-center uppercase'>Your Loyalty Level</h5>
          {/* .levelName */}
          <h6
            className={cn(
              'text-xl font-bold text-center uppercase',
              'leading-[120%]',
              '[text-shadow:0_1px_2px_rgba(0,0,0,0.6)]',
              '[-webkit-text-stroke-width:0.03125rem]',
              '[-webkit-text-stroke-color:var(--color-base-5)]',
              'text-base-50',
            )}
          >
            {levelDisplayName}
          </h6>
        </div>
      </div>

      {/* ProgressBarWithLevel */}
      <LoyaltyProgressBar
        percentage={progressPercentage}
        percentageDecimals={percentageDecimals}
        nextLevelIconSrc={levelNext.icon}
        nextLevelAlt={`Level ${String(levelNext.rank)}`}
      />
    </div>
  )
}
