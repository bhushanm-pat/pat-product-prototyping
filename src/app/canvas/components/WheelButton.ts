/**
 * WheelButton Component - Ported from production @patrianna-ui-external/wheel-of-fortune
 *
 * Draws the center "SPIN" button on the wheel.
 */

import Base from '../Base'
import type { WheelButtonParamsPartial, ComputedButtonParams, CanvasFillStyle } from '../types'

// Default button configuration - matches production default.json
const defaultConfig = {
  font: '700 20px Roboto, sans-serif',
  text: 'SPIN',
  letterSpacing: 1,
  textlineWidth: 0,
  textVerticalScaleIndex: 1,
  textVerticalAlignIndex: 1.2,
}

const defaultPalette = {
  layerOuterFillStyle: '#EFB83D',
  layerInnerFillStyle: '#D806B0',
  textFillStyle: '#fff',
  textStrokeStyle: undefined,
}

export default class WheelButton extends Base {
  private config: typeof defaultConfig & { image?: HTMLImageElement }

  private metrics: WheelButtonParamsPartial['metrics']

  private palette: {
    layerOuterFillStyle: CanvasFillStyle
    layerInnerFillStyle: CanvasFillStyle
    textFillStyle: string
    textStrokeStyle?: string
  }

  private computedButtonParams!: ComputedButtonParams

  constructor(params: WheelButtonParamsPartial) {
    // intentionally not passing props
    super()

    this.ctx = params.ctx
    this.config = { ...defaultConfig, ...params.config }
    this.metrics = params.metrics
    this.palette = { ...defaultPalette, ...params.palette }

    this.computeButtonParams()
  }

  private computeButtonParams() {
    const getFontConfig = WheelButton.helpers.getFontConfig.bind(WheelButton.helpers)

    const dpr = window.devicePixelRatio

    const { layerOuterFillStyle, layerInnerFillStyle, textFillStyle, textStrokeStyle } = this.palette
    const { font, text, textlineWidth, image } = this.config

    const fontConfig = getFontConfig(font)
    const letterSpacing = this.config.letterSpacing ? this.config.letterSpacing * dpr : 0

    let imageConfig: ComputedButtonParams['imageConfig']
    if (image?.width != null && image.width > 0) {
      const aspectRatio = image.width / image.height
      const maxSize = this.metrics.imageR * 2

      const [w, h] = aspectRatio >= 1 ? [maxSize, maxSize / aspectRatio] : [maxSize / aspectRatio, maxSize]

      imageConfig = {
        image,
        x: this.metrics.x - w / 2,
        y: this.metrics.y - h / 2,
        w,
        h,
      }
    }

    this.computedButtonParams = {
      layerOuter: {
        fillStyle: layerOuterFillStyle,
        shadowBlur: 3 * dpr,
        shadowOffsetX: -2 * dpr,
        shadowOffsetY: 4 * dpr,
        shadowColor: 'rgba(0,0,0,.4)',
      },

      layerInner: {
        fillStyle: layerInnerFillStyle,
        shadowBlur: 3 * dpr,
        shadowOffsetX: 0,
        shadowOffsetY: 0,
        shadowColor: 'rgba(0,0,0,.4)',
        strokeStyle: 'rgba(0,0,0,.1)',
        lineWidth: dpr,
      },

      text: {
        font: fontConfig.font,
        fontSize: fontConfig.fs,
        text: text.toUpperCase(),
        letterSpacing: `${String(letterSpacing)}px`,
        fillStyle: textFillStyle,
        strokeStyle: textStrokeStyle,
        lineWidth: textlineWidth * dpr,
        shadowColor: 'rgba(0,0,0,.2)',
        shadowBlur: 2 * dpr,
        shadowOffsetX: dpr,
        shadowOffsetY: 3 * dpr,
      },

      imageConfig,
    }
  }

  public draw(fadeProgress = 0) {
    const ctx = this.ctx

    const { x, y, outerR, innerR } = this.metrics
    const { textlineWidth, textVerticalScaleIndex, textVerticalAlignIndex } = this.config
    const { layerOuter, layerInner, text: textConfig, imageConfig } = this.computedButtonParams

    if (imageConfig) {
      ctx.shadowColor = '#000'
      ctx.shadowBlur = imageConfig.w / 3
      this.ctx.drawImage(imageConfig.image, imageConfig.x, imageConfig.y, imageConfig.w, imageConfig.h)
      ctx.shadowBlur = 0
      ctx.shadowColor = '#000'

      return
    }

    // outer circle
    ctx.fillStyle = layerOuter.fillStyle
    ctx.shadowColor = layerOuter.shadowColor
    ctx.shadowBlur = layerOuter.shadowBlur
    ctx.shadowOffsetX = layerOuter.shadowOffsetX
    ctx.shadowOffsetY = layerOuter.shadowOffsetY

    ctx.beginPath()
    ctx.arc(x, y, outerR, 0, 2 * Math.PI)
    ctx.fill()

    // inner circle
    ctx.fillStyle = layerInner.fillStyle
    ctx.shadowColor = layerInner.shadowColor
    ctx.shadowBlur = layerInner.shadowBlur
    ctx.shadowOffsetX = layerInner.shadowOffsetX
    ctx.shadowOffsetY = layerInner.shadowOffsetY
    ctx.strokeStyle = layerInner.strokeStyle
    ctx.lineWidth = layerInner.lineWidth
    ctx.beginPath()
    ctx.arc(x, y, innerR, 0, 2 * Math.PI)
    ctx.fill()
    ctx.stroke()
    // restore ctx
    ctx.lineWidth = 0
    ctx.shadowBlur = 0
    ctx.shadowColor = '#000'
    ctx.strokeStyle = '#000'

    // text content
    ctx.translate(x, y)
    ctx.scale(1, textVerticalScaleIndex)
    ctx.translate(-x, -y + textConfig.fontSize * 0.5 * textVerticalAlignIndex)
    ctx.font = textConfig.font
    ctx.letterSpacing = textConfig.letterSpacing
    ctx.textAlign = 'center'
    ctx.textBaseline = 'bottom'
    ctx.fillStyle = textConfig.fillStyle
    ctx.strokeStyle = textConfig.strokeStyle || '#000'
    ctx.lineWidth = textConfig.lineWidth
    ctx.shadowColor = textConfig.shadowColor
    ctx.shadowBlur = textConfig.shadowBlur
    ctx.shadowOffsetX = textConfig.shadowOffsetX
    ctx.shadowOffsetY = textConfig.shadowOffsetY
    ctx.fillText(textConfig.text, x, y)
    // reset shadow needs to be before strokeText() to avoid overlapping
    ctx.shadowBlur = 0
    ctx.shadowColor = '#000'
    ctx.shadowOffsetX = 0
    ctx.shadowOffsetY = 0
    if (textlineWidth) {
      ctx.strokeText(textConfig.text, x, y)
    }
    ctx.resetTransform()
    // restore ctx
    ctx.letterSpacing = '0px'
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'
    ctx.fillStyle = '#000'
    ctx.strokeStyle = '#000'

    // fading
    if (fadeProgress) {
      ctx.fillStyle = `rgba(0,0,0,${String(0.4 * fadeProgress)})`
      ctx.beginPath()
      ctx.arc(x, y, outerR, 0, 2 * Math.PI)
      ctx.fill()
    }
  }
}
