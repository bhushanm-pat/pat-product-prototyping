/**
 * PrizeBox Component - Production-faithful
 *
 * Container for prize display with themed background.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/PrizeBox.tsx
 */

import type { PrizeBoxProps } from '../types'
import { getBackgroundStyle } from '../utils'

/**
 * Renders the Prize Box mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PrizeBox({ background, children }: PrizeBoxProps) {
  return (
    <div
      className='w-full py-4 px-5 flex items-center justify-center text-center min-h-[60px] transition-all duration-200 box-border overflow-hidden'
      style={getBackgroundStyle(background)}
    >
      <div className='flex items-center justify-center gap-3 flex-wrap w-full'>{children}</div>
    </div>
  )
}
