import { describe, expect, it, vi, afterEach } from 'vitest'
import Animation, { type AnimationParams } from './Animation'
import Wheel from './Wheel'
import WheelInteractive from './WheelInteractive'
import { createWheelFadeAnimation, createWheelSpinAnimation } from './wheelInteractiveAnimations'
import {
  composeWheelAnimationInputs,
  type RunningAnimation,
  type SpinAnimationStageState,
  type WheelAnimationState,
} from './wheelInteractiveHelpers'
import {
  createSpinKinematics,
  deriveFadeProgress,
  deriveFocusedSpinCompletionState,
  derivePointerShift,
  deriveSpinRotationAngle,
  deriveSpinStageThreeDistance,
  getWinSegmentPosition,
  normalizeWheelRotationAngle,
  resolveSpinEndRotationAngle,
} from './wheelInteractiveMotion'

function createCanvasContextMock(): CanvasRenderingContext2D {
  const gradient = { addColorStop: vi.fn() } as unknown as CanvasGradient

  return {
    clearRect: vi.fn(),
    createLinearGradient: vi.fn(() => gradient),
    createRadialGradient: vi.fn(() => gradient),
  } as unknown as CanvasRenderingContext2D
}

function createWheelCanvas(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 320
  canvas.height = 350

  Object.defineProperty(canvas, 'getContext', {
    value: vi.fn(() => createCanvasContextMock()),
  })

  return canvas
}

function getWheelMetricSnapshot(wheelInteractive: WheelInteractive) {
  const { border, button, pointer } = (
    wheelInteractive as unknown as {
      metrics: {
        border: { layer2W: number }
        button: { outerR: number }
        pointer: { y: number }
      }
    }
  ).metrics

  return {
    borderLayer2W: border.layer2W,
    buttonOuterR: button.outerR,
    pointerY: pointer.y,
  }
}

