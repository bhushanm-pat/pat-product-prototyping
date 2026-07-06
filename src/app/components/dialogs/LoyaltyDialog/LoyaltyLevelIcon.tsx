import { cn } from '@/app/utils/cn'

import type { LoyaltyLevelIconProps } from '@/app/types/loyalty.d'

/**
 * LoyaltyLevelIcon displays the user's current loyalty level badge.
 *
 * Shows the badge image without any overlay - the badge image itself
 * contains the level number/name if applicable.
 *
 * Based on native PlayFame LevelIcon component.
 */
export function LoyaltyLevelIcon({ iconSrc, alt = 'Level badge', size = 'md', className }: LoyaltyLevelIconProps) {
  // Size mapping matches production LevelIcon.module.scss with PlayFame overrides
  // --loyalty-level-icon-width: 6.75rem (108px) for dialog
  // Progress bar icon uses 2.75rem (44px)
  const sizeClasses = {
    sm: 'w-11 h-11', // 44px - progress bar icon
    md: 'w-[6.75rem] h-[6.25rem]', // 108px x 100px - dialog card icon
    lg: 'w-[8.75rem] h-[6.25rem]', // 140px x 100px - default
  }

  return <img src={iconSrc} alt={alt} className={cn('object-contain', sizeClasses[size], className)} />
}
