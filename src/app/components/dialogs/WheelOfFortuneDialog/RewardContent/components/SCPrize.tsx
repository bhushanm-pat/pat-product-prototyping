/**
 * SCPrize Component - Production-faithful
 *
 * Displays Sweepstake Coins prize.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/SCPrize.tsx
 */

import type { SCPrizeProps } from '../types'
import { getPrizeTextStyle } from '../utils'
import { formatCompact } from '@/app/utils/formatUtils'

/**
 * Renders the SCPrize mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function SCPrize({ amount, iconUrl, theme }: SCPrizeProps) {
  return (
    <div className='flex flex-row items-center gap-3'>
      {iconUrl && <img src={iconUrl} alt='SC' className='w-12 h-12 object-contain flex-shrink-0' />}
      <div className='flex flex-col items-center gap-0'>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.scTitle)}>
          Sweepstake Coins
        </span>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.scValue)}>
          {formatCompact(amount)}
        </span>
      </div>
    </div>
  )
}
