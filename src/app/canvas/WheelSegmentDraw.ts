/**
 * WheelSegmentDraw - Ported from production @patrianna-ui-features/random-rewards
 *
 * Handles drawing text and icons within wheel segments with proper sizing and positioning.
 * Supports both text entries (string) and image entries ({ image, text?, fallbackText? }).
 */

import type { WheelProps, WheelSegmentEntry } from './types'
import { logger } from '@/shared/logger'

export default class WheelSegmentDraw {
  ['constructor']!: typeof WheelSegmentDraw

  ctx: CanvasRenderingContext2D
  dpr: number
  icons?: WheelProps['icons']

  params: Record<
    'x0' | 'y0' | 'radius' | 'yTLim' | 'yBLim' | 'yRLim' | 'angleRad' | 'txtSpaceRatio' | 'imgSpaceRatio',
    number
  > & { textStrokeWidth?: number }

  getFont: (fs: number) => string
  strokeOutline?: boolean

  static helpers = {
    toRad: (degrees: number) => (degrees * Math.PI) / 180,
  }

  constructor(props: {
    ctx: CanvasRenderingContext2D
    x0: number
    y0: number
    angle: number
    radius: number
    contentBox: {
      paddingBottom: number
      extraPaddingTop?: number
      extraPaddingBottom?: number
      txtSpaceRatio?: number
      imgSpaceRatio?: number
      textStrokeWidth?: number
    }
    icons?: WheelProps['icons']
    getFont: (fs: number) => string
    strokeOutline?: boolean
  }) {
    const { toRad } = WheelSegmentDraw.helpers
    const { ctx, icons, x0, y0, angle, radius, contentBox, getFont, strokeOutline } = props
    const dpr = window.devicePixelRatio

    this.ctx = ctx
    this.dpr = dpr
    this.icons = icons
    this.getFont = getFont
    this.strokeOutline = strokeOutline

    const { paddingBottom, extraPaddingTop, extraPaddingBottom, txtSpaceRatio, imgSpaceRatio, textStrokeWidth } = {
      // set defaults
      extraPaddingTop: 15 * dpr,
      extraPaddingBottom: 10 * dpr,
      txtSpaceRatio: 0.95,
      imgSpaceRatio: 1,
      ...contentBox,
    }

    const angleRad = toRad(angle / 2)
    /** top limitation of the grid */
    const yTLim = y0 - radius + extraPaddingTop
    /** bottom limitation of the grid */
    const yBLim = y0 - paddingBottom - extraPaddingBottom
    // 270deg refers on the (middle, top) point of our ○
    // yRLim - the limited [y] for the triangle part of segment
    const yRLim = y0 + radius * Math.sin(toRad(270 + angle / 2))

    this.params = {
      x0,
      y0,
      radius,
      yTLim,
      yBLim,
      yRLim,
      angleRad,
      txtSpaceRatio,
      imgSpaceRatio,
      textStrokeWidth,
    }
  }

  private calcMaxFontSize = (text: string, spaceX: number, _maxFs: number) => {
    let maxFs = _maxFs

    while (maxFs > 5) {
      this.ctx.font = this.getFont(maxFs)

      if (this.ctx.measureText(text).width < spaceX) {
        break
      }

      maxFs--
    }

    return maxFs
  }

  protected drawDebugGrid({ y, x1, x2, color }: Record<'y' | 'x1' | 'x2', number> & { color: string }) {
    const { x0 } = this.params

    const drawCircle = ({ _x, _y, _r, _color }: Record<'_x' | '_y' | '_r', number> & { _color: string }) => {
      this.ctx.save()
      this.ctx.beginPath()
      this.ctx.fillStyle = _color
      this.ctx.arc(_x, _y, _r, 0, 2 * Math.PI)
      this.ctx.fill()
      this.ctx.restore()
    }
    const drawLine = ({
      _x1,
      _y1,
      _x2,
      _y2,
      _color,
    }: Record<'_x1' | '_y1' | '_x2' | '_y2', number> & { _color: string }) => {
      this.ctx.save()
      this.ctx.strokeStyle = _color
      this.ctx.lineWidth = this.dpr
      this.ctx.beginPath()
      this.ctx.moveTo(_x1, _y1)
      this.ctx.lineTo(_x2, _y2)
      this.ctx.stroke()
      this.ctx.restore()
    }

    drawCircle({ _x: x0, _y: y, _r: this.dpr * 2, _color: '#fff' })

    drawCircle({ _x: x1, _y: y, _r: this.dpr * 2, _color: color })
    drawCircle({ _x: x2, _y: y, _r: this.dpr * 2, _color: color })

    drawLine({
      _x1: x1,
      _y1: y,
      _x2: x2,
      _y2: y,
      _color: color,
    })

    this.ctx.globalAlpha = 1
  }

  private getSegmentLineCoordinates(y: number) {
    const { x0, y0, radius, angleRad, yRLim } = this.params

    // extremum coordinates lied on the ○ in oculus of given segment
    const xC1 = x0 - Math.sqrt(radius ** 2 - (y - y0) ** 2)
    const xC2 = x0 + Math.sqrt(radius ** 2 - (y - y0) ** 2)

    // extremum coordinates lied on the legs of isosceles △ with the origin in (x0, y0)
    const xT1 = x0 - ((y0 - y) / Math.cos(angleRad)) * Math.sin(angleRad)
    const xT2 = x0 + ((y0 - y) / Math.cos(angleRad)) * Math.sin(angleRad)

    const x1 = yRLim < y ? xT1 : xC1
    const x2 = yRLim < y ? xT2 : xC2

    return {
      x1,
      x2,
    }
  }

