/**
 * Wheel Draw Helpers
 *
 * Extracted drawing functions for the Wheel canvas class.
 * These handle the top bar arc text and decorative border lights.
 */

import type {
  CanvasFillStyle,
  CanvasLG,
  CanvasRG,
  WheelPaletteColor,
  WheelPaletteFillStyle,
  WheelPaletteKeys,
} from './types'

type WheelRenderedFillStyle = string | CanvasGradient

/** Shared context passed to all draw helper functions */
export interface WheelDrawContext {
  ctx: CanvasRenderingContext2D
  dpr: number
  toRad: (deg: number) => number
  metrics: {
    x: number
    y: number
    r: number
    paddingTop: number
    border: { layer1W: number; layer2W: number; layer3W: number; lightsR: number }
  }
  getGradient: (params: CanvasLG | CanvasRG, key: WheelPaletteKeys) => WheelRenderedFillStyle
  getColor: (key: WheelPaletteKeys) => string
}

interface TopBarMetrics {
  angleOrigin: number
  angleShift: number
  textRadius: number
  fillStyleText: string
}

interface TopBarLetterParams {
  dc: WheelDrawContext
  font: string
  fillStyleText: string
  letter: string
  dx: number
  dy: number
  letterRotateAngle: number
}

function drawTopBarLetter(params: TopBarLetterParams): void {
  const { dc, font, fillStyleText, letter, dx, dy, letterRotateAngle } = params
  const { ctx, dpr, toRad } = dc

  ctx.fillStyle = fillStyleText
  ctx.font = font
  ctx.textBaseline = 'bottom'
  ctx.textAlign = 'center'
  ctx.shadowOffsetX = 1 * dpr
  ctx.shadowOffsetY = 1 * dpr
  ctx.shadowColor = fillStyleText
  ctx.translate(dx, dy)
  ctx.rotate(toRad(letterRotateAngle))
  ctx.translate(-dx, -dy)
  ctx.fillText(letter, dx, dy)
  ctx.resetTransform()
}

function drawTopBarLayer(
  dc: WheelDrawContext,
  params: { angle1: number; angle2: number; arcR: number; layerName: WheelPaletteKeys },
): void {
  const { ctx, toRad, metrics, getGradient } = dc
  const { x, y, r } = metrics
  const angleRad1 = toRad(params.angle1)
  const angleRad2 = toRad(params.angle2)
  const lg = getGradient(
    [
      x + r * Math.cos(angleRad1),
      y + r * Math.sin(angleRad1),
      x + r * Math.cos(angleRad2),
      y + r * Math.sin(angleRad2),
    ],
    params.layerName,
  )

  ctx.beginPath()
  ctx.moveTo(x, y)
  ctx.arc(x, y, params.arcR, angleRad1, angleRad2)
  ctx.closePath()
  ctx.fillStyle = lg
  ctx.fill()
}

function drawTopBarLayers(dc: WheelDrawContext, topBarMetrics: TopBarMetrics): void {
  const { r, paddingTop } = dc.metrics
  const { angleOrigin, angleShift } = topBarMetrics
  const angleShiftLayer2 = angleShift - 0.7

  drawTopBarLayer(dc, {
    angle1: angleOrigin - angleShift,
    angle2: angleOrigin + angleShift,
    arcR: r + paddingTop,
    layerName: 'topBar.layer1' as WheelPaletteKeys,
  })
  drawTopBarLayer(dc, {
    angle1: angleOrigin - angleShiftLayer2,
    angle2: angleOrigin + angleShiftLayer2,
    arcR: r + paddingTop - 2 * dc.dpr,
    layerName: 'topBar.layer2' as WheelPaletteKeys,
  })
  drawTopBarLayer(dc, {
    angle1: angleOrigin - angleShift,
    angle2: angleOrigin + angleShift,
    arcR: r + 1 * dc.dpr,
    layerName: 'topBar.layer3' as WheelPaletteKeys,
  })
}

