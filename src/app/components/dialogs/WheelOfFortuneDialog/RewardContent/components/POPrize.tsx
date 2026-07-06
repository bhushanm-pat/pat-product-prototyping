/**
 * POPrize Component - Production-faithful
 *
 * Displays Purchase Offer prize with discount.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/POPrize.tsx
 */

import type { POPrizeProps } from '../types'
import { getPrizeTextStyle } from '../utils'

/**
 * Renders the POPrize mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function POPrize({ discount, iconUrl, theme }: POPrizeProps) {
  return (
    <div className='flex flex-row items-center gap-3'>
      {iconUrl && <img src={iconUrl} alt='Purchase Offer' className='w-12 h-12 object-contain flex-shrink-0' />}
      <div className='flex flex-col items-center gap-0'>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.purchase)}>
          Special Offer
        </span>
        <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.purchase)}>
          {discount}% OFF
        </span>
      </div>
      {iconUrl && <img src={iconUrl} alt='Purchase Offer' className='w-12 h-12 object-contain flex-shrink-0' />}
    </div>
  )
}
