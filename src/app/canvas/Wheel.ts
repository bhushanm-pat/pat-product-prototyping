/**
 * Wheel Canvas Class - Ported 100% from production @patrianna-ui-external/wheel-of-fortune
 *
 * Core canvas wheel renderer. Draws segments, border, lights, pointer, and button.
 */

import Base from './Base'
import Pointer from './components/Pointer'
import WheelButton from './components/WheelButton'
import defaultPalette from './defaultPalette.json'
import type { WheelConfig, WheelPalette, WheelProps, WheelSegmentEntry } from './types'
import WheelSegmentDraw from './WheelSegmentDraw'
import { must } from '@/shared/utils/guards'
import {
  drawBorderHelper,
  drawLightsHelper,
  drawTopBarHelper,
  getSegmentStyles,
  type WheelDrawContext,
} from './wheelDrawHelpers'
import { buildWheelMetrics, createWheelMetrics, type WheelMetrics } from './wheelMetrics'
import { createWheelPaletteMethods, type WheelPaletteMethods } from '@/app/canvas/wheelPaletteUtils'
import { logger } from '@/shared/logger'

export default class Wheel extends Base {
  config: WheelConfig = {
    lights: 16,
    content: {
      font: '700 28px Roboto, sans-serif',
    },
  }

  contentData!: WheelProps['data']

  specialSegments?: number[]

  metrics: WheelMetrics = createWheelMetrics()

  palette!: WheelPalette

  // Scale ratio for the wheel (used to scale padding values correctly)
  protected scaleRatio = 1

  private paletteMethods!: WheelPaletteMethods

  private getFont(_font: string, _fs?: number) {
    let fs = 0
    const font = _font.replace(/\d+(\.\d+)?(?=px)/, (match) => {
      const computed = +match * this.canvasParams.dpr
      fs = _fs ?? (Number.isFinite(computed) ? computed : 0)

      return String(fs)
    })

    return {
      fs,
      font,
    }
  }

  private drawSegmentContent!: (props: {
    index: number
    segmentData: WheelSegmentEntry[]
    filter: string
    fillColor: string
    strokeColor?: string
  }) => void
  private setDrawSegmentContent({ icons }: { icons: WheelProps['icons'] }) {
    const ctx = this.ctx
    const dpr = this.canvasParams.dpr
    const { x, y } = this.metrics
    const { r } = this.metrics.content
    const buttonR = this.metrics.button.outerR
    const { segments } = this.contentData
    const contentConfig = this.config.content
    const letterSpacing = contentConfig.letterSpacing != null ? contentConfig.letterSpacing * dpr : 0
    const textStrokeWidth = contentConfig.stroke != null ? contentConfig.stroke * dpr : 0

    const angle = 360 / segments.length

    const getFont = (_fs: number) => {
      return this.getFont(contentConfig.font, _fs)
    }

    // Scale the extra padding values to match the scaled metrics
    const scaledDpr = dpr * this.scaleRatio
    const extraPaddingTop = 15 * scaledDpr
    const extraPaddingBottom = 10 * scaledDpr

    const wheelSegmentDraw = new WheelSegmentDraw({
      ctx,
      x0: x,
      y0: y,
      angle,
      radius: r,
      contentBox: {
        paddingBottom: buttonR,
        textStrokeWidth,
        extraPaddingTop,
        extraPaddingBottom,
      },
      icons,
      getFont: (fs: number) => getFont(fs).font,
    })

    this.drawSegmentContent = ({ segmentData, filter, fillColor, strokeColor }) => {
      ctx.filter = filter
      ctx.fillStyle = fillColor
      if (textStrokeWidth && strokeColor) {
        ctx.strokeStyle = strokeColor
        ctx.lineWidth = textStrokeWidth
      }
      ctx.letterSpacing = `${String(letterSpacing)}px`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'

      wheelSegmentDraw.draw(segmentData)

      // restore ctx
      ctx.filter = 'none'
      ctx.lineWidth = 1
      ctx.strokeStyle = '#000'
      ctx.letterSpacing = '0px'
      ctx.textAlign = 'start'
      ctx.textBaseline = 'alphabetic'
    }
  }