function drawTopBarTextSide(
  dc: WheelDrawContext,
  letters: string[],
  font: string,
  metrics: TopBarMetrics,
  direction: -1 | 1,
): void {
  const textPaddingX = 7
  const letterSpace = 6.5
  const orderedLetters = direction === 1 ? [...letters].reverse() : letters

  orderedLetters.forEach((letter, i) => {
    const letterRotateAngle = metrics.angleShift - textPaddingX - letterSpace * i
    const angle = dc.toRad(metrics.angleOrigin + direction * letterRotateAngle)
    const dx = dc.metrics.x + metrics.textRadius * Math.cos(angle)
    const dy = dc.metrics.y + metrics.textRadius * Math.sin(angle)

    drawTopBarLetter({
      dc,
      font,
      fillStyleText: metrics.fillStyleText,
      letter,
      dx,
      dy,
      letterRotateAngle: direction * letterRotateAngle,
    })
  })
}

function resetTopBarContext(ctx: CanvasRenderingContext2D): void {
  ctx.textAlign = 'start'
  ctx.textBaseline = 'alphabetic'
  ctx.shadowOffsetX = 0
  ctx.shadowOffsetY = 0
  ctx.shadowColor = '#000'
}

/** Draw the curved top bar with arc text on both sides */
export function drawTopBarHelper(
  dc: WheelDrawContext,
  topBarConfig: { textL: string; textR: string; font: string },
  getFont: (font: string) => { fs: number; font: string },
): void {
  const { ctx, getColor, metrics } = dc
  const topBarMetrics: TopBarMetrics = {
    angleOrigin: 270,
    angleShift: 47,
    textRadius: metrics.r,
    fillStyleText: getColor('topBar.fontFillStyle' as WheelPaletteKeys),
  }
  const font = getFont(topBarConfig.font).font
  const textSideL = topBarConfig.textL.toUpperCase().split('')
  const textSideR = topBarConfig.textR.toUpperCase().split('')

  drawTopBarLayers(dc, topBarMetrics)
  drawTopBarTextSide(dc, textSideL, font, topBarMetrics, -1)
  drawTopBarTextSide(dc, textSideR, font, topBarMetrics, 1)
  resetTopBarContext(ctx)
}

/** Draw decorative lights around the wheel border */
export function drawLightsHelper(dc: WheelDrawContext, lightsN: number, lightsAlpha: Record<number, number>): void {
  const { ctx, toRad, metrics, getGradient } = dc
  const { x, y, r } = metrics
  const { layer1W, layer2W, layer3W, lightsR } = metrics.border
  const borderW = layer1W + layer2W + layer3W

  Array.from({ length: lightsN }).forEach((_, i) => {
    const angle = toRad(360 / lightsN) * i
    const x0 = x + (r - borderW / 2) * Math.cos(angle)
    const y0 = y + (r - borderW / 2) * Math.sin(angle)
    const fillStyle = getGradient([x0, y0, lightsR, x0, y0, 0], 'lights')

    const lightR1 = lightsR * 4
    const lightR2 = lightsR * 5
    const rg1 = ctx.createRadialGradient(x0, y0, lightR1, x0, y0, 0)
    rg1.addColorStop(0, 'rgba(255,255,255,0)')
    rg1.addColorStop(1, 'rgba(255,255,255,0.85)')
    const rg2 = ctx.createRadialGradient(x0, y0, lightR2, x0, y0, 0)
    rg2.addColorStop(0, 'rgba(255,255,255,0)')
    rg2.addColorStop(1, 'rgba(255,255,255,0.65)')

    ctx.fillStyle = rg1
    ctx.globalAlpha = lightsAlpha[i] ?? 0
    ctx.beginPath()
    ctx.arc(x0, y0, lightR1, 0, 2 * Math.PI)
    ctx.fill()
    ctx.fillStyle = rg2
    ctx.arc(x0, y0, lightR2, 0, 2 * Math.PI)
    ctx.fill()

    // restore ctx
    ctx.globalAlpha = 1

    // static light
    ctx.fillStyle = fillStyle
    ctx.shadowColor = 'rgba(255,255,255,1)'
    ctx.shadowBlur = lightsR
    ctx.beginPath()
    ctx.arc(x0, y0, lightsR, 0, 2 * Math.PI)
    ctx.fill()
    // static shadow
    ctx.shadowColor = 'rgba(0,0,0,0.5)'
    ctx.shadowBlur = lightsR / 2
    ctx.shadowOffsetX = (-lightsR / 3) * Math.cos(angle)
    ctx.shadowOffsetY = (-lightsR / 3) * Math.sin(angle)
    ctx.fill()

    // restore ctx
    ctx.shadowColor = 'rgba(0,0,0,0)'
    ctx.shadowBlur = 0
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
  })
}

