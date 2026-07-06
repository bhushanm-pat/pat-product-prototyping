/**
 * useRewardStyles Hook
 *
 * Provides memoized style builder functions for the result view.
 * Converts theme data from positions.json into CSS properties with proper scaling.
 */

import { useMemo, useCallback } from 'react'
import type { CSSProperties } from 'react'
import type { RewardsBackgroundStyle, RewardsPrizeTextStyle } from '../types'
import { coalesce, asBoolean } from '@/shared/utils/guards'
import { fillToCSS } from '../styles/resultViewerStyles'

/**
 * Build box-shadow CSS from dropShadows array
 */
function buildBoxShadow(
  shadows: Array<{ x: number; y: number; blur: number; spread?: number; color: string }> | undefined,
  scale: number,
): string | undefined {
  if (!shadows || shadows.length === 0) return undefined

  return shadows
    .map((s) => {
      const x = Math.round(s.x * scale)
      const y = Math.round(s.y * scale)
      const blur = Math.round(s.blur * scale)
      const spread = Math.round((s.spread ?? 0) * scale)
      return `${String(x)}px ${String(y)}px ${String(blur)}px ${String(spread)}px ${s.color}`
    })
    .join(', ')
}

/**
 * Build text-shadow CSS from dropShadows array (no spread for text)
 */
function buildTextShadow(
  shadows: Array<{ x: number; y: number; blur: number; color: string }> | undefined,
  scale: number,
): string | undefined {
  if (!shadows || shadows.length === 0) return undefined

  return shadows
    .map((s) => {
      const x = Math.round(s.x * scale)
      const y = Math.round(s.y * scale)
      const blur = Math.round(s.blur * scale)
      return `${String(x)}px ${String(y)}px ${String(blur)}px ${s.color}`
    })
    .join(', ')
}

interface UseRewardStylesReturn {
  /** Build CSS properties for text elements */
  buildTextStyle: (textStyle: RewardsPrizeTextStyle | undefined, fontSize: number) => CSSProperties
  /** Build CSS properties for box/container elements */
  buildBoxStyle: (bgStyle: RewardsBackgroundStyle | undefined) => CSSProperties
}

function applyTextFill(style: CSSProperties, fill: RewardsPrizeTextStyle['fill']): void {
  if (!asBoolean(fill)) return

  if (fill.type === 'solid' && fill.color) {
    style.color = fill.color
    return
  }

  if (fill.type !== 'gradient' || !fill.gradient) return

  style.backgroundImage = fillToCSS(fill) ?? 'transparent'
  style.WebkitBackgroundClip = 'text'
  style.WebkitTextFillColor = 'transparent'
  style.backgroundClip = 'text'
}

function applyTextStroke(style: CSSProperties, textStyle: RewardsPrizeTextStyle, scale: number): void {
  if (!textStyle.stroke || textStyle.stroke.width <= 0) return

  const strokeWidth = Math.round(textStyle.stroke.width * scale)
  const strokeColor = coalesce(textStyle.stroke.color, 'transparent')
  style.WebkitTextStroke = `${String(strokeWidth)}px ${strokeColor}`
}

function applyTextShadow(style: CSSProperties, textStyle: RewardsPrizeTextStyle, scale: number): void {
  if (!textStyle.dropShadows || textStyle.dropShadows.length === 0) return

  style.textShadow = buildTextShadow(textStyle.dropShadows, scale)
}

function applyBoxBackground(style: CSSProperties, bgStyle: RewardsBackgroundStyle): void {
  if (!asBoolean(bgStyle.backgroundFill)) return

  const bg = fillToCSS(bgStyle.backgroundFill) ?? 'transparent'
  if (bgStyle.backgroundFill.type === 'gradient') {
    style.backgroundImage = bg
  } else {
    style.background = bg
  }
}

function applyBoxPadding(style: CSSProperties, bgStyle: RewardsBackgroundStyle, scale: number): void {
  if (!bgStyle.padding) return

  const vPad = Math.round(bgStyle.padding.vertical * scale)
  const hPad = Math.round(bgStyle.padding.horizontal * scale)
  style.padding = `${String(vPad)}px ${String(hPad)}px`
}

function applyBoxDimensions(style: CSSProperties, bgStyle: RewardsBackgroundStyle, scale: number): void {
  if (!bgStyle.dimensions) return

  if (bgStyle.dimensions.width) {
    style.width = `${String(Math.round(bgStyle.dimensions.width * scale))}px`
  }
  if (bgStyle.dimensions.height) {
    style.minHeight = `${String(Math.round(bgStyle.dimensions.height * scale))}px`
  }
}

function applyBoxStroke(style: CSSProperties, bgStyle: RewardsBackgroundStyle, scale: number): void {
  if (!bgStyle.stroke || bgStyle.stroke.width <= 0) return

  const borderWidth = Math.round(bgStyle.stroke.width * scale)
  const borderColor = coalesce(bgStyle.stroke.color, 'transparent')
  style.border = `${String(borderWidth)}px solid ${String(borderColor)}`
}

function applyBoxShadow(style: CSSProperties, bgStyle: RewardsBackgroundStyle, scale: number): void {
  if (!bgStyle.dropShadows || bgStyle.dropShadows.length === 0) return

  style.boxShadow = buildBoxShadow(bgStyle.dropShadows, scale)
}

/**
 * Hook that provides memoized style builders for result view components
 *
 * @param scale - Scale factor based on container/frame size ratio
 */
export function useRewardStyles(scale: number): UseRewardStylesReturn {
  const buildTextStyle = useCallback(
    (textStyle: RewardsPrizeTextStyle | undefined, fontSize: number): CSSProperties => {
      if (!textStyle) {
        return { fontSize: `${String(Math.round(fontSize * scale))}px` }
      }

      const style: CSSProperties = {
        fontSize: `${String(Math.round(fontSize * scale))}px`,
        fontWeight: 700,
      }

      applyTextFill(style, textStyle.fill)
      applyTextStroke(style, textStyle, scale)
      applyTextShadow(style, textStyle, scale)

      return style
    },
    [scale],
  )

  const buildBoxStyle = useCallback(
    (bgStyle: RewardsBackgroundStyle | undefined): CSSProperties => {
      if (!bgStyle) return {}

      const style: CSSProperties = {}

      if (bgStyle.borderRadius) {
        style.borderRadius = `${String(Math.round(bgStyle.borderRadius * scale))}px`
      }
      applyBoxBackground(style, bgStyle)
      applyBoxPadding(style, bgStyle, scale)
      applyBoxDimensions(style, bgStyle, scale)
      applyBoxStroke(style, bgStyle, scale)
      applyBoxShadow(style, bgStyle, scale)

      return style
    },
    [scale],
  )

  return useMemo(
    () => ({
      buildTextStyle,
      buildBoxStyle,
    }),
    [buildTextStyle, buildBoxStyle],
  )
}
