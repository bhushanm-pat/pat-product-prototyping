/**
 * XPPrize Component - Production-faithful
 *
 * Displays XP Variant prize.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/XPPrize.tsx
 */

import type { XPPrizeProps } from '../types'
import { getPrizeTextStyle } from '../utils'

/**
 * Renders the XPPrize mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function XPPrize({ amount, iconUrl, name, theme }: XPPrizeProps) {
  return (
    <div className='flex flex-row items-center gap-3'>
      <div className='flex flex-col items-center gap-0'>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.xp)}>
          {name || 'XP'}
        </span>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.xp)}>
          {amount}
        </span>
      </div>
      {iconUrl && <img src={iconUrl} alt='XP' className='w-12 h-12 object-contain flex-shrink-0' />}
    </div>
  )
}
