/**
 * ButtonRenderer - Renders themed button for result view
 *
 * Applies button styles from the theme data (default, hover, active, disabled)
 */

import React from 'react'
import type { CSSProperties } from 'react'
import type { ButtonState, RewardsButtonStyle } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { m as MotionEl } from 'motion/react'
import { coalesce, asBoolean } from '@/shared/utils/guards'
import { fillToCSS } from '@/app/components/dialogs/FigmaWheelDialog/lib/styles/resultViewerStyles'

interface ButtonRendererProps {
  buttonStyles?: {
    default?: RewardsButtonStyle
    disabled?: RewardsButtonStyle
    hover?: RewardsButtonStyle
    active?: RewardsButtonStyle
  }
  currentState: ButtonState
  text: string
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  onClick?: () => void
  scale: number
}

/**
 * Renders the Button Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ButtonRenderer: React.FC<ButtonRendererProps> = ({
  buttonStyles,
  currentState,
  text,
  onMouseEnter,
  onMouseLeave,
  onClick,
  scale,
}) => {
  if (!buttonStyles) return null

  const style = coalesce(buttonStyles[currentState], buttonStyles.default)
  if (!style) return null

  const { frame, text: textStyle } = style

  // Build button frame styles
  const buttonFrameStyle: CSSProperties = {
    borderRadius: `${String(Math.round(frame.borderRadius * scale))}px`,
    cursor: currentState === 'disabled' ? 'not-allowed' : 'pointer',
  }

  // Background
  if (asBoolean(frame.backgroundFill)) {
    const bg = fillToCSS(frame.backgroundFill) ?? 'transparent'
    if (frame.backgroundFill.type === 'gradient') {
      buttonFrameStyle.backgroundImage = bg
    } else {
      buttonFrameStyle.background = bg
    }
  }

  // Dimensions
  if (frame.dimensions) {
    buttonFrameStyle.width = `${String(Math.round(frame.dimensions.width * scale))}px`
    buttonFrameStyle.height = `${String(Math.round(frame.dimensions.height * scale))}px`
  }

  // Padding
  if (asBoolean(frame.padding)) {
    buttonFrameStyle.padding = `${String(Math.round(frame.padding.vertical * scale))}px ${String(Math.round(frame.padding.horizontal * scale))}px`
  }

  // Border
  if (frame.stroke && frame.stroke.width > 0) {
    buttonFrameStyle.border = `${String(Math.round(frame.stroke.width * scale))}px solid ${coalesce(frame.stroke.color, 'transparent')}`
  } else {
    buttonFrameStyle.border = 'none'
  }

  // Box shadow
  if (frame.dropShadows && frame.dropShadows.length > 0) {
    buttonFrameStyle.boxShadow = frame.dropShadows
      .map((s) => {
        const x = Math.round(s.x * scale)
        const y = Math.round(s.y * scale)
        const blur = Math.round(s.blur * scale)
        const spread = Math.round(coalesce(s.spread, 0) * scale)
        return `${String(x)}px ${String(y)}px ${String(blur)}px ${String(spread)}px ${s.color}`
      })
      .join(', ')
  }

  // Text styles
  const buttonTextStyle: CSSProperties = {
    fontSize: `${String(Math.round(textStyle.fontSize * scale))}px`,
    color: textStyle.color,
    fontWeight: textStyle.fontWeight,
    lineHeight:
      textStyle.lineHeightPx != null && textStyle.lineHeightPx > 0
        ? `${String(Math.round(textStyle.lineHeightPx * scale))}px`
        : undefined,
  }

  return (
    <MotionEl.button
      data-testid='wheel-result-action'
      data-button-state={currentState}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      disabled={currentState === 'disabled'}
      style={{
        ...buttonFrameStyle,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        transition: 'all 0.15s ease',
      }}
    >
      <span style={buttonTextStyle}>{text}</span>
    </MotionEl.button>
  )
}