describe('WheelInteractive', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    document.body.replaceChildren()
  })

  it('forwards onSpinStart to event wiring during init', () => {
    vi.spyOn(Wheel.prototype, 'init').mockImplementation(() => {})

    const wheelInteractive = new WheelInteractive()
    vi.spyOn(wheelInteractive, 'draw').mockImplementation(() => {})

    const wireEventsSpy = vi
      .spyOn(wheelInteractive as unknown as { wireEvents: (params: unknown) => void }, 'wireEvents')
      .mockImplementation(() => {})

    const onSpinStart = vi.fn()
    const onAnimationEnd = vi.fn()
    const getWinnerAsync = vi.fn(() => Promise.resolve(0))

    wheelInteractive.init({
      node: document.createElement('canvas'),
      data: { segments: [['A']], winIndex: 0 },
      onSpinStart,
      onAnimationEnd,
      getWinnerAsync,
    })

    expect(wireEventsSpy).toHaveBeenCalledTimes(1)
    const handlers = wireEventsSpy.mock.calls[0]?.[0] as {
      onSpinStart?: () => void
      onAnimationEnd?: () => void
      getWinnerAsync?: () => Promise<number>
    }

    expect(handlers.onSpinStart).toBe(onSpinStart)
    expect(handlers.onAnimationEnd).toBe(onAnimationEnd)
    expect(handlers.getWinnerAsync).toBe(getWinnerAsync)
  })

  it('assigns default canvas id when node has no id', () => {
    vi.spyOn(Wheel.prototype, 'init').mockImplementation(() => {})

    const wheelInteractive = new WheelInteractive()
    vi.spyOn(wheelInteractive, 'draw').mockImplementation(() => {})
    vi.spyOn(wheelInteractive as unknown as { wireEvents: (params: unknown) => void }, 'wireEvents').mockImplementation(
      () => {},
    )

    const canvas = document.createElement('canvas')
    expect(canvas.id).toBe('')

    wheelInteractive.init({
      node: canvas,
      data: { segments: [['A']], winIndex: 0 },
      onSpinStart: vi.fn(),
      onAnimationEnd: vi.fn(),
      getWinnerAsync: vi.fn(() => Promise.resolve(0)),
    })

    expect(canvas.id).toBe('wow-main-canvas')
  })

  it('preserves existing canvas id', () => {
    vi.spyOn(Wheel.prototype, 'init').mockImplementation(() => {})

    const wheelInteractive = new WheelInteractive()
    vi.spyOn(wheelInteractive, 'draw').mockImplementation(() => {})
    vi.spyOn(wheelInteractive as unknown as { wireEvents: (params: unknown) => void }, 'wireEvents').mockImplementation(
      () => {},
    )

    const canvas = document.createElement('canvas')
    canvas.id = 'custom-canvas'

    wheelInteractive.init({
      node: canvas,
      data: { segments: [['A']], winIndex: 0 },
      onSpinStart: vi.fn(),
      onAnimationEnd: vi.fn(),
      getWinnerAsync: vi.fn(() => Promise.resolve(0)),
    })

    expect(canvas.id).toBe('custom-canvas')
  })

  it('keeps scaled metrics stable across repeated init calls', () => {
    const wheelInteractive = new WheelInteractive()
    vi.spyOn(wheelInteractive, 'draw').mockImplementation(() => {})
    vi.spyOn(wheelInteractive as unknown as { wireEvents: (params: unknown) => void }, 'wireEvents').mockImplementation(
      () => {},
    )

    const canvas = createWheelCanvas()
    const initProps = {
      node: canvas,
      data: { segments: [['A'], ['B'], ['C'], ['D']], winIndex: 0 },
      scaleRatio: 1.5,
    }

    wheelInteractive.init(initProps)
    const firstMetrics = getWheelMetricSnapshot(wheelInteractive)

    wheelInteractive.init(initProps)

    expect(getWheelMetricSnapshot(wheelInteractive)).toEqual(firstMetrics)
    expect(firstMetrics).toEqual({
      borderLayer2W: 24,
      buttonOuterR: 67.5,
      pointerY: 37.5,
    })
  })

  it('removes canvas event listeners and resets cursor during cleanup', () => {
    const wheelInteractive = new WheelInteractive()
    const canvas = document.createElement('canvas')
    document.body.append(canvas)

    vi.spyOn(canvas, 'getBoundingClientRect').mockReturnValue({
      bottom: 100,
      height: 100,
      left: 0,
      right: 100,
      top: 0,
      width: 100,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    })
    vi.spyOn(WheelInteractive.helpers, 'isTouchDevice').mockReturnValue(false)

    Object.assign(
      wheelInteractive as unknown as {
        node: HTMLCanvasElement
        canvasParams: { dpr: number }
        metrics: { paddingTop: number; button: { outerR: number } }
      },
      {
        node: canvas,
        canvasParams: { dpr: 1 },
        metrics: { paddingTop: 0, button: { outerR: 20 } },
      },
    )

    const animation = {
      cleanUp: vi.fn(),
      onFocusTab: vi.fn(),
      onLeaveTab: vi.fn(),
      start: vi.fn(),
    }
    let cleanUpObserver: (() => void) | undefined

    vi.spyOn(
      wheelInteractive as unknown as { createAnimation: (params: unknown) => typeof animation },
      'createAnimation',
    ).mockReturnValue(animation)
    vi.spyOn(
      wheelInteractive as unknown as { setCleanUpObserver: (cb: () => void) => void },
      'setCleanUpObserver',
    ).mockImplementation((cb) => {
      cleanUpObserver = cb
    })
    ;(
      wheelInteractive as unknown as {
        wireEvents: (params: {
          getWinnerAsync: () => Promise<number>
          onAnimationEnd: () => void
          onSpinStart: () => void
        }) => void
      }
    ).wireEvents({
      getWinnerAsync: vi.fn(() => Promise.resolve(0)),
      onAnimationEnd: vi.fn(),
      onSpinStart: vi.fn(),
    })

    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 50, clientY: 50 }))
    expect(canvas.style.cursor).toBe('pointer')

    if (!cleanUpObserver) {
      throw new Error('Expected cleanup observer to be registered')
    }
    cleanUpObserver()

    expect(animation.cleanUp).toHaveBeenCalledTimes(1)
    expect(canvas.style.cursor).toBe('')

    canvas.dispatchEvent(new MouseEvent('click', { clientX: 50, clientY: 50 }))
    canvas.dispatchEvent(new MouseEvent('mousemove', { clientX: 50, clientY: 50 }))

    expect(animation.start).not.toHaveBeenCalled()
    expect(canvas.style.cursor).toBe('')
  })
})

