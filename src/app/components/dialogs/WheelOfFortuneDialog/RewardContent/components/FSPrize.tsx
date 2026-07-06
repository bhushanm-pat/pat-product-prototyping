/**
 * FSPrize Component - Production-faithful
 *
 * Displays Free Spins prize.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/FSPrize.tsx
 */

import type { FSPrizeProps } from '../types'
import { getPrizeTextStyle } from '../utils'

/**
 * Renders the FSPrize mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FSPrize({ count, theme }: FSPrizeProps) {
  const textStyle = getPrizeTextStyle(theme.prizes.texts.freeSpins)

  return (
    <div className='flex flex-row items-center gap-3'>
      <span className='text-xl font-bold tracking-wide max-w-[7ch] text-center' style={textStyle}>
        Free Spins
      </span>
      <span className='text-xl font-bold tracking-wide' style={textStyle}>
        {count}
      </span>
    </div>
  )
}
