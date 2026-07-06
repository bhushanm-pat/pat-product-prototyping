/**
 * TextRenderer Component
 *
 * Reusable text rendering component with themed styling.
 * Supports solid colors and linear gradients (via background-clip).
 * Uses dual-layer rendering for gradient text with shadows.
 *
 * Single source of truth for all styled text in the lottery dialog.
 * Uses flat x/y/w/h format for positioning.
 *
 * Features:
 * - Solid color fills
 * - Linear gradient fills
 * - Text stroke
 * - Drop shadows (properly rendered with gradient text)
 * - Configurable font size and weight
 * - Two positioning modes: absolute and relative (for nested use)
 */

import React, { useMemo } from 'react'
import type { TextAlign, TextElement } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'
import { convertFillToCSS } from '@/app/components/dialogs/FigmaQuestDialog/lib/utils/utils'
import { sx } from '@/shared/utils/sx'
import { coalesce } from '@/shared/utils/guards'

export interface TextRendererProps {
  /** Text element data from theme (flat x/y/w/h format) */
  textData: TextElement
  /** Scale factor for rendering */
  scale: number
  /** Text content to display */
  text: string
  /** Z-index for layering */
  zIndex?: number
  /**
   * Positioning mode:
   * - 'absolute': Position relative to frame (default), uses left/top
   * - 'relative': Position relative to parent with transform, useful for nested entries
   */
  positionMode?: 'absolute' | 'relative'
  /**
   * Base offset for relative positioning (subtracts from position)
   * Only used when positionMode='relative'
   */
  baseOffset?: { x: number; y: number }
  /**
   * Enable multi-line text wrapping.
   * When true, text can wrap to multiple lines with proper line height.
   * Text alignment (left/center/right) is preserved for each line.
   * @default false
   */
  multiLine?: boolean
  /**
   * Use fixed height container matching the text element's h dimension.
   * When true, positions the container using top-left coordinates (x-w/2, y-h/2)
   * and constrains text within a fixed-height box. Text is positioned at the TOP
   * of this box, which matches Figma's text box behavior for multi-line text.
   * This prevents multi-line text from appearing higher than single-line text
   * when both share the same center-based y position.
   * @default false
   */
  useFixedHeight?: boolean
}

/**
 * TextRenderer - Unified text rendering with proper gradient/shadow support
 */
export const TextRenderer: React.FC<TextRendererProps> = ({
  textData,
  scale,
  text,
  zIndex = 10,
  baseOffset,
  multiLine = false,
  useFixedHeight = false,
}) => {
  const { containerStyle, fillCSS, isGradient, fontSize, fontWeight, textShadow, strokeWidth, strokeColor } =
    useMemo(() => {
      const { x, y, w, h, fill, stroke, dropShadow, fontSize: fSize, fontWeight: fWeight, align = 'center' } = textData
      const isGrad = fill.type === 'gradient'
      const css = convertFillToCSS(fill)

      // Apply baseOffset for relative mode (nested entries like WinnersListRenderer)
      // baseOffset is in unscaled coordinates, so we scale it
      const offsetX = (baseOffset?.x ?? 0) * scale
      const offsetY = (baseOffset?.y ?? 0) * scale

      const alignment = align

      let container: React.CSSProperties

      if (useFixedHeight && w && h) {
        // Fixed height mode: position using top-left of the text bounding box
        // This matches Figma's text box behavior where text is constrained within a box
        // and positioned at the top, ensuring consistent vertical alignment regardless
        // of whether text is single-line or multi-line
        const boxLeft = (x - w / 2) * scale - offsetX
        const boxTop = (y - h / 2) * scale - offsetY
        const boxWidth = w * scale
        const boxHeight = h * scale

        container = {
          position: 'absolute',
          left: boxLeft,
          top: boxTop,
          width: boxWidth,
          height: boxHeight,
          display: 'flex',
          flexDirection: 'column',
          alignItems: alignment === 'left' ? 'flex-start' : alignment === 'right' ? 'flex-end' : 'center',
          justifyContent: 'flex-start', // Text starts at top of box
          textAlign: alignment,
          zIndex,
          pointerEvents: 'none',
          whiteSpace: multiLine ? 'pre-wrap' : 'nowrap',
          overflow: 'visible', // Allow text to overflow if box is too small
        }
      } else {
        // Default center-based positioning
        // Simple positioning: place at x,y and use transform to anchor correctly
        // - left: x is left edge, y is vertical center
        // - center: x,y is center (default)
        // - right: x is right edge, y is vertical center
        const left = x * scale - offsetX
        const top = y * scale - offsetY

        const transformMap: Record<TextAlign, string> = {
          left: 'translateY(-50%)',
          center: 'translate(-50%, -50%)',
          right: 'translate(-100%, -50%)',
        }

        container = {
          position: 'absolute',
          left,
          top,
          transform: transformMap[alignment],
          textAlign: alignment,
          zIndex,
          pointerEvents: 'none',
          whiteSpace: multiLine ? 'pre-wrap' : 'nowrap',
          maxWidth: 'none', // Prevent Tailwind reset from constraining width
        }
      }

      // Typography
      const scaledFontSize = fSize * scale
      const weight = coalesce(fWeight, 700)

      // Text shadow
      const shadow = dropShadow
        ? `${String(dropShadow.x * scale)}px ${String(dropShadow.y * scale)}px ${String(dropShadow.blur * scale)}px ${dropShadow.color}`
        : 'none'

      // Stroke
      const sWidth = stroke ? stroke.width * scale : 0
      const sColor = coalesce(stroke?.color, 'transparent')

      return {
        containerStyle: container,
        fillCSS: css,
        isGradient: isGrad,
        fontSize: scaledFontSize,
        fontWeight: weight,
        textShadow: shadow,
        strokeWidth: sWidth,
        strokeColor: sColor,
      }
    }, [textData, scale, zIndex, baseOffset, multiLine, useFixedHeight])

  const hasShadow = textShadow !== 'none'
  const hasStroke = strokeWidth > 0

  // Common text styles - simple inline display, no width constraints
  const baseTextStyle: React.CSSProperties = {
    display: 'inline-block',
    fontSize,
    fontWeight,
    lineHeight: 1,
  }

  // For gradient text, we need layered rendering for shadow support
  // Shadow layer is absolute (underneath), gradient layer is relative (gives container size)
  if (isGradient) {
    return (
      <div style={containerStyle}>
        {/* Shadow layer - absolute, renders underneath */}
        {hasShadow && (
          <span
            style={sx({
              ...baseTextStyle,
              position: 'absolute',
              left: 0,
              top: 0,
              textShadow,
              color: 'transparent',
            })}
            aria-hidden='true'
          >
            {text}
          </span>
        )}
        {/* Gradient layer - relative, gives container its size for transform to work */}
        <span
          style={sx({
            ...baseTextStyle,
            position: 'relative',
            background: fillCSS,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            color: 'transparent',
            ...(hasStroke && {
              WebkitTextStroke: `${String(strokeWidth)}px ${String(strokeColor)}`,
              paintOrder: 'stroke fill',
            }),
          })}
        >
          {text}
        </span>
      </div>
    )
  }

  // Solid color text - single layer
  return (
    <div style={containerStyle}>
      <span
        style={sx({
          ...baseTextStyle,
          textShadow: hasShadow ? textShadow : undefined,
          color: fillCSS,
          ...(hasStroke && {
            WebkitTextStroke: `${String(strokeWidth)}px ${String(strokeColor)}`,
            paintOrder: 'stroke fill',
          }),
        })}
      >
        {text}
      </span>
    </div>
  )
}

export default TextRenderer