  private getImageWidth(image: HTMLImageElement, rowHeight: number, imgSpaceRatio: number, availableWidth: number) {
    if (!image.width || !image.height) {
      return 0
    }

    const aspect = image.width / image.height
    const imageWidth = rowHeight * aspect * imgSpaceRatio

    if (imageWidth > availableWidth) {
      return availableWidth
    }

    return imageWidth
  }

  private drawImage(
    image: HTMLImageElement,
    x0: number,
    yT: number,
    rowHeight: number,
    imgSpaceRatio: number,
    availableWidth: number,
    withText?: boolean,
  ): boolean {
    try {
      if (!image.width || !image.height) {
        return false
      }

      const dh = rowHeight
      const dy = yT
      const dw = this.getImageWidth(image, rowHeight, imgSpaceRatio, availableWidth)

      const dx = withText ? x0 - (dw + availableWidth * 0.1) : x0 - dw / 2

      this.ctx.drawImage(image, dx, dy, dw, dh)

      return true
    } catch (error) {
      logger.warn('Failed to draw image:', error)

      return false
    }
  }

  private drawText(
    text: string,
    x0: number,
    yT: number,
    rowHeight: number,
    availableWidth: number,
    txtSpaceRatio: number,
    textStrokeWidth?: number,
  ) {
    const maxFs = this.calcMaxFontSize(text, availableWidth * txtSpaceRatio, rowHeight)

    this.ctx.font = this.getFont(maxFs)

    if (textStrokeWidth != null && textStrokeWidth > 0) {
      if (this.strokeOutline) {
        // Draw stroke as outside-only outline by drawing in 4 cardinal directions
        const offset = textStrokeWidth
        const offsets: [number, number][] = [
          [0, -offset],
          [0, offset],
          [-offset, 0],
          [offset, 0],
        ]

        offsets.forEach(([dx, dy]) => {
          this.ctx.strokeText(text, x0 + dx, yT + dy)
        })

        // Draw fill on top
        this.ctx.fillText(text, x0, yT)
      } else {
        // Original logic: Draw fill first, then stroke
        this.ctx.fillText(text, x0, yT)
        this.ctx.strokeText(text, x0, yT)
      }
    } else {
      // No stroke, just fill
      this.ctx.fillText(text, x0, yT)
    }
  }

  private getRowLayout(index: number, rowHeight: number) {
    const { yTLim } = this.params
    const yT = yTLim + rowHeight * index
    const yM = yT + rowHeight * 0.5
    const yB = yM + rowHeight * 0.5
    const { x1: x1T, x2: x2T } = this.getSegmentLineCoordinates(yT)
    const { x1: x1M, x2: x2M } = this.getSegmentLineCoordinates(yM)
    const { x1: x1B, x2: x2B } = this.getSegmentLineCoordinates(yB)

    return {
      yT,
      availableWidth: Math.min(x2T - x1T, x2M - x1M, x2B - x1B),
    }
  }

  private drawImageEntry(
    entry: Extract<WheelSegmentEntry, { image: string }>,
    yT: number,
    rowHeight: number,
    availableWidth: number,
  ): void {
    const { x0, imgSpaceRatio, txtSpaceRatio, textStrokeWidth } = this.params
    const { image, text, fallbackText } = entry
    const targetImage = this.icons?.[image]?.image

    if (targetImage && text) {
      this.drawImage(targetImage, x0, yT, rowHeight, imgSpaceRatio * 0.8, availableWidth / 2, true)
      this.drawText(
        text,
        x0 + availableWidth * 0.2,
        yT,
        rowHeight,
        availableWidth * 0.5,
        txtSpaceRatio,
        textStrokeWidth,
      )
      return
    }

    if (targetImage) {
      this.drawImage(targetImage, x0, yT, rowHeight, imgSpaceRatio, availableWidth)
      return
    }

    this.drawText(text || fallbackText || image, x0, yT, rowHeight, availableWidth, txtSpaceRatio, textStrokeWidth)
  }

  private drawTextEntry(textLine: string, yT: number, rowHeight: number, availableWidth: number): void {
    const { x0, imgSpaceRatio, txtSpaceRatio, textStrokeWidth } = this.params
    const mappedImage = this.icons?.[textLine]?.image

    if (mappedImage && this.drawImage(mappedImage, x0, yT, rowHeight, imgSpaceRatio, availableWidth)) {
      return
    }

    this.drawText(textLine, x0, yT, rowHeight, availableWidth, txtSpaceRatio, textStrokeWidth)
  }

  private drawSegmentEntry(entry: WheelSegmentEntry, index: number, rowHeight: number): void {
    const { yT, availableWidth } = this.getRowLayout(index, rowHeight)

    if (typeof entry === 'object' && 'image' in entry) {
      this.drawImageEntry(entry, yT, rowHeight, availableWidth)
      return
    }

    if (typeof entry === 'string') {
      this.drawTextEntry(entry, yT, rowHeight, availableWidth)
    }
  }

  /**
   * Draw segment content - handles both text entries (string) and image entries
   * Production format: WheelSegmentEntry[]
   */
  public draw(segment: WheelSegmentEntry[]) {
    const { yTLim, yBLim } = this.params
    const rowsLen = segment.length === 1 ? 2 : segment.length
    const rowHeight = (yBLim - yTLim) / rowsLen

    segment.forEach((entry, i) => {
      this.drawSegmentEntry(entry, i, rowHeight)
    })
  }
}
