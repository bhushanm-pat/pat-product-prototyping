/**
 * SegmentRenderer - Draws wheel segments with SVG and prize content
 *
 * Renders pie segments with themed styling and displays prize text/icons.
 * Uses adaptive text sizing based on arc width and radial position,
 * matching the production implementation.
 */

import React, { useMemo, useRef, useEffect } from 'react'
import type {
  CenterComponent,
  WheelSegmentStyles,
  WheelState,
  Gradient,
} from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import type { PrizeTableItem } from '@/app/types/random-reward'
import { sx } from '@/shared/utils/sx'
import {
  getSegmentAngles,
  calculateContentPosition,
  calculateBaseFontSize,
  calculateLineSizes,
  calculateLineYPositions,
  calculateLineXPositions,
} from './segmentGeometry'
import {
  DEFAULT_TEXT_SIZING_CONFIG,
  fillToSvgPaint,
  generateSegmentPath,
  getIconUrl,
  getSegmentContent,
  getSegmentKinds,
  type PrizeIconUrls,
} from './segmentRendererModel'

// ============================================================================
// Props & Types
// ============================================================================

interface SegmentRendererProps {
  segments?: WheelSegmentStyles
  center?: CenterComponent
  segmentCount: number
  scale: number
  wheelState?: WheelState
  targetRotation?: number
  /** Prize table items for displaying text inside segments */
  prizeItems?: PrizeTableItem[]
  /** Prize icons URLs */
  prizeIcons?: PrizeIconUrls
  /** Font family from theme */
  fontFamily?: string
  /** Font weight from theme */
  fontWeight?: number
  /** Frame width (unscaled, from theme) */
  frameWidth?: number
  /** Frame height (unscaled, from theme) */
  frameHeight?: number
}

/**
 * Create SVG gradient definition
 */
function createGradientDef(id: string, gradient: Gradient | undefined, rotationDeg: number = 0): React.ReactNode {
  if (!gradient) return null

  // Calculate gradient direction based on segment rotation
  const angle = ((gradient.rotation + rotationDeg) * Math.PI) / 180
  const x1 = 50 - Math.sin(angle) * 50
  const y1 = 50 + Math.cos(angle) * 50
  const x2 = 50 + Math.sin(angle) * 50
  const y2 = 50 - Math.cos(angle) * 50

  return (
    <linearGradient
      key={id}
      id={id}
      x1={`${String(x1)}%`}
      y1={`${String(y1)}%`}
      x2={`${String(x2)}%`}
      y2={`${String(y2)}%`}
    >
      {gradient.stops.map((stop) => (
        <stop
          key={`${stop.color}-${String(stop.position)}`}
          offset={`${String(stop.position * 100)}%`}
          stopColor={stop.color}
        />
      ))}
    </linearGradient>
  )
}

// ============================================================================
// Component
// ============================================================================

