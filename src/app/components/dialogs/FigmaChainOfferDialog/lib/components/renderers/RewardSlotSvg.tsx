/**
 * RewardSlotSvg — SVG-based reward slot renderer.
 *
 * Renders a reward icon + text overlays using SVG viewBox for coordinate-precise
 * scaling. The viewBox is set to the template's original coordinate space;
 * the SVG element is sized to the slot's display dimensions.
 */

import React from 'react'
import type {
  RewardTemplate,
  RewardTextStyle,
  ColorValue,
} from '@/app/components/dialogs/FigmaChainOfferDialog/lib/types'
import type { GradientStop } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import { colorToCSS } from '@/app/components/dialogs/FigmaChainOfferDialog/lib/utils/colorUtils'

// =============================================================================
// Helpers
// =============================================================================

function toTextAnchor(textAlignHorizontal?: string): 'start' | 'middle' | 'end' {
  if (textAlignHorizontal === 'LEFT') return 'start'
  if (textAlignHorizontal === 'RIGHT') return 'end'
  return 'middle'
}

function toDominantBaseline(textAlignVertical?: string): 'hanging' | 'central' | 'text-after-edge' {
  if (textAlignVertical === 'TOP') return 'hanging'
  if (textAlignVertical === 'BOTTOM') return 'text-after-edge'
  return 'central'
}

function colorValueToSvg(c: ColorValue | undefined): string {
  if (c == null) return 'white'
  return colorToCSS(c)
}

function getTextFillColor(textStyle: RewardTextStyle): string {
  if (textStyle.fill?.type === 'solid' && textStyle.fill.color != null) {
    return colorValueToSvg(textStyle.fill.color)
  }
  return 'white'
}

function stopColorToSvg(stop: GradientStop): string {
  return typeof stop.color === 'string' ? stop.color : colorToCSS(stop.color)
}

function gradientId(prefix: string, textKey: string): string {
  return `${prefix}-grad-${textKey}`
}

// =============================================================================
// Sub-components
// =============================================================================

interface SvgTextOverlayProps {
  textKey: string
  textStyle: RewardTextStyle
  displayText: string
  idPrefix: string
}

function SvgTextOverlay({ textKey, textStyle, displayText, idPrefix }: SvgTextOverlayProps) {
  const anchor = toTextAnchor(textStyle.textAlignHorizontal)
  const baseline = toDominantBaseline(textStyle.textAlignVertical)
  const fontSize = textStyle.fontSize ?? 12
  const fontWeight = textStyle.fontWeight ?? 400
  const fontFamily = textStyle.fontFamily ? `'${textStyle.fontFamily}', 'Inter', sans-serif` : "'Inter', sans-serif"

  const hasGradient = textStyle.fill?.type === 'gradient' && textStyle.fill.gradient != null
  const solidColor = getTextFillColor(textStyle)
  const fillAttr = hasGradient ? `url(#${gradientId(idPrefix, textKey)})` : solidColor

  const stroke = textStyle.stroke
  const shadow = textStyle.dropShadow

  const commonAttrs = {
    x: textStyle.position.x,
    y: textStyle.position.y,
    textAnchor: anchor,
    dominantBaseline: baseline,
    fontSize,
    fontWeight,
    fontFamily,
  } as const

  return (
    <>
      {shadow && (
        <text
          {...commonAttrs}
          x={commonAttrs.x + shadow.x}
          y={commonAttrs.y + shadow.y}
          fill={shadow.color}
          opacity={0.8}
          stroke='none'
        >
          {displayText}
        </text>
      )}
      <text
        {...commonAttrs}
        fill={fillAttr}
        stroke={stroke ? stroke.color : 'none'}
        strokeWidth={stroke ? stroke.width : 0}
        paintOrder='stroke fill'
      >
        {displayText}
      </text>
    </>
  )
}

// =============================================================================
// Main Component
// =============================================================================

export interface RewardSlotSvgProps {
  entry: RewardTemplate
  iconUrl: string
  displayTexts: Record<string, string>
  displayWidth: number
  displayHeight: number
  idPrefix?: string
}

/**
 * Renders the Reward Slot Svg mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const RewardSlotSvg: React.FC<RewardSlotSvgProps> = ({
  entry,
  iconUrl,
  displayTexts,
  displayWidth,
  displayHeight,
  idPrefix = 'rslot',
}) => {
  const { templateSize, iconPosition, iconSize, texts } = entry

  // Collect gradient defs
  const gradientDefs: Array<{ id: string; fill: NonNullable<RewardTextStyle['fill']> }> = []
  for (const [textKey, textStyle] of Object.entries(texts)) {
    if (textStyle.fill?.type === 'gradient' && textStyle.fill.gradient) {
      gradientDefs.push({ id: gradientId(idPrefix, textKey), fill: textStyle.fill })
    }
  }

  return (
    <svg
      xmlns='http://www.w3.org/2000/svg'
      viewBox={`0 0 ${String(templateSize.w)} ${String(templateSize.h)}`}
      width={displayWidth}
      height={displayHeight}
      style={{ overflow: 'visible' }}
    >
      {gradientDefs.length > 0 && (
        <defs>
          {gradientDefs.map(({ id, fill }) => {
            const grad = fill.gradient
            if (!grad) return null
            const rotation = grad.rotation ?? 0
            const rad = (rotation * Math.PI) / 180
            const cos = Math.cos(rad)
            const sin = Math.sin(rad)
            const x1 = 50 - cos * 50
            const y1 = 50 - sin * 50
            const x2 = 50 + cos * 50
            const y2 = 50 + sin * 50

            return (
              <linearGradient
                key={id}
                id={id}
                x1={`${String(x1)}%`}
                y1={`${String(y1)}%`}
                x2={`${String(x2)}%`}
                y2={`${String(y2)}%`}
                gradientUnits='objectBoundingBox'
              >
                {grad.stops.map((stop) => (
                  <stop
                    key={String(stop.position)}
                    offset={`${String(stop.position * 100)}%`}
                    stopColor={stopColorToSvg(stop)}
                  />
                ))}
              </linearGradient>
            )
          })}
        </defs>
      )}

      {/* Icon — iconPosition is center-based, convert to top-left */}
      <image
        href={iconUrl}
        x={iconPosition.x - iconSize.w / 2}
        y={iconPosition.y - iconSize.h / 2}
        width={iconSize.w}
        height={iconSize.h}
        preserveAspectRatio='xMidYMid meet'
      />

      {/* Text overlays */}
      {Object.entries(texts).map(([textKey, textStyle]) => {
        const displayText = displayTexts[textKey]
        if (!displayText) return null

        return (
          <SvgTextOverlay
            key={textKey}
            textKey={textKey}
            textStyle={textStyle}
            displayText={displayText}
            idPrefix={idPrefix}
          />
        )
      })}
    </svg>
  )
}
