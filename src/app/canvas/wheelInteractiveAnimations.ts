import type { AnimationParams } from './Animation'
import type { WheelProps } from './types'
import {
  cancellablePromise,
  composeWheelAnimationInputs,
  createPredefinedLightGroups,
  repeatLightGroups,
  type RunningAnimation,
  type SpinAnimationStageState,
  type WheelAnimationInput,
  type WheelAnimationState,
} from './wheelInteractiveHelpers'
import {
  createSpinAnimationStageState,
  createSpinKinematics,
  deriveFadeProgress,
  derivePointerShift,
  deriveSpinRotationAngle,
  deriveSpinStageThreeDistance,
  getWinSegmentPosition,
  normalizeWheelRotationAngle,
  resolveSpinEndRotationAngle,
} from './wheelInteractiveMotion'

type Timeout = ReturnType<typeof setTimeout>
type CreateAnimation = (options: AnimationParams) => RunningAnimation
type BezierEasingFactory = (x1: number, y1: number, x2: number, y2: number) => (progress: number) => number

/** Animation controls for spin, whose play lifecycle is async because winner resolution can be async. */
export type WheelSpinAnimationControls = Omit<RunningAnimation, 'play'> & {
  play: () => Promise<void>
}

interface CombinedWheelAnimationParams {
  animationInputs: WheelAnimationInput[]
  createAnimation: CreateAnimation
  getAnimationState: () => WheelAnimationState
  draw: (state: WheelAnimationState) => void
}

interface PointerAnimationConfig {
  time: number
}

interface WheelPointerAnimationParams {
  config: PointerAnimationConfig
  shift: number
}

interface FadeAnimationConfig {
  time: number
}

interface WheelFadeAnimationParams {
  config: FadeAnimationConfig
  createAnimation: CreateAnimation
  getBezierEasing: BezierEasingFactory
  getAnimationState: () => WheelAnimationState
  getWinIndex: () => number | undefined
  setFadeProgress: (fadeProgress: number) => void
  draw: (state: WheelAnimationState) => void
  onAnimationEnd: () => void
}

interface SpinAnimationConfig {
  spinsPerSec: number
  timeS1: number
  timeS3: number
  vfCoef: number
}

interface WheelSpinAnimationParams {
  config: SpinAnimationConfig
  segmentsLength: number
  contentData: WheelProps['data']
  createAnimation: CreateAnimation
  getBezierEasing: BezierEasingFactory
  delay: (time: number) => Promise<unknown>
  warn: (message: string, error: unknown) => void
  getAnimationState: () => WheelAnimationState
  setRotationAngle: (rotationAngle: number) => void
  draw: (state: WheelAnimationState) => void
  onAnimationEnd: () => void
  getWinnerAsync?: () => Promise<number>
}

interface LightsAnimationConfig {
  groupDuration: number
  groupDelay: number
  groupLen: number
}

interface WheelLightsAnimationParams {
  lightCount: number
  config: LightsAnimationConfig
  getRandomIntInclusive: (max: number) => number
}

/**
 * Creates one animation that draws the merged state of multiple animation inputs.
 *
 * @returns Animation controls for the combined animation.
 */
export function createCombinedWheelAnimation(params: CombinedWheelAnimationParams): RunningAnimation {
  const { getStatePerDraw, onPlay, onStop, onKill } = composeWheelAnimationInputs(...params.animationInputs)
  const animation = params.createAnimation({
    draw: (args) => {
      params.draw({
        ...params.getAnimationState(),
        ...getStatePerDraw(args),
      })
    },
  })

  return {
    ...animation,
    play: () => {
      onPlay()
      animation.play()
    },
    stop: () => {
      onStop()
      animation.stop()
    },
    kill: () => {
      onKill()
      animation.kill()
    },
  }
}

/**
 * Creates the pointer bounce animation input for the celebration phase.
 *
 * @returns Animation input for pointer shift state.
 */
export function createWheelPointerAnimation(params: WheelPointerAnimationParams): WheelAnimationInput {
  return {
    getStatePerDraw: ({ timeDiff }) => {
      return {
        pointerShift: derivePointerShift({
          timeDiff,
          time: params.config.time,
          shift: params.shift,
        }),
      }
    },
  }
}

/**
 * Creates the looping light pulse animation around the wheel rim.
 *
 * @returns Animation input that composes with wheel spin and pointer animations.
 */
export function createWheelLightsAnimation(params: WheelLightsAnimationParams): WheelAnimationInput {
  const { lightCount, config, getRandomIntInclusive } = params
  const { groupDuration, groupDelay, groupLen } = config
  const predefinedGroups = createPredefinedLightGroups(lightCount, groupLen, getRandomIntInclusive)
  const nextGroupGen = repeatLightGroups(predefinedGroups)
  const state: { intervalId: Timeout | null; groups: { initTime: number; ids: number[] }[] } = {
    intervalId: null,
    groups: [],
  }

  const setNewGroup = () => {
    const result = nextGroupGen.next()
    state.groups.push({ initTime: Date.now(), ids: result.done === true ? [] : result.value })
  }

  const getStatePerDraw = (): Partial<WheelAnimationState> => {
    const d = Date.now()
    const lights: Record<number, number> = {}
    state.groups.forEach((group) => {
      const timeDiff = d - group.initTime
      const progress = timeDiff >= groupDuration ? 1 : timeDiff / groupDuration
      const dp = progress >= 0.5 ? 1 - progress : progress

      group.ids.forEach((id) => {
        lights[id] = dp * 2
      })
    })

    return { lights }
  }

  const onKill = () => {
    if (state.intervalId != null) clearInterval(state.intervalId)
    state.intervalId = null
    state.groups = []
  }

  return {
    getStatePerDraw,
    onPlay: () => {
      setNewGroup()
      state.intervalId = setInterval(() => {
        const d = Date.now()
        state.groups = state.groups.filter((group) => d - group.initTime < groupDuration)
        setNewGroup()
      }, groupDelay)
    },
    onStop: onKill,
    onKill,
  }
}