  protected drawButton!: (fadeProgress?: number) => void
  private setDrawButton() {
    const { toRad } = Wheel.helpers

    const { getGradient, getColor } = this.paletteMethods
    const { x, y, button: buttonMetrics } = this.metrics
    const { outerR, innerR } = this.metrics.button

    const lgOuterAngleRad = toRad(55)
    const layerOuterFillStyle = getGradient(
      [
        x - outerR * Math.cos(lgOuterAngleRad),
        y - outerR * Math.sin(lgOuterAngleRad),
        x + outerR * Math.cos(lgOuterAngleRad),
        y + outerR * Math.sin(lgOuterAngleRad),
      ],
      'button.layer1',
    )
    const lgInnerAngleRad = toRad(55)
    const layerInnerFillStyle = getGradient(
      [
        x - innerR * Math.cos(lgInnerAngleRad),
        y - innerR * Math.sin(lgInnerAngleRad),
        x + innerR * Math.cos(lgInnerAngleRad),
        y + innerR * Math.sin(lgInnerAngleRad),
      ],
      'button.layer2',
    )

    const textFillStyle = getColor('button.fontFillStyle')
    const textStrokeStyle = getColor('button.fontStrokeStyle')

    const wheelButton = new WheelButton({
      ctx: this.ctx,
      config: this.config.button,
      metrics: {
        x,
        y,
        ...buttonMetrics,
      },
      palette: {
        layerOuterFillStyle,
        layerInnerFillStyle,
        textFillStyle,
        textStrokeStyle,
      },
    })

    this.drawButton = wheelButton.draw.bind(wheelButton)
  }

  protected drawTopBar() {
    const dc: WheelDrawContext = {
      ctx: this.ctx,
      dpr: this.canvasParams.dpr,
      toRad: Wheel.helpers.toRad,
      metrics: this.metrics,
      getGradient: this.paletteMethods.getGradient,
      getColor: this.paletteMethods.getColor,
    }
    drawTopBarHelper(dc, must(this.config.topBar), (f) => this.getFont(f))
  }

  protected drawBorder() {
    const dc: WheelDrawContext = {
      ctx: this.ctx,
      dpr: this.canvasParams.dpr,
      toRad: Wheel.helpers.toRad,
      metrics: this.metrics,
      getGradient: this.paletteMethods.getGradient,
      getColor: this.paletteMethods.getColor,
    }
    drawBorderHelper(dc, this.metrics.border)
  }

