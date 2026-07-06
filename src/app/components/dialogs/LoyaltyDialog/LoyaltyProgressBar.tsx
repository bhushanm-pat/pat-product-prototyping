import { cn } from '@/app/utils/cn'

import type { LoyaltyProgressBarProps } from '@/app/types/loyalty.d'
import { sx } from '@/shared/utils/sx'

/**
 * LoyaltyProgressBar displays progress toward the next loyalty level.
 *
 * Shows a horizontal progress bar with:
 * - Current percentage text centered
 * - Green gradient fill
 * - Next level badge icon overlapping the right edge
 *
 * Based on production ProgressBarWithLevel component:
 * @see frontend/patrianna-ui-features/packages/loyalty/src/components/ProgressBarWithLevel
 */
export function LoyaltyProgressBar({
  percentage,
  percentageDecimals = 0,
  nextLevelIconSrc,
  nextLevelAlt = 'Next level',
  className,
}: LoyaltyProgressBarProps) {
  // Clamp percentage between 0 and 100
  const clampedPercentage = Math.max(0, Math.min(100, percentage))

  // Format percentage display
  const displayPercentage = clampedPercentage.toFixed(percentageDecimals)

  return (
    <div className={cn('relative w-full overflow-visible', className)}>
      {/* Progress track - matches production ProgressBar.module.scss */}
      <div
        className={cn(
          'relative w-full h-6', // --loyalty-progress-bar-height: 1.5rem (24px)
          'bg-base-10 rounded-full', // --loyalty-progress-bar-background: var(--base-10)
          'border border-base-20', // --loyalty-progress-bar-border-color: var(--base-20)
          'overflow-hidden',
        )}
      >
        {/* Progress fill - uses brand accent secondary */}
        <div
          className={cn('h-full rounded-full', 'transition-[width] duration-300 ease-out')}
          style={sx({
            width: `${String(clampedPercentage)}%`,
            backgroundColor: 'var(--color-brand-accent-secondary-100)',
          })}
        />

        {/* Percentage text - matches production ProgressBar.module.scss .progressText */}
        <span
          className={cn(
            'absolute inset-0 flex items-center justify-center',
            'font-bold text-base text-base-100', // --loyalty-progress-bar-text-size: 1rem
            '[text-shadow:0_1px_2px_rgba(0,0,0,0.8)]', // --loyalty-progress-bar-text-shadow
            'z-10',
          )}
        >
          {displayPercentage}%
        </span>
      </div>

      {/* Next level badge icon - absolute positioned to overlap right edge */}
      {/* Matches production ProgressBarWithLevel.module.scss .nextLevel */}
      <div
        className={cn(
          'absolute top-1/2 right-4',
          'transform translate-x-1/2 -translate-y-1/2',
          'z-10 flex items-center justify-center',
        )}
      >
        <img
          src={nextLevelIconSrc}
          alt={nextLevelAlt}
          className='w-11 h-11 object-contain' // --loyalty-progress-bar-level-icon-width/height: 2.75rem (44px)
        />
      </div>
    </div>
  )
}