describe('composeWheelAnimationInputs', () => {
  it('merges draw states in input order', () => {
    const calls: string[] = []
    const drawParams = { initTime: 100, timeDiff: 250, progress: 0.5 }

    const composedInput = composeWheelAnimationInputs(
      {
        getStatePerDraw: (params) => {
          expect(params).toBe(drawParams)
          calls.push('first')
          return { rotationAngle: 12, fadeProgress: 0.25 }
        },
      },
      {
        getStatePerDraw: (params) => {
          expect(params).toBe(drawParams)
          calls.push('second')
          return { fadeProgress: 0.75, pointerShift: 4 }
        },
      },
    )

    expect(composedInput.getStatePerDraw(drawParams)).toEqual({
      rotationAngle: 12,
      fadeProgress: 0.75,
      pointerShift: 4,
    })
    expect(calls).toEqual(['first', 'second'])
  })

  it('calls lifecycle callbacks in input order while tolerating missing callbacks', () => {
    const calls: string[] = []
    const composedInput = composeWheelAnimationInputs(
      {
        getStatePerDraw: () => ({}),
        onPlay: () => {
          calls.push('first:play')
        },
        onStop: () => {
          calls.push('first:stop')
        },
        onKill: () => {
          calls.push('first:kill')
        },
      },
      {
        getStatePerDraw: () => ({}),
      },
      {
        getStatePerDraw: () => ({}),
        onPlay: () => {
          calls.push('third:play')
        },
        onStop: () => {
          calls.push('third:stop')
        },
        onKill: () => {
          calls.push('third:kill')
        },
      },
    )

    composedInput.onPlay()
    composedInput.onStop()
    composedInput.onKill()

    expect(calls).toEqual(['first:play', 'third:play', 'first:stop', 'third:stop', 'first:kill', 'third:kill'])
  })

  it('throws when no animation input is provided', () => {
    expect(() => composeWheelAnimationInputs()).toThrow('createCombinedAnimation requires at least one input')
  })
})

describe('wheelInteractiveMotion', () => {
  it('derives the pointer bounce without dropping the reversal frame', () => {
    const params = { time: 500, shift: 12 }

    expect([0, 250, 500, 750, 1000].map((timeDiff) => derivePointerShift({ ...params, timeDiff }))).toEqual([
      0, 6, 12, 6, 0,
    ])
  })

  it('keeps final-stage deceleration distance and time derived from the same velocity curve', () => {
    const kinematics = createSpinKinematics({ spinsPerSec: 1.25, timeS3: 2500, vfCoef: 0 })

    expect(kinematics.initialVelocity).toBeCloseTo(0.45)
    expect(kinematics.finalVelocity).toBe(0)
    expect(kinematics.maxDistanceS3).toBeCloseTo(750)
    expect(kinematics.getTimeS3(kinematics.maxDistanceS3)).toBeCloseTo(2500)
  })

  it('chooses the wrapped stage-three distance with the existing nearest-rotation rounding', () => {
    expect(
      deriveSpinStageThreeDistance({
        maxDistanceS3: 750,
        initAngleS3: 350,
        segmentPosition: 30,
      }),
    ).toBe(760)

    expect(
      deriveSpinStageThreeDistance({
        maxDistanceS3: 750,
        initAngleS3: 30,
        segmentPosition: 120,
      }),
    ).toBe(810)
  })

  it('derives stage rotation before applying the draw-only normalized angle', () => {
    const stageState: SpinAnimationStageState = {
      stage: 's1',
      timeS3: 2500,
      initTimeDiffS3: 1000,
      initAngleS3: 300,
    }
    const baseParams = {
      timeS1: 2500,
      initialVelocity: 0.45,
      stageState,
      easeIn: (progress: number) => progress,
      getDistanceS3: (timeDiff: number) => timeDiff * 2,
    }

    expect(deriveSpinRotationAngle({ ...baseParams, timeDiff: 1250 })).toBeCloseTo(562.5)

    stageState.stage = 's2'
    expect(deriveSpinRotationAngle({ ...baseParams, timeDiff: 1000 })).toBe(450)

    stageState.stage = 's3'
    expect(deriveSpinRotationAngle({ ...baseParams, timeDiff: 1500 })).toBe(1300)
    expect(normalizeWheelRotationAngle(725.678)).toBe(5.68)
  })

  it('resolves final angle snapping only when the stopped angle misses the winning segment', () => {
    const segmentParams = { segmentsLength: 8, winIndex: 2, segmentAngle: 45 }

    expect(getWinSegmentPosition(segmentParams)).toBe(270)
    expect(resolveSpinEndRotationAngle({ ...segmentParams, rotationAngle: 270 })).toEqual({
      isAcceptable: true,
      rotationAngle: 270,
      winSegmentPosition: 270,
    })
    expect(resolveSpinEndRotationAngle({ ...segmentParams, rotationAngle: 180 })).toEqual({
      isAcceptable: false,
      rotationAngle: 270,
      winSegmentPosition: 270,
    })
  })

  it('builds the focus-restored completion state without mutating the current animation state', () => {
    const initialState: WheelAnimationState = {
      rotationAngle: 44,
      fadeProgress: 0.2,
      pointerShift: 1,
      lights: { 1: 0.5 },
      stage: 's1',
    }

    expect(
      deriveFocusedSpinCompletionState({
        currentState: initialState,
        segmentsLength: 8,
        winIndex: 2,
      }),
    ).toEqual({
      rotationAngle: 270,
      fadeProgress: 1,
      pointerShift: 1,
      lights: { 1: 0.5 },
      stage: 's3',
    })
    expect(initialState).toEqual({
      rotationAngle: 44,
      fadeProgress: 0.2,
      pointerShift: 1,
      lights: { 1: 0.5 },
      stage: 's1',
    })
  })

  it('applies the supplied fade easing function', () => {
    const easeOut = vi.fn((progress: number) => progress * progress)

    expect(deriveFadeProgress(0.5, easeOut)).toBe(0.25)
    expect(easeOut).toHaveBeenCalledWith(0.5)
  })
})

