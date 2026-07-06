/**
 * Pointer Component - Ported from production @patrianna-ui-external/wheel-of-fortune
 *
 * Draws the wheel pointer (triangle indicator at top).
 */

import Base from '../Base'
import type { PointerParams, CanvasFillStyle } from '../types'

export default class Pointer extends Base {
  private metrics: PointerParams['metrics']

  private palette: PointerParams['palette']

  private imageConfig?: PointerParams['imageConfig']

  constructor({ ctx, palette, metrics, imageConfig }: PointerParams) {
    // intentionally not passing props
    super()

    this.ctx = ctx
    this.metrics = metrics
    this.palette = palette
    this.imageConfig = imageConfig
  }

  private drawOuterLayer(rN: number, yN: number, fillStyle: CanvasFillStyle) {
    const { toRad } = Pointer.helpers

    const ctx = this.ctx
    const dpr = this.canvasParams.dpr

    const { x, y } = this.metrics

    ctx.beginPath()
    ctx.fillStyle = fillStyle
    ctx.moveTo(x - 0.5 * dpr, yN)
    ctx.lineTo(x + 0.5 * dpr, yN)
    ctx.lineTo(x + rN * Math.cos(toRad(35)), y + rN * Math.sin(toRad(35)))
    ctx.lineTo(x + rN * Math.cos(toRad(145)), y + rN * Math.sin(toRad(145)))
    ctx.closePath()
    ctx.fill()
    ctx.beginPath()
    ctx.arc(x, y, rN, 0, 2 * Math.PI)
    ctx.fill()
  }

  private drawInnerLayer(rN: number, fillStyle: CanvasFillStyle) {
    const ctx = this.ctx

    const { x, y } = this.metrics

    ctx.beginPath()
    ctx.fillStyle = fillStyle
    ctx.arc(x, y, rN, 0, 2 * Math.PI)
    ctx.fill()
  }

  public draw(pointerShift = 0) {
    const ctx = this.ctx

    const { r1, r2, r3, r4, r5, y1, y2, y3 } = this.metrics
    const { fillStyleLayer1, fillStyleLayer2, fillStyleLayer3, fillStyleLayer4, fillStyleLayer5 } = this.palette
    const imageConfig = this.imageConfig

    if (imageConfig) {
      this.ctx.drawImage(imageConfig.image, imageConfig.x, imageConfig.y, imageConfig.w, imageConfig.h)

      return
    }

    ctx.translate(0, pointerShift)
    this.drawOuterLayer(r1, y1, fillStyleLayer1)
    this.drawOuterLayer(r2, y2, fillStyleLayer2)
    this.drawOuterLayer(r3, y3, fillStyleLayer3)

    this.drawInnerLayer(r4, fillStyleLayer4)
    this.drawInnerLayer(r5, fillStyleLayer5)
    ctx.resetTransform()
  }
}
