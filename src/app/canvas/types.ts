/**
 * Canvas Types - Ported from production @patrianna-ui-external/wheel-of-fortune
 */

// Canvas gradient parameter types
export type CanvasLG = Parameters<CanvasRenderingContext2D['createLinearGradient']>
export type CanvasRG = Parameters<CanvasRenderingContext2D['createRadialGradient']>
export type CanvasFillStyle = CanvasRenderingContext2D['fillStyle']

// Wheel palette gradient configuration
export type WheelPaletteGradient = Record<`variant${number}`, string> & {
  entries: {
    d: number | number[]
    c: Exclude<keyof WheelPaletteGradient, 'entries'>
  }[]
}

export type WheelPaletteColor = string
export type WheelPaletteFillStyle = WheelPaletteGradient | WheelPaletteColor

// Complete wheel color palette
export type WheelPalette = {
  rewardContent: WheelPaletteFillStyle
  segment: {
    fillStyles: WheelPaletteFillStyle[]
    strokeStyle: WheelPaletteColor
    fontFillStyles: WheelPaletteColor[]
    fontStrokeStyles?: WheelPaletteColor[]
    fillStyleSpecial?: WheelPaletteFillStyle
  }
  button: {
    layer1: WheelPaletteFillStyle
    layer2: WheelPaletteFillStyle
    fontFillStyle: WheelPaletteColor
    fontStrokeStyle?: WheelPaletteColor
  }
  border: {
    layer1: WheelPaletteFillStyle
    layer2: WheelPaletteFillStyle
    layer3: WheelPaletteFillStyle
  }
  lights: WheelPaletteFillStyle
  pointer: {
    layer1: WheelPaletteFillStyle
    layer2: WheelPaletteFillStyle
    layer3: WheelPaletteFillStyle
    layer4: WheelPaletteFillStyle
    layer5: WheelPaletteFillStyle
  }
  topBar?: {
    fontFillStyle: WheelPaletteColor
    layer1: WheelPaletteFillStyle
    layer2: WheelPaletteFillStyle
    layer3: WheelPaletteFillStyle
  }
  /** Used when wheel button is rendered as an image instead of canvas-drawn */
  buttonImage?: {
    shadowBlur?: number
  }
}

export type WheelPalettePartial = Partial<WheelPalette>

// Nested key path type for palette access
export type NestedKeys<T> = {
  [K in keyof T]: T[K] extends object ? (K & string) | `${K & string}.${NestedKeys<T[K]>}` : K & string
}[keyof T]

export type WheelPaletteKeys = Exclude<NestedKeys<WheelPalette>, undefined>

// Wheel text configuration
export type WheelConfigTextParams = {
  font: string
  letterSpacing?: number
  stroke?: number
  textlineWidth?: number
}

// Button configuration
export type WheelButtonConfig = {
  font: string
  text: string
  letterSpacing?: number
  textlineWidth?: number
  textVerticalScaleIndex?: number
  textVerticalAlignIndex?: number
  image?: HTMLImageElement
  /** Stroke width for button text */
  stroke?: number
}

// Complete wheel configuration
export type WheelConfig = {
  lights: number
  button?: Partial<WheelButtonConfig>
  content: WheelConfigTextParams
  topBar?: {
    textL: string
    textR: string
    font: string
  }
  pointer?: {
    image?: HTMLImageElement
  }
}

export type WheelConfigPartial = Partial<WheelConfig>

// Wheel segment data
export type WheelSegmentTextEntry = string
export type WheelSegmentImageEntry = { image: string; text?: string; fallbackText?: string }
export type WheelSegmentEntry = WheelSegmentTextEntry | WheelSegmentImageEntry

// Wheel initialization props
export type WheelProps = {
  node: HTMLCanvasElement
  data: {
    segments: WheelSegmentEntry[][]
    winIndex?: number
  }
  specialSegments?: number[]
  icons?: Record<
    string,
    {
      image: HTMLImageElement
      w?: number
      h?: number
    }
  >
  config?: WheelConfigPartial
  palette?: WheelPalettePartial
  scaleRatio?: number
}

// Interactive wheel handlers
export type WheelInteractiveHandlers = {
  getWinnerAsync?: () => Promise<number>
  onSpinStart?: () => void
  onAnimationEnd?: () => void
}

export type WithRequired<T, K extends keyof T> = Omit<T, K> & { [P in K]-?: T[P] }

export type WheelInteractivePropsWithCallback = WheelProps & WithRequired<WheelInteractiveHandlers, 'getWinnerAsync'>
export type WheelInteractivePropsWithIndex = WheelProps & {
  data: WithRequired<WheelProps['data'], 'winIndex'>
} & WheelInteractiveHandlers

export type WheelInteractiveProps = WheelInteractivePropsWithCallback | WheelInteractivePropsWithIndex

// Pointer component params
export type PointerParams = {
  ctx: CanvasRenderingContext2D
  metrics: {
    x: number
    y: number
    r1: number
    r2: number
    r3: number
    r4: number
    r5: number
    y1: number
    y2: number
    y3: number
    shift: number
  }
  palette: {
    fillStyleLayer1: CanvasFillStyle
    fillStyleLayer2: CanvasFillStyle
    fillStyleLayer3: CanvasFillStyle
    fillStyleLayer4: CanvasFillStyle
    fillStyleLayer5: CanvasFillStyle
  }
  imageConfig?: {
    image: HTMLImageElement
    x: number
    y: number
    w: number
    h: number
  }
}

// Button component params
export type WheelButtonParams = {
  ctx: CanvasRenderingContext2D
  config: WheelButtonConfig
  metrics: {
    x: number
    y: number
    outerR: number
    innerR: number
    imageR: number
  }
  palette: {
    layerOuterFillStyle: CanvasFillStyle
    layerInnerFillStyle: CanvasFillStyle
    textFillStyle: string
    textStrokeStyle?: string
  }
}

export type WheelButtonParamsPartial = Omit<WheelButtonParams, 'config'> & {
  config?: Partial<WheelButtonConfig>
}

export type ComputedButtonParams = {
  layerOuter: {
    fillStyle: CanvasFillStyle
    shadowBlur: number
    shadowOffsetX: number
    shadowOffsetY: number
    shadowColor: string
  }
  layerInner: {
    fillStyle: CanvasFillStyle
    shadowBlur: number
    shadowOffsetX: number
    shadowOffsetY: number
    shadowColor: string
    strokeStyle: string
    lineWidth: number
  }
  text: {
    font: string
    fontSize: number
    text: string
    letterSpacing: string
    fillStyle: string
    strokeStyle?: string
    lineWidth: number
    shadowColor: string
    shadowBlur: number
    shadowOffsetX: number
    shadowOffsetY: number
  }
  imageConfig?: {
    image: HTMLImageElement
    x: number
    y: number
    w: number
    h: number
  }
}