describe('wheelInteractiveAnimations', () => {
  it('starts fade only after a win index exists and completes with fade progress one', () => {
    let animationParams: AnimationParams | undefined
    const winState: { winIndex?: number } = {}
    let fadeProgress = 0
    const play = vi.fn()
    const draw = vi.fn()
    const onAnimationEnd = vi.fn()
    const visibleState = { rotationAngle: 12, pointerShift: 0, lights: {} }
    const createAnimation = vi.fn((params: AnimationParams): RunningAnimation => {
      animationParams = params

      return {
        play,
        stop: vi.fn(),
        kill: vi.fn(),
      }
    })

    const fadeAnimation = createWheelFadeAnimation({
      config: { time: 400 },
      createAnimation,
      getBezierEasing: () => (progress) => progress * progress,
      getAnimationState: () => ({
        ...visibleState,
        fadeProgress,
      }),
      getWinIndex: () => winState.winIndex,
      setFadeProgress: (value) => {
        fadeProgress = value
      },
      draw,
      onAnimationEnd,
    })

    fadeAnimation.play()
    expect(play).not.toHaveBeenCalled()

    winState.winIndex = 3
    fadeAnimation.play()
    expect(play).toHaveBeenCalledTimes(1)

    animationParams?.draw({ initTime: 0, timeDiff: 200, progress: 0.5 })
    expect(draw).toHaveBeenLastCalledWith({ ...visibleState, fadeProgress: 0.25 })

    animationParams?.onEnd?.()
    expect(draw).toHaveBeenLastCalledWith({ ...visibleState, fadeProgress: 1 })
    expect(fadeProgress).toBe(1)
    expect(onAnimationEnd).toHaveBeenCalledTimes(1)
  })

  it('aborts an in-flight spin through the factory kill hook', async () => {
    const animation = {
      play: vi.fn(),
      stop: vi.fn(),
      kill: vi.fn(),
    }
    const createAnimation = vi.fn((): RunningAnimation => animation)
    const contentData = { segments: [['A'], ['B'], ['C'], ['D']], winIndex: 1 }
    const animationState: WheelAnimationState = {
      rotationAngle: 0,
      fadeProgress: 0,
      pointerShift: 0,
      lights: {},
    }
    const warn = vi.fn()

    const spinAnimation = createWheelSpinAnimation({
      config: { spinsPerSec: 1.25, timeS1: 2500, timeS3: 2500, vfCoef: 0 },
      segmentsLength: contentData.segments.length,
      contentData,
      createAnimation,
      getBezierEasing: () => (progress) => progress,
      delay: vi.fn(() => new Promise<unknown>(() => {})),
      warn,
      getAnimationState: () => animationState,
      setRotationAngle: (rotationAngle) => {
        animationState.rotationAngle = rotationAngle
      },
      draw: vi.fn(),
      onAnimationEnd: vi.fn(),
    })

    const playResult = spinAnimation.play()
    expect(animation.play).toHaveBeenCalledTimes(1)

    spinAnimation.kill()
    await playResult

    expect(warn).toHaveBeenCalledTimes(1)
    const [message, error] = warn.mock.calls[0] ?? []
    expect(message).toBe('Spin animation error: ')
    if (!(error instanceof Error)) {
      throw new Error('Expected cancellation to warn with an Error')
    }
    expect(error.message).toBe('Cancelled')
    expect(animation.kill).toHaveBeenCalledTimes(2)
    expect(animation.stop).not.toHaveBeenCalled()
  })
})

describe('Animation', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('prevents killed timer animations from stopping a later play', () => {
    vi.useFakeTimers()
    vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(1)
    vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
    const onEnd = vi.fn()

    const animation = Animation.getInstance({
      draw: vi.fn(),
      onEnd,
      timer: 1000,
    })

    animation.play()
    animation.kill()
    vi.advanceTimersByTime(500)
    animation.play()
    vi.advanceTimersByTime(500)

    expect(onEnd).not.toHaveBeenCalled()

    vi.advanceTimersByTime(500)

    expect(onEnd).toHaveBeenCalledTimes(1)
  })
})
