/**
 * NoWinDisplay Component - Production-faithful
 *
 * Display for when user wins nothing.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/NoWinDisplay.tsx
 */

import type { NoWinDisplayProps } from '../types'
import { getPrizeTextStyle } from '../utils'
import { PrizeBox } from './PrizeBox'
import { ThemedButton } from './ThemedButton'

/**
 * Renders the No Win Display mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function NoWinDisplay({ theme, onClose }: NoWinDisplayProps) {
  return (
    <>
      <PrizeBox background={theme.backgrounds.default}>
        <p
          className='text-base font-medium text-center m-0 leading-relaxed'
          style={getPrizeTextStyle(theme.prizes.texts.fail)}
        >
          Better luck next time!
        </p>
      </PrizeBox>
      <ThemedButton data-testid='wheel-no-win-close' theme={theme} onClick={onClose}>
        Close
      </ThemedButton>
    </>
  )
}
