/**
 * PlusSign Component - Production-faithful
 *
 * Plus sign separator between multiple currency prizes.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/PlusSign.tsx
 */

import type { PlusSignProps } from '../types'
import { getPrizeTextStyle } from '../utils'

/**
 * Renders the Plus Sign mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function PlusSign({ theme }: PlusSignProps) {
  return (
    <span className='text-xl font-bold tracking-wide' style={getPrizeTextStyle(theme.prizes.texts.plus)}>
      +
    </span>
  )
}