/**
 * Creates the button fade animation that runs after the spin target is known.
 *
 * @returns Animation controls for the fade phase.
 */
export function createWheelFadeAnimation(params: WheelFadeAnimationParams): RunningAnimation {
  const easeOut = params.getBezierEasing(0, 0, 0.58, 1.0)
  const animation = params.createAnimation({
    draw: ({ progress }) => {
      const fadeProgress = deriveFadeProgress(progress as number, easeOut)
      params.draw({ ...params.getAnimationState(), fadeProgress })
    },
    timer: params.config.time,
    onEnd: () => {
      params.draw({ ...params.getAnimationState(), fadeProgress: 1 })
      params.setFadeProgress(1)
      params.onAnimationEnd()
    },
  })

  return {
    ...animation,
    play: () => {
      if (typeof params.getWinIndex() === 'number') {
        animation.play()
      }
    },
  }
}

/**
 * Creates the three-stage spin animation and its cancellation behavior.
 *
 * @returns Animation controls for the spin phase.
 */
export function createWheelSpinAnimation(params: WheelSpinAnimationParams): WheelSpinAnimationControls {
  const { spinsPerSec, timeS1, timeS3, vfCoef } = params.config
  const segmentAngle = 360 / params.segmentsLength
  const easeIn = params.getBezierEasing(0.5, 0, 0.3, 0.3)
  const kinematics = createSpinKinematics({ spinsPerSec, timeS3, vfCoef })
  const state = createSpinAnimationStageState()
  const getWinSegmentPos = () => {
    return getWinSegmentPosition({
      segmentsLength: params.segmentsLength,
      winIndex: params.contentData.winIndex as number,
      segmentAngle,
    })
  }

  const animation = params.createAnimation({
    draw: (drawParams) => {
      const rawRotationAngle = deriveSpinRotationAngle({
        timeDiff: drawParams.timeDiff,
        timeS1,
        initialVelocity: kinematics.initialVelocity,
        stageState: state,
        easeIn,
        getDistanceS3: kinematics.getDistanceS3,
      })
      const rotationAngle = normalizeWheelRotationAngle(rawRotationAngle)

      if (state.stage === 's3') {
        params.setRotationAngle(rawRotationAngle)
      } else {
        state.initTimeDiffS3 = drawParams.timeDiff
        state.initAngleS3 = rotationAngle
      }

      params.draw({ ...params.getAnimationState(), rotationAngle })
    },
    onEnd: () => {
      const endRotation = resolveSpinEndRotationAngle({
        rotationAngle: params.getAnimationState().rotationAngle,
        winIndex: params.contentData.winIndex as number,
        segmentsLength: params.segmentsLength,
        segmentAngle,
      })

      if (!endRotation.isAcceptable) {
        params.setRotationAngle(endRotation.rotationAngle)
        params.draw(params.getAnimationState())
      }

      params.onAnimationEnd()
    },
  })

  let abortController: AbortController | null = null

  return {
    ...animation,
    play: async () => {
      abortController = new AbortController()
      try {
        await runWheelSpinAnimationStages({
          animation,
          state,
          signal: abortController.signal,
          timeS1,
          maxDistanceS3: kinematics.maxDistanceS3,
          getTimeS3: kinematics.getTimeS3,
          getWinSegmentPos,
          getWinnerAsync: params.getWinnerAsync,
          contentData: params.contentData,
          delay: params.delay,
        })
      } catch (error) {
        params.warn('Spin animation error: ', error)
        animation.kill()
      }
    },
    kill: () => {
      animation.kill()
      abortController?.abort()
    },
  }
}

/**
 * Runs the three-stage wheel spin timeline and resolves when spin motion ends.
 *
 * @returns Promise that resolves after stage 3 or rejects if cancelled.
 */
export async function runWheelSpinAnimationStages(params: {
  animation: RunningAnimation
  state: SpinAnimationStageState
  signal: AbortSignal
  timeS1: number
  maxDistanceS3: number
  getTimeS3: (distance: number) => number
  getWinSegmentPos: () => number
  getWinnerAsync?: () => Promise<number>
  contentData: WheelProps['data']
  delay: (time: number) => Promise<unknown>
}): Promise<void> {
  params.animation.play()

  params.state.stage = 's1'
  await cancellablePromise(params.delay(params.timeS1), params.signal)

  params.state.stage = 's2'
  if (typeof params.contentData.winIndex !== 'number') {
    if (!params.getWinnerAsync) throw Error('The callback to get win section is not provided')
    params.contentData.winIndex = await cancellablePromise(params.getWinnerAsync(), params.signal)
  }

  const segmentPos = params.getWinSegmentPos()
  const distanceS3 = deriveSpinStageThreeDistance({
    maxDistanceS3: params.maxDistanceS3,
    initAngleS3: params.state.initAngleS3,
    segmentPosition: segmentPos,
  })

  params.state.timeS3 = params.getTimeS3(distanceS3)
  params.state.stage = 's3'
  await cancellablePromise(params.delay(params.state.timeS3), params.signal)
  params.animation.stop()
}