/**
 * Renders the Segment Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const SegmentRenderer: React.FC<SegmentRendererProps> = ({
  segments,
  center,
  segmentCount,
  scale,
  wheelState = 'IDLE',
  targetRotation = 0,
  prizeItems = [],
  prizeIcons,
  fontFamily = 'Ubuntu, sans-serif',
  fontWeight = 700,
  frameWidth: propFrameWidth,
  frameHeight: propFrameHeight,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null)

  // Calculate dimensions
  const cx = center ? center.x * scale : 0
  const cy = center ? center.y * scale : 0
  const radius = center ? center.radius * scale : 0
  const segmentAngleRad = (Math.PI * 2) / segmentCount

  // Calculate frame dimensions (use props or derive from center)
  const scaledFrameWidth = propFrameWidth != null && propFrameWidth > 0 ? propFrameWidth * scale : cx * 2
  const scaledFrameHeight = propFrameHeight != null && propFrameHeight > 0 ? propFrameHeight * scale : cy * 2

  // Generate segment data with memoization
  const { gradientDefs, segmentElements, textElements } = useMemo(() => {
    if (!segments || !center) {
      return { gradientDefs: [], segmentElements: [], textElements: [] }
    }

    const defs: React.ReactElement[] = []
    const segElems: React.ReactElement[] = []
    const textElems: React.ReactElement[] = []

    const segmentKinds = getSegmentKinds(prizeItems)
    const baseFontSize = calculateBaseFontSize(radius / scale, scale)
    const sizingConfig = { ...DEFAULT_TEXT_SIZING_CONFIG, baseFontSize }

    // Store segments with render priority
    const segmentsToRender: Array<{ priority: number; element: React.ReactElement }> = []

    for (let i = 0; i < segmentCount; i++) {
      const kind = segmentKinds[i] || 'odd'
      const segmentStyle = segments[kind]
      if (!segmentStyle?.outer) continue

      const { startAngle, endAngle, middleAngle } = getSegmentAngles(i, segmentAngleRad)
      const path = generateSegmentPath(cx, cy, radius, startAngle, endAngle)
      const segmentRotationDeg = (middleAngle * 180) / Math.PI

      // Create gradient definitions
      const fillGradientId = `segment-${kind}-${String(i)}-fill`
      const strokeGradientId = `segment-${kind}-${String(i)}-stroke`
      const textFillGradientId = `text-${kind}-${String(i)}-fill`

      if (segmentStyle.outer.fill?.gradient) {
        defs.push(
          createGradientDef(fillGradientId, segmentStyle.outer.fill.gradient, segmentRotationDeg) as React.ReactElement,
        )
      }
      const strokeFill = segmentStyle.outer.stroke?.fill
      if (strokeFill?.gradient) {
        defs.push(createGradientDef(strokeGradientId, strokeFill.gradient, segmentRotationDeg) as React.ReactElement)
      }
      if (segmentStyle.text?.fill?.gradient) {
        defs.push(
          createGradientDef(
            textFillGradientId,
            segmentStyle.text.fill.gradient,
            segmentRotationDeg,
          ) as React.ReactElement,
        )
      }

      const fill = fillToSvgPaint(segmentStyle.outer.fill, fillGradientId)
      const strokeWidth =
        segmentStyle.outer.stroke?.width != null && segmentStyle.outer.stroke.width > 0
          ? segmentStyle.outer.stroke.width * scale
          : 0
      const strokeColor = fillToSvgPaint(segmentStyle.outer.stroke?.fill, strokeGradientId)

      // Assign render priority: normal=1, nowin=2, jackpot=3
      const priority = kind === 'nowin' ? 2 : kind === 'jackpot' ? 3 : 1

      segmentsToRender.push({
        priority,
        element: (
          <path
            key={`segment-${String(i)}`}
            d={path}
            fill={fill}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeLinejoin='miter'
            strokeLinecap='butt'
          />
        ),
      })

      // Render text content
      const prizeItem = prizeItems[i]
      if (prizeItem) {
        const content = getSegmentContent(prizeItem.prizes, prizeIcons)

        const { contentX, contentY, contentRadius, contentAngleDeg } = calculateContentPosition(
          cx,
          cy,
          radius,
          middleAngle,
        )

        const lineSizes = calculateLineSizes(content, contentRadius, contentY, segmentAngleRad, sizingConfig)
        const lineYPositions = calculateLineYPositions(contentY, lineSizes)

        // Text styling
        const textFill = fillToSvgPaint(segmentStyle.text?.fill, textFillGradientId)
        const textStroke = segmentStyle.text?.stroke?.color ?? 'none'
        const textStrokeWidth = (segmentStyle.text?.stroke?.width ?? 0) * scale

        textElems.push(
          <g
            key={`content-${String(i)}`}
            transform={`rotate(${String(contentAngleDeg)}, ${String(contentX)}, ${String(contentY)})`}
          >
            {content.lines.map((line, lineIndex) => {
              const lineSize = lineSizes[lineIndex]
              if (!lineSize) return null
              const iconData = content.icons[lineIndex]
              const hasText = line.text.length > 0
              const lineY = lineYPositions[lineIndex] ?? 0

              const { textX, iconX } = calculateLineXPositions(
                contentX,
                line,
                iconData,
                lineSize,
                sizingConfig.charWidthRatio,
                sizingConfig.gapRatio,
              )

              // Determine icon URL using centralized function
              const iconUrl = getIconUrl(iconData, prizeIcons)

              return (
                <g key={`line-${String(lineIndex)}`}>
                  {hasText && (
                    <text
                      x={textX}
                      y={lineY}
                      textAnchor='middle'
                      dominantBaseline='middle'
                      fontSize={`${String(lineSize.fontSize)}px`}
                      fontFamily={fontFamily}
                      fontWeight={fontWeight}
                      fill={textFill}
                      stroke={textStroke}
                      strokeWidth={textStrokeWidth}
                    >
                      {line.text}
                    </text>
                  )}
                  {iconUrl && (
                    <image
                      href={iconUrl}
                      x={iconX - lineSize.iconSize / 2}
                      y={lineY - lineSize.iconSize / 2}
                      width={lineSize.iconSize}
                      height={lineSize.iconSize}
                      preserveAspectRatio='xMidYMid meet'
                    />
                  )}
                </g>
              )
            })}
          </g>,
        )
      }
    }

    // Sort segments by priority
    segmentsToRender.sort((a, b) => a.priority - b.priority)
    segmentsToRender.forEach((seg) => segElems.push(seg.element))

    return { gradientDefs: defs, segmentElements: segElems, textElements: textElems }
  }, [
    segmentCount,
    segments,
    cx,
    cy,
    radius,
    scale,
    segmentAngleRad,
    prizeItems,
    prizeIcons,
    fontFamily,
    fontWeight,
    center,
  ])

  // SVG style with transition for spinning (matches production)
  const svgStyle = useMemo(() => {
    const isSpinning = wheelState === 'SPINNING'

    return {
      transformOrigin: `${String(cx)}px ${String(cy)}px`,
      transition: isSpinning ? 'transform 10s cubic-bezier(0.33, 0.01, 0.15, 1)' : 'transform 0.3s ease-out',
      pointerEvents: 'none' as const,
    }
  }, [cx, cy, wheelState])

  // Apply rotation via DOM to avoid re-render during animation
  useEffect(() => {
    if (!svgRef.current) return
    svgRef.current.style.transform = `rotate(${String(targetRotation)}deg)`
  }, [targetRotation])

  if (!segments || !center) return null

  return (
    <svg
      ref={svgRef}
      viewBox={`0 0 ${String(scaledFrameWidth)} ${String(scaledFrameHeight)}`}
      style={sx({
        position: 'absolute',
        left: 0,
        top: 0,
        width: '100%',
        height: '100%',
        zIndex: 4,
        ...svgStyle,
      })}
      data-wheel-state={wheelState}
      data-target-rotation={targetRotation}
    >
      <defs>{gradientDefs}</defs>
      {segmentElements}
      {textElements}
    </svg>
  )
}
