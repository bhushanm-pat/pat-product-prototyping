import { describe, expect, it } from 'vitest'
import { buildWheelMetrics, createWheelMetrics } from '@/app/canvas/wheelMetrics'

describe('wheelMetrics', () => {
  it('creates fresh independent default metrics objects', () => {
    const firstMetrics = createWheelMetrics()
    const secondMetrics = createWheelMetrics()

    firstMetrics.border.layer2W = 999
    firstMetrics.pointer.y = 777
    firstMetrics.button.outerR = 555

    expect(secondMetrics).toMatchObject({
      border: { layer2W: 16 },
      pointer: { y: 25 },
      button: { outerR: 45 },
    })
  })

  it('scales numeric defaults by DPR and scale ratio', () => {
    const metrics = buildWheelMetrics({
      canvasWidth: 300,
      canvasHeight: 420,
      dpr: 2,
      scaleRatio: 1.5,
    })

    expect(metrics).toMatchObject({
      border: {
        layer1W: 6,
        layer2W: 48,
        layer3W: 6,
        lightsR: 15,
      },
      button: {
        outerR: 135,
        innerR: 111,
        imageR: 117,
      },
      pointer: {
        y: 75,
        r1: 63,
        r2: 54,
        r3: 48,
        r4: 24,
        r5: 18,
        y1: 177,
        y2: 168,
        y3: 159,
        shift: 15,
        imageH: 186,
        imageYShift: 48,
      },
    })
  })

  it('computes layout metrics from canvas dimensions after scaling defaults', () => {
    const metrics = buildWheelMetrics({
      canvasWidth: 960,
      canvasHeight: 1200,
      dpr: 2,
      scaleRatio: 1.25,
    })

    expect(metrics).toMatchObject({
      paddingTop: 240,
      x: 480,
      y: 720,
      r: 480,
      border: { w: 50 },
      content: { r: 430 },
      pointer: { x: 480 },
    })
  })

  it('does not compound scaling across repeated builder calls', () => {
    const params = {
      canvasWidth: 320,
      canvasHeight: 350,
      dpr: 1,
      scaleRatio: 1.5,
    }

    const firstMetrics = buildWheelMetrics(params)
    const secondMetrics = buildWheelMetrics(params)

    expect(secondMetrics).toEqual(firstMetrics)
    expect(secondMetrics).toMatchObject({
      border: { layer2W: 24, lightsR: 7.5 },
      button: { outerR: 67.5 },
      pointer: { y: 37.5 },
    })
  })
})
