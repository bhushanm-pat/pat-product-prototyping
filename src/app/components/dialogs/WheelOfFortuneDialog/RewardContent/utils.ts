/**
 * RewardContent Utilities - Matching Production
 *
 * Utility functions from:
 * frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/components/RewardContent/components/utils.ts
 */

import type { CSSProperties } from 'react'
import { dropShadowsToCSS, fillToCSS } from '@/app/components/dialogs/shared/figmaStyleCss'
import { formatCompact } from '@/app/utils/formatUtils'
import { logger } from '@/shared/logger'
import type { RewardsPrizeTextStyle, RewardsBackgroundStyle, RewardsButtonState, Fill, DropShadow } from './types'

// =============================================================================
// STYLE CONVERTERS
// =============================================================================

export { dropShadowsToCSS, fillToCSS }

/**
 * Formats a number with abbreviation (K, M)
 * @deprecated Use formatCompact from '@/app/utils/formatUtils' instead
 */
export const formatNumber = formatCompact

function applyFillStyle(style: CSSProperties, fill: Fill | undefined, textFill: boolean, context: string): void {
  if (fill === undefined) return

  try {
    const background = fillToCSS(fill)
    if (!background) return

    if (textFill && fill.type === 'gradient') {
      style.background = background
      style.WebkitBackgroundClip = 'text'
      style.WebkitTextFillColor = 'transparent'
      style.backgroundClip = 'text'
      return
    }

    if (textFill) style.color = background
    else style.background = background
  } catch (error) {
    logger.warn(`[${context}] Error converting fill to CSS:`, error)
  }
}

function applyBoxShadowStyle(style: CSSProperties, shadows: DropShadow[] | undefined, context: string): void {
  if (!shadows) return

  try {
    const boxShadow = dropShadowsToCSS(shadows)
    if (boxShadow) style.boxShadow = boxShadow
  } catch (error) {
    logger.warn(`[${context}] Error converting drop shadows to CSS:`, error)
  }
}

function applyStrokeBorder(style: CSSProperties, stroke: { width?: number; color?: string } | undefined): void {
  if (stroke?.width != null && stroke.width > 0 && stroke.color) {
    style.border = `${String(stroke.width)}px solid ${stroke.color}`
  }
}

/**
 * Converts a prize text style configuration to CSS properties
 * Handles both solid colors and gradient text fills
 */
export function getPrizeTextStyle(textConfig?: RewardsPrizeTextStyle): CSSProperties {
  const style: CSSProperties = {}

  if (!textConfig) {
    return style
  }

  applyFillStyle(style, textConfig.fill, true, 'getPrizeTextStyle')

  if (textConfig.stroke?.width != null && textConfig.stroke.width > 0 && textConfig.stroke.color) {
    style.WebkitTextStroke = `${String(textConfig.stroke.width)}px ${textConfig.stroke.color}`
  }

  return style
}

/**
 * Converts a background configuration to CSS properties
 */
export function getBackgroundStyle(bgConfig?: RewardsBackgroundStyle): CSSProperties {
  const style: CSSProperties = {}

  if (!bgConfig) {
    return style
  }

  if (bgConfig.borderRadius) {
    style.borderRadius = `${String(bgConfig.borderRadius)}px`
  }

  applyFillStyle(style, bgConfig.backgroundFill, false, 'getBackgroundStyle')
  applyBoxShadowStyle(style, bgConfig.dropShadows, 'getBackgroundStyle')
  applyStrokeBorder(style, bgConfig.stroke)

  return style
}

function applyFrameStyle(style: CSSProperties, frame: RewardsButtonState['frame']): void {
  if (frame.borderRadius) {
    style.borderRadius = `${String(frame.borderRadius)}px`
  }

  applyFillStyle(style, frame.backgroundFill, false, 'getButtonStateStyle')
  applyBoxShadowStyle(style, frame.dropShadows, 'getButtonStateStyle')
  applyStrokeBorder(style, frame.stroke)

  if (frame.padding?.vertical != null && frame.padding.vertical > 0 && frame.padding.horizontal > 0) {
    style.padding = `${String(frame.padding.vertical)}px ${String(frame.padding.horizontal)}px`
  }
}

function applyButtonTextStyle(style: CSSProperties, text: RewardsButtonState['text']): void {
  if (text.color) style.color = text.color
  if (text.fontSize) style.fontSize = `${String(text.fontSize)}px`
  if (text.fontWeight) style.fontWeight = text.fontWeight
  if (text.lineHeightPx != null && text.lineHeightPx > 0) {
    style.lineHeight = `${String(text.lineHeightPx)}px`
  }
}

/**
 * Converts a button state configuration to CSS properties
 */
export function getButtonStateStyle(stateStyle?: RewardsButtonState): CSSProperties {
  const style: CSSProperties = {
    padding: '20px 40px',
    lineHeight: 'normal',
  }

  if (!stateStyle) {
    return style
  }

  applyFrameStyle(style, stateStyle.frame)
  applyButtonTextStyle(style, stateStyle.text)

  return style
}
