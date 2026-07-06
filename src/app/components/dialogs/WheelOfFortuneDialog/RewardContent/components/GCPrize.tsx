/**
 * GCPrize Component - Production-faithful
 *
 * Displays Gold Coins prize.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/GCPrize.tsx
 */

import type { GCPrizeProps } from '../types'
import { getPrizeTextStyle } from '../utils'
import { formatCompact } from '@/app/utils/formatUtils'

/**
 * Renders the GCPrize mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function GCPrize({ amount, iconUrl, theme }: GCPrizeProps) {
  return (
    <div className='flex flex-row items-center gap-3'>
      {iconUrl && <img src={iconUrl} alt='GC' className='w-12 h-12 object-contain flex-shrink-0' />}
      <div className='flex flex-col items-center gap-0'>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.gcTitle)}>
          Gold Coins
        </span>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.gcValue)}>
          {formatCompact(amount)}
        </span>
      </div>
    </div>
  )
}