/** Draw the concentric border circles around the wheel */
export function drawBorderHelper(
  dc: WheelDrawContext,
  borderMetrics: { layer1W: number; layer2W: number; layer3W: number },
): void {
  const { ctx, toRad, metrics, getGradient } = dc
  const { x, y, r } = metrics
  const { layer1W, layer2W } = borderMetrics

  const getBorderGradient = (configKey: WheelPaletteKeys) => {
    const angle = 90
    return getGradient(
      [
        x - r * Math.cos(toRad(angle)),
        y - r * Math.sin(toRad(angle)),
        x + r * Math.cos(toRad(angle)),
        y + r * Math.sin(toRad(angle)),
      ],
      configKey,
    )
  }

  const drawFilledCircle = (circleR: number, fillStyle: CanvasFillStyle) => {
    ctx.beginPath()
    ctx.arc(x, y, circleR, 0, 2 * Math.PI)
    ctx.fillStyle = fillStyle
    ctx.fill()
  }

  let circleShift = 0
  drawFilledCircle(r, getBorderGradient('border.layer1'))
  circleShift += layer1W

  drawFilledCircle(r - circleShift, getBorderGradient('border.layer2'))
  circleShift += layer2W

  drawFilledCircle(r - circleShift, getBorderGradient('border.layer3'))
}

/** Parameters for segment style computation */
export interface SegmentStyleParams {
  x: number
  y: number
  r: number
  segmentsLength: number
  fillStyles: WheelPaletteFillStyle[]
  fillStylesSpecial: WheelPaletteFillStyle | undefined
  fontFillStyles: WheelPaletteColor[]
  fontStrokeStyles: WheelPaletteColor[] | undefined
  specialSegments: number[] | undefined
  getColor: (key: WheelPaletteKeys) => string
  getGradient: (params: CanvasLG | CanvasRG, key: WheelPaletteKeys) => WheelRenderedFillStyle
}

/** Compute background, fill, and stroke styles for a wheel segment */
export function getSegmentStyles(
  i: number,
  p: SegmentStyleParams,
): { bg: string | CanvasGradient; fillColor: string; strokeColor: string | undefined } {
  const bgKey = i % p.fillStyles.length

  // Ensure the last segment doesn't share a color with the first
  if (i === p.segmentsLength - 1 && bgKey === 0 && p.fillStyles.length > 2) {
    let bg = p.getGradient([p.x, p.y, p.x, p.y - p.r], `segment.fillStyles.${String((i - 2) % p.fillStyles.length)}`)
    const fillColor = p.getColor(`segment.fontFillStyles.${String(Math.abs((i - 2) % p.fontFillStyles.length))}`)
    const strokeColor =
      p.fontStrokeStyles != null
        ? p.getColor(`segment.fontStrokeStyles.${String(Math.abs((i - 2) % p.fontStrokeStyles.length))}`)
        : undefined

    if (p.specialSegments?.includes(i) && p.fillStylesSpecial != null) {
      bg = p.getGradient([p.x, p.y, p.x, p.y - p.r], 'segment.fillStyleSpecial')
    }

    return { bg, fillColor, strokeColor }
  }

  let bg = p.getGradient([p.x, p.y, p.x, p.y - p.r], `segment.fillStyles.${String(bgKey)}`)
  const fillColor = p.getColor(`segment.fontFillStyles.${String(i % p.fontFillStyles.length)}`)
  const strokeColor =
    p.fontStrokeStyles != null
      ? p.getColor(`segment.fontStrokeStyles.${String(i % p.fontStrokeStyles.length)}`)
      : undefined

  if (p.specialSegments?.includes(i) && p.fillStylesSpecial != null) {
    bg = p.getGradient([p.x, p.y, p.x, p.y - p.r], 'segment.fillStyleSpecial')
  }

  return { bg, fillColor, strokeColor }
}
