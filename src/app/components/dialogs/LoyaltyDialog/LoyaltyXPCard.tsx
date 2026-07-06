import { cn } from '@/app/utils/cn'

import type { LoyaltyXPCardProps } from '@/app/types/loyalty.d'

/**
 * LoyaltyXPCard displays the current XP amount and variant name.
 *
 * Shows:
 * - Current XP amount (formatted with commas)
 * - XP variant name (e.g., "FamePoints")
 *
 * Based on production LevelInfoCard component:
 * @see frontend/patrianna-ui-features/packages/loyalty/src/components/LevelInfoCard
 */
export function LoyaltyXPCard({ xpCurrent, xpVariant, className }: LoyaltyXPCardProps) {
  // Format XP with locale-aware number formatting
  const formattedXP = new Intl.NumberFormat('en-US', {
    maximumFractionDigits: 0,
  }).format(xpCurrent)

  return (
    <div
      className={cn(
        'flex flex-col items-center',
        'bg-base-5 rounded-2xl', // --loyalty-card-secondary-background: var(--base-5), --loyalty-card-border-radius: 1rem
        'pt-5 px-3 pb-4', // --loyalty-level-info-card-padding: 1.25rem 0.75rem 1rem
        className,
      )}
    >
      {/* XP Amount - matches production LevelInfoCard.module.scss .value */}
      <span className={cn('text-xl font-bold', 'text-base-60')}>{formattedXP}</span>

      {/* Variant Name - matches production LevelInfoCard.module.scss .label */}
      <span className={cn('text-base font-normal', 'text-base-60')}>{xpVariant.variantName}</span>
    </div>
  )
}
