import type { CSSProperties } from 'react'
import { dropShadowsToCSS, fillToCSS } from '@/app/components/dialogs/shared/figmaStyleCss'
import type {
  RewardsBackgroundStyle,
  RewardsButtonStyle,
  RewardsPrizeTextStyle,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/types'

export { dropShadowsToCSS, fillToCSS }

/** Builds CSS for themed reward text, including gradient text and stroke. */
export function getPrizeTextStyle(textConfig?: RewardsPrizeTextStyle): CSSProperties {
  const style: CSSProperties = {}
  if (!textConfig) return style

  const background = fillToCSS(textConfig.fill)
  if (background) {
    if (textConfig.fill.type === 'gradient') {
      style.background = background
      style.WebkitBackgroundClip = 'text'
      style.WebkitTextFillColor = 'transparent'
      style.backgroundClip = 'text'
    } else {
      style.color = background
    }
  }

  if (textConfig.stroke?.width != null && textConfig.stroke.width > 0 && textConfig.stroke.color) {
    style.WebkitTextStroke = `${String(textConfig.stroke.width)}px ${textConfig.stroke.color}`
  }

  return style
}

/** Builds CSS for themed result prize boxes. */
export function getBackgroundStyle(bgConfig?: RewardsBackgroundStyle): CSSProperties {
  const style: CSSProperties = {}
  if (!bgConfig) return style

  if (bgConfig.borderRadius > 0) {
    style.borderRadius = `${String(bgConfig.borderRadius)}px`
  }

  const background = fillToCSS(bgConfig.backgroundFill)
  if (background) {
    style.background = background
  }

  if (bgConfig.dropShadows) {
    const boxShadow = dropShadowsToCSS(bgConfig.dropShadows)
    if (boxShadow) {
      style.boxShadow = boxShadow
    }
  }

  if (bgConfig.stroke?.width != null && bgConfig.stroke.width > 0 && bgConfig.stroke.color) {
    style.border = `${String(bgConfig.stroke.width)}px solid ${bgConfig.stroke.color}`
  }

  return style
}

/** Builds CSS for one themed result button state. */
export function getButtonStateStyle(stateStyle?: RewardsButtonStyle): CSSProperties {
  const style: CSSProperties = {
    padding: '20px 40px',
    lineHeight: 'normal',
  }

  if (!stateStyle) return style

  applyButtonFrameStyle(style, stateStyle)
  applyButtonTextStyle(style, stateStyle)

  return style
}

function applyButtonFrameStyle(style: CSSProperties, stateStyle: RewardsButtonStyle): void {
  if (stateStyle.frame.borderRadius > 0) {
    style.borderRadius = `${String(stateStyle.frame.borderRadius)}px`
  }

  const btnBackground = fillToCSS(stateStyle.frame.backgroundFill)
  if (btnBackground) {
    style.background = btnBackground
  }

  if (stateStyle.frame.dropShadows) {
    const boxShadow = dropShadowsToCSS(stateStyle.frame.dropShadows)
    if (boxShadow) {
      style.boxShadow = boxShadow
    }
  }

  if (stateStyle.frame.stroke?.width != null && stateStyle.frame.stroke.width > 0 && stateStyle.frame.stroke.color) {
    style.border = `${String(stateStyle.frame.stroke.width)}px solid ${stateStyle.frame.stroke.color}`
  }

  if (stateStyle.frame.padding.vertical && stateStyle.frame.padding.horizontal) {
    style.padding = `${String(stateStyle.frame.padding.vertical)}px ${String(stateStyle.frame.padding.horizontal)}px`
  }
}

function applyButtonTextStyle(style: CSSProperties, stateStyle: RewardsButtonStyle): void {
  style.color = stateStyle.text.color
  style.fontSize = `${String(stateStyle.text.fontSize)}px`
  style.fontWeight = stateStyle.text.fontWeight

  if (stateStyle.text.lineHeightPx != null && stateStyle.text.lineHeightPx > 0) {
    style.lineHeight = `${String(stateStyle.text.lineHeightPx)}px`
  }
}
