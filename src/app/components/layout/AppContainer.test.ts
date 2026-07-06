import { describe, expect, it } from 'vitest'
import { calculateViewportDimensions } from './appViewportSizing'

describe('calculateViewportDimensions', () => {
  it('fits fixed-width mobile frames to the viewport below the selected phone height', () => {
    const dimensions = calculateViewportDimensions({ fixedWidth: 375, maxHeight: 852 }, 1280, 628)

    expect(dimensions).toEqual({ width: 375, height: 628, scale: 1 })
  })

  it('uses the selected phone height as fixed-width max-height when the harness is taller', () => {
    const dimensions = calculateViewportDimensions({ fixedWidth: 375, maxHeight: 852 }, 1280, 960)

    expect(dimensions).toEqual({ width: 375, height: 852, scale: 1 })
  })

  it('allows fixed-width mobile frames to overflow only below the usable minimum height', () => {
    const dimensions = calculateViewportDimensions({ fixedWidth: 375, maxHeight: 852 }, 1280, 420)

    expect(dimensions).toEqual({ width: 375, height: 528, scale: 1 })
  })

  it('fits selected phone device frames to available viewport height', () => {
    const dimensions = calculateViewportDimensions({ deviceViewport: { width: 393, height: 852 } }, 390, 628)

    expect(dimensions?.width).toBeCloseTo(390, 2)
    expect(dimensions?.height).toBe(628)
    expect(dimensions?.scale).toBeCloseTo(0.9924, 4)
  })

  it('uses the selected phone device height as device max-height when the harness is taller', () => {
    const dimensions = calculateViewportDimensions({ deviceViewport: { width: 393, height: 852 } }, 1280, 960)

    expect(dimensions).toEqual({ width: 393, height: 852, scale: 1 })
  })

  it('allows selected phone device frames to overflow only below the usable minimum height', () => {
    const dimensions = calculateViewportDimensions({ deviceViewport: { width: 393, height: 852 } }, 1280, 420)

    expect(dimensions).toEqual({ width: 393, height: 528, scale: 1 })
  })

  it('fits fake-phone frame bezel within narrow available widths', () => {
    const dimensions = calculateViewportDimensions(
      {
        deviceViewport: { width: 393, height: 852 },
        frameInsets: { inlineStart: 16, inlineEnd: 16, blockStart: 24, blockEnd: 20 },
      },
      390,
      628,
    )

    expect(dimensions?.width).toBeCloseTo(360.64, 2)
    expect(dimensions?.height).toBeCloseTo(587.62, 2)
    expect(dimensions?.scale).toBeCloseTo(0.9176, 4)
  })
})