  protected drawContent(params = { rotationAngle: 0, fadeProgress: 0 }) {
    const { toRad, isSafari } = Wheel.helpers
    const ctx = this.ctx
    const dpr = this.canvasParams.dpr
    const { x, y } = this.metrics
    const { r } = this.metrics.content
    const { segments, winIndex } = this.contentData
    const { getColor, getGradient } = this.paletteMethods
    const borderColor = getColor('segment.strokeStyle')
    const borderWidth = this.metrics.border.layer3W
    const angle = 360 / segments.length
    const segmentAngleL = toRad(270 - angle / 2)
    const segmentAngleR = toRad(270 + angle / 2)
    const fadeAlpha = isSafari() ? 0.6 : 0.4
    const isButtonImage = this.config.button?.image

    const segStyleParams = {
      x,
      y,
      r,
      segmentsLength: segments.length,
      fillStyles: this.palette.segment.fillStyles,
      fillStylesSpecial: this.palette.segment.fillStyleSpecial,
      fontFillStyles: this.palette.segment.fontFillStyles,
      fontStrokeStyles: this.palette.segment.fontStrokeStyles,
      specialSegments: this.specialSegments,
      getColor,
      getGradient,
    }

    segments.forEach((segment, i) => {
      const isBlurred = params.fadeProgress > 0 && i !== winIndex
      const rotationAngle = toRad(angle * i) + toRad(params.rotationAngle)
      const filter = isBlurred ? `blur(${String(1.5 * dpr * params.fadeProgress)}px)` : 'none'
      const { bg, fillColor, strokeColor } = getSegmentStyles(i, segStyleParams)

      ctx.translate(x, y)
      ctx.rotate(rotationAngle)
      ctx.translate(-x, -y)
      // segment layer
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.arc(x, y, r, segmentAngleL, segmentAngleR)
      ctx.lineTo(x, y)
      ctx.fillStyle = bg
      ctx.fill()

      // segment borders
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + r * Math.cos(segmentAngleL), y + r * Math.sin(segmentAngleL))
      ctx.moveTo(x, y)
      ctx.lineTo(x + r * Math.cos(segmentAngleR), y + r * Math.sin(segmentAngleR))
      ctx.strokeStyle = borderColor
      ctx.lineWidth = borderWidth
      ctx.stroke()

      this.drawSegmentContent({
        index: i,
        segmentData: segment,
        filter,
        fillColor,
        strokeColor,
      })

      // reset segment transform
      ctx.resetTransform()

      // fading
      // separated because of the Chrome layering defect
      if (isBlurred && !isButtonImage) {
        ctx.translate(x, y)
        ctx.rotate(rotationAngle)
        ctx.translate(-x, -y)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.arc(x, y, r, segmentAngleL, segmentAngleR)
        ctx.lineTo(x, y)
        ctx.fillStyle = `rgba(0,0,0,${String(fadeAlpha * params.fadeProgress)})`
        ctx.fill()
        ctx.resetTransform()
      }
    })
  }

  protected drawLights(lightsAlpha: Record<number, number> = {}) {
    const dc: WheelDrawContext = {
      ctx: this.ctx,
      dpr: this.canvasParams.dpr,
      toRad: Wheel.helpers.toRad,
      metrics: this.metrics,
      getGradient: this.paletteMethods.getGradient,
      getColor: this.paletteMethods.getColor,
    }
    drawLightsHelper(dc, this.config.lights, lightsAlpha)
  }

  protected drawPointer!: (pointerShift?: number) => void
  private setDrawPointer({ icons }: { icons: WheelProps['icons'] }) {
    const { getGradient } = this.paletteMethods
    const { x: x0, y: y0 } = this.metrics
    const { x, y, r1, r2, r3, r4, r5, y1, y2, y3, imageH, imageYShift } = this.metrics.pointer

    let imageConfig:
      | {
          image: HTMLImageElement
          x: number
          y: number
          w: number
          h: number
        }
      | undefined

    if (icons?.['pointer']?.image.width != null && icons['pointer'].image.width > 0) {
      const image = icons['pointer'].image
      const aspectRatio = image.width / image.height
      const imageW = aspectRatio * imageH

      imageConfig = {
        image,
        x: x0 - imageW / 2,
        y: y0 - imageH - imageYShift,
        w: imageW,
        h: imageH,
      }
    }

    const pointer = new Pointer({
      ctx: this.ctx,
      metrics: this.metrics.pointer,
      palette: {
        fillStyleLayer1: getGradient([x, y - r1, x, y1], 'pointer.layer1'),
        fillStyleLayer2: getGradient([x, r1 - r2, x, y2], 'pointer.layer2'),
        fillStyleLayer3: getGradient([x - r3, r2 - r3, x + r2, y3], 'pointer.layer3'),
        fillStyleLayer4: getGradient([x, y - r4, x, y + r4], 'pointer.layer4'),
        fillStyleLayer5: getGradient([x, y - r5, x, y + r5], 'pointer.layer5'),
      },
      imageConfig,
    })

    this.drawPointer = pointer.draw.bind(pointer)
  }

  protected drawRewardContent() {
    const ctx = this.ctx
    const dpr = this.canvasParams.dpr
    const { x, y, r } = this.metrics
    const { w: borderW } = this.metrics.border
    const { getGradient } = this.paletteMethods

    const layerX = 0
    const layerY = y - this.metrics.button.outerR
    const layerH = this.metrics.button.outerR + r
    const layerW = r * 2

    ctx.save()
    ctx.beginPath()
    ctx.arc(x, y, r - borderW + dpr, 0, 2 * Math.PI)
    ctx.clip()

    ctx.beginPath()
    ctx.fillStyle = getGradient([layerX, layerY, layerX, layerY + layerH], 'rewardContent')
    ctx.rect(layerX, layerY, layerW, layerH)
    ctx.fill()
    ctx.restore()
  }

  draw() {
    this.ctx.clearRect(0, 0, this.canvasParams.w, this.canvasParams.h)
    // the [this.drawSomething] order matters
    if (this.config.topBar) {
      this.drawTopBar()
    }
    this.drawBorder()
    this.drawContent()
    this.drawLights()
    this.drawPointer()
    this.drawButton()
  }

  public init({ scaleRatio = 1, ...props }: WheelProps) {
    this.setCanvasParams(props.node)
    this.scaleRatio = scaleRatio
    this.metrics = buildWheelMetrics({
      canvasWidth: this.canvasParams.w,
      canvasHeight: this.canvasParams.h,
      dpr: this.canvasParams.dpr,
      scaleRatio,
    })

    this.contentData = props.data
    this.palette = {
      ...(defaultPalette as WheelPalette),
      ...props.palette,
    }
    this.paletteMethods = createWheelPaletteMethods({
      palette: this.palette,
      ctx: this.ctx,
      logger,
    })
    this.config = {
      ...this.config,
      ...props.config,
      button: {
        ...props.config?.button,
        ...(props.icons?.['button'] && {
          image: props.icons['button'].image,
        }),
      },
      content: {
        ...this.config.content,
        ...props.config?.content,
      },
    }
    this.specialSegments = props.specialSegments

    this.setDrawSegmentContent({ icons: props.icons })
    this.setDrawButton()
    this.setDrawPointer({ icons: props.icons })
  }
}
