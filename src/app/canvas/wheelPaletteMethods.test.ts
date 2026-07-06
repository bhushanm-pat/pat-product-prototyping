import { afterEach, describe, expect, it, vi } from 'vitest'
import { createWheelPaletteMethods } from '@/app/canvas/wheelPaletteUtils'
import type { WheelPalette, WheelPaletteGradient, WheelPaletteKeys } from '@/app/canvas/types'

function createGradientConfig(variant1: string, variant2: string): WheelPaletteGradient {
  return {
    variant1,
    variant2,
    entries: [
      { c: 'variant1', d: [0, 0.5] },
      { c: 'variant2', d: 1 },
    ],
  }
}

function createPalette(): WheelPalette {
  const linearLayer = createGradientConfig('linear-start', 'linear-end')
  const radialLayer = createGradientConfig('radial-start', 'radial-end')

  return {
    rewardContent: 'reward-fill',
    segment: {
      fillStyles: [linearLayer, 'segment-fill'],
      strokeStyle: 'segment-stroke',
      fontFillStyles: ['segment-font'],
      fontStrokeStyles: ['segment-font-stroke'],
      fillStyleSpecial: 'segment-special',
    },
    button: {
      layer1: linearLayer,
      layer2: 'button-layer-2',
      fontFillStyle: 'button-font-fill',
      fontStrokeStyle: 'button-font-stroke',
    },
    border: {
      layer1: 'border-layer-1',
      layer2: 'border-layer-2',
      layer3: 'border-layer-3',
    },
    lights: radialLayer,
    pointer: {
      layer1: 'pointer-layer-1',
      layer2: 'pointer-layer-2',
      layer3: 'pointer-layer-3',
      layer4: 'pointer-layer-4',
      layer5: 'pointer-layer-5',
    },
  }
}

function createGradientHarness() {
  const addColorStop = vi.fn()

  return {
    gradient: { addColorStop } as unknown as CanvasGradient,
    addColorStop,
  }
}

function createCanvasContextHarness(
  params: {
    linearGradient?: CanvasGradient
    radialGradient?: CanvasGradient
    throwOnLinearGradient?: boolean
  } = {},
) {
  const fallbackLinearGradient = createGradientHarness().gradient
  const fallbackRadialGradient = createGradientHarness().gradient
  const createLinearGradient = vi.fn(() => {
    if (params.throwOnLinearGradient === true) {
      throw new Error('linear gradient failed')
    }

    return params.linearGradient ?? fallbackLinearGradient
  })
  const createRadialGradient = vi.fn(() => {
    return params.radialGradient ?? fallbackRadialGradient
  })

  return {
    ctx: {
      createLinearGradient,
      createRadialGradient,
    } as unknown as CanvasRenderingContext2D,
    createLinearGradient,
    createRadialGradient,
  }
}

describe('createWheelPaletteMethods', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('resolves nested palette entries and returns the red fallback for invalid entries', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const { ctx } = createCanvasContextHarness()
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getPaletteEntry('button.layer1')).toEqual(palette.button.layer1)
    expect(methods.getColor('button.fontFillStyle')).toBe('button-font-fill')
    expect(methods.getColor('button.layer1')).toBe('#f00')
    expect(methods.getPaletteEntry('button.missing' as WheelPaletteKeys)).toBe('#f00')
    expect(methods.getPaletteEntry('button')).toBe('#f00')
  })

  it('applies gradient stops for scalar and array positions', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const { ctx } = createCanvasContextHarness()
    const methods = createWheelPaletteMethods({ palette, ctx, logger })
    const gradientHarness = createGradientHarness()

    methods.addGradientColors(gradientHarness.gradient, createGradientConfig('array-start', 'scalar-end'))

    expect(gradientHarness.addColorStop.mock.calls).toEqual([
      [0, 'array-start'],
      [0.5, 'array-start'],
      [1, 'scalar-end'],
    ])
  })

  it('creates linear and radial gradients based on coordinate tuple length', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const linearGradient = createGradientHarness()
    const radialGradient = createGradientHarness()
    const { ctx, createLinearGradient, createRadialGradient } = createCanvasContextHarness({
      linearGradient: linearGradient.gradient,
      radialGradient: radialGradient.gradient,
    })
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getGradient([1, 2, 3, 4], 'button.layer1')).toBe(linearGradient.gradient)
    expect(methods.getGradient([5, 6, 7, 8, 9, 10], 'lights')).toBe(radialGradient.gradient)

    expect(createLinearGradient.mock.calls).toEqual([[1, 2, 3, 4]])
    expect(createRadialGradient.mock.calls).toEqual([[5, 6, 7, 8, 9, 10]])
    expect(linearGradient.addColorStop.mock.calls).toEqual([
      [0, 'linear-start'],
      [0.5, 'linear-start'],
      [1, 'linear-end'],
    ])
    expect(radialGradient.addColorStop.mock.calls).toEqual([
      [0, 'radial-start'],
      [0.5, 'radial-start'],
      [1, 'radial-end'],
    ])
  })

  it('returns string fill styles without creating a canvas gradient', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const { ctx, createLinearGradient, createRadialGradient } = createCanvasContextHarness()
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getGradient([1, 2, 3, 4], 'rewardContent')).toBe('reward-fill')
    expect(createLinearGradient.mock.calls).toEqual([])
    expect(createRadialGradient.mock.calls).toEqual([])
  })

  it('falls back to red without logging when nested palette lookup misses', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const { ctx, createLinearGradient, createRadialGradient } = createCanvasContextHarness()
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getGradient([1, 2, 3, 4], 'pointer.missing' as WheelPaletteKeys)).toBe('#f00')
    expect(createLinearGradient.mock.calls).toEqual([])
    expect(createRadialGradient.mock.calls).toEqual([])
    expect(logger.error.mock.calls).toEqual([])
  })

  it('logs invalid gradient configs and returns transparent when gradient creation fails', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const { ctx } = createCanvasContextHarness({ throwOnLinearGradient: true })
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getGradient([1, 2, 3, 4], 'button.layer1')).toBe('transparent')
    expect(logger.error.mock.calls).toEqual([
      ["The key button.layer1 is invalid, it doesn't refers to the valid config"],
    ])
  })

  it('logs invalid gradient configs and returns transparent when stop application fails', () => {
    const palette = createPalette()
    const logger = { error: vi.fn() }
    const gradientHarness = createGradientHarness()
    gradientHarness.addColorStop.mockImplementation(() => {
      throw new Error('stop failed')
    })
    const { ctx } = createCanvasContextHarness({ linearGradient: gradientHarness.gradient })
    const methods = createWheelPaletteMethods({ palette, ctx, logger })

    expect(methods.getGradient([1, 2, 3, 4], 'button.layer1')).toBe('transparent')
    expect(logger.error.mock.calls).toEqual([
      ["The key button.layer1 is invalid, it doesn't refers to the valid config"],
    ])
  })
})
