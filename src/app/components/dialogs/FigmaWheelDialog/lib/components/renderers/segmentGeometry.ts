/**
 * Segment Geometry Utilities
 *
 * Pure math functions for wheel segment layout: angles, positions, font sizing,
 * and line measurement. Used by SegmentRenderer for SVG content placement.
 *
 * @module FigmaWheelDialog/segmentGeometry
 */

import type {
  SegmentContentLine,
  SegmentContentIcon,
  SegmentContent,
  TextSizingConfig,
  LineSizing,
} from './segmentTypes'

/**
 * Get segment angles in radians
 */
export function getSegmentAngles(index: number, segmentAngleRad: number) {
  // Start from top (-PI/2) and go clockwise
  const startAngle = -Math.PI / 2 + index * segmentAngleRad
  const endAngle = startAngle + segmentAngleRad
  const middleAngle = (startAngle + endAngle) / 2

  return { startAngle, endAngle, middleAngle }
}

/**
 * Calculate content position within a segment
 */
export function calculateContentPosition(
  cx: number,
  cy: number,
  radius: number,
  middleAngle: number,
  contentRadiusRatio: number = 0.65,
) {
  const contentRadius = radius * contentRadiusRatio
  const contentX = cx + contentRadius * Math.cos(middleAngle)
  const contentY = cy + contentRadius * Math.sin(middleAngle)
  const contentAngleDeg = (middleAngle * 180) / Math.PI + 90

  return { contentX, contentY, contentRadius, contentAngleDeg }
}

/**
 * Calculate base font size from wheel radius
 */
export function calculateBaseFontSize(radius: number, scale: number): number {
  const size = Math.max(13, Math.min(24, radius / 7))
  return size * scale
}

/**
 * Calculate line sizes based on content and available space
 */
export function calculateLineSizes(
  content: SegmentContent,
  contentRadius: number,
  contentY: number,
  segmentAngleRad: number,
  config: TextSizingConfig,
): LineSizing[] {
  const { baseFontSize, charWidthRatio, iconSizeRatio, gapRatio, minScaleFactor } = config

  // Estimate line positions with base line height
  const estimatedLineHeight = baseFontSize * 1.2
  const totalLines = content.lines.length
  const totalEstimatedHeight = totalLines * estimatedLineHeight
  const startY = contentY - totalEstimatedHeight / 2 + estimatedLineHeight / 2

  return content.lines.map((line, lineIndex) => {
    const lineY = startY + lineIndex * estimatedLineHeight
    const radialOffsetFromContent = contentY - lineY
    const actualLineRadius = contentRadius + radialOffsetFromContent
    const lineArcWidth = actualLineRadius * segmentAngleRad * 0.98

    const iconData = content.icons[lineIndex]
    const hasText = line.text.length > 0
    const isIconOnly = iconData && !hasText
    const iconSizeMultiplier = isIconOnly ? 1.5 : 1.0

    const estimatedTextWidth = hasText ? line.text.length * baseFontSize * charWidthRatio : 0
    const estimatedIconWidth = iconData ? baseFontSize * iconSizeRatio * iconSizeMultiplier : 0
    const estimatedGap = hasText && iconData ? baseFontSize * gapRatio : 0
    const estimatedTotalWidth = estimatedTextWidth + estimatedIconWidth + estimatedGap

    const widthScaleFactor = estimatedTotalWidth > 0 ? Math.min(1, lineArcWidth / estimatedTotalWidth) : 1
    const radiusScaleFactor = actualLineRadius / contentRadius
    const combinedScaleFactor = widthScaleFactor * radiusScaleFactor

    const lineFontSize = baseFontSize * Math.max(minScaleFactor, combinedScaleFactor)
    const finalIconSize = lineFontSize * iconSizeRatio * iconSizeMultiplier
    const baseLineHeight = lineFontSize * 1.2
    const lineHeight = isIconOnly ? baseLineHeight * 1.6 : baseLineHeight

    return {
      fontSize: lineFontSize,
      lineHeight,
      iconSize: finalIconSize,
    }
  })
}

/**
 * Calculate Y positions for each line
 */
export function calculateLineYPositions(contentY: number, lineSizes: LineSizing[]): number[] {
  const totalActualHeight = lineSizes.reduce((sum, size) => sum + size.lineHeight, 0)
  const firstSize = lineSizes[0]
  if (!firstSize) return []
  let currentY = contentY - totalActualHeight / 2 + firstSize.lineHeight / 2

  return lineSizes.map((lineSize, index) => {
    const y = currentY
    if (index < lineSizes.length - 1) {
      currentY += lineSize.lineHeight
    }
    return y
  })
}

/**
 * Calculate X positions for text and icon in a line
 */
export function calculateLineXPositions(
  contentX: number,
  line: SegmentContentLine,
  iconData: SegmentContentIcon | undefined,
  lineSize: LineSizing,
  charWidthRatio: number,
  gapRatio: number,
) {
  const hasText = line.text.length > 0
  const textWidth = hasText ? line.text.length * lineSize.fontSize * charWidthRatio : 0
  const gap = hasText && iconData ? lineSize.fontSize * gapRatio : 0
  const totalWidth = iconData ? textWidth + lineSize.iconSize + gap : textWidth

  const startX = contentX - totalWidth / 2
  const textX = hasText ? startX + textWidth / 2 : contentX
  const iconX = hasText ? startX + textWidth + gap + lineSize.iconSize / 2 : contentX

  return { textX, iconX, totalWidth }
}
