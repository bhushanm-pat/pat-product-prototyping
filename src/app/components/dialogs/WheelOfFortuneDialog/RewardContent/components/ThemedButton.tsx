/**
 * ThemedButton Component - Production-faithful
 *
 * Themed button for claim/close actions with hover/active states.
 * Matches: frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/ThemedButton.tsx
 */

import { useState } from 'react'
import type { ThemedButtonProps } from '../types'
import { getButtonStateStyle } from '../utils'
import { m as MotionEl } from 'motion/react'

/**
 * Renders the Themed Button mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function ThemedButton({ theme, onClick, disabled = false, children }: ThemedButtonProps) {
  const [hovered, setHovered] = useState(false)
  const [active, setActive] = useState(false)

  const getButtonStyle = () => {
    if (disabled) {
      return getButtonStateStyle(theme.button.stateStyles.disabled)
    }

    if (active) {
      return getButtonStateStyle(theme.button.stateStyles.active)
    }

    if (hovered) {
      return getButtonStateStyle(theme.button.stateStyles.hover)
    }

    return getButtonStateStyle(theme.button.stateStyles.default)
  }

  return (
    <MotionEl.button
      data-testid='themed-button'
      className='uppercase tracking-wider cursor-pointer transition-all duration-200 mt-2 outline-none select-none disabled:cursor-not-allowed disabled:opacity-60'
      style={getButtonStyle()}
      onClick={onClick}
      disabled={disabled}
      onMouseEnter={() => {
        setHovered(true)
      }}
      onMouseLeave={() => {
        setHovered(false)
        setActive(false)
      }}
      onMouseDown={() => {
        setActive(true)
      }}
      onMouseUp={() => {
        setActive(false)
      }}
      onBlur={() => {
        setActive(false)
      }}
    >
      {children}
    </MotionEl.button>
  )
}
