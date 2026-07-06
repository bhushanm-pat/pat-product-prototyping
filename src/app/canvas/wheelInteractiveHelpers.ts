import type { AnimationDrawParams } from './Animation'
import { asBoolean } from '@/shared/utils/guards'

export interface WheelAnimationState {
  rotationAngle: number
  fadeProgress: number
  pointerShift: number
  lights: Record<number, number>
  stage?: 's1' | 's2' | 's3'
}

export interface SpinAnimationStageState {
  stage: 's1' | 's2' | 's3'
  timeS3: number
  initTimeDiffS3: number
  initAngleS3: number
}

export interface RunningAnimation {
  play: () => void
  stop: () => void
  kill: () => void
}

export interface WheelAnimationInput {
  getStatePerDraw: (drawParams: AnimationDrawParams) => Partial<WheelAnimationState>
  onPlay?: () => void
  onStop?: () => void
  onKill?: () => void
}

export interface InteractiveAnimationControls {
  start: () => void
  onLeaveTab: () => void
  onFocusTab: () => void
  cleanUp: () => void
}

/**
 * Composes wheel animation draw state and lifecycle hooks in input order.
 *
 * @param animationInputs - Animation inputs to merge into one animation contract.
 * @returns A single animation input whose draw state is shallow-merged and whose lifecycle hooks fan out.
 * @throws {Error} When no animation input is provided.
 */
export function composeWheelAnimationInputs(
  ...animationInputs: WheelAnimationInput[]
): WheelAnimationInput & Required<Pick<WheelAnimationInput, 'onPlay' | 'onStop' | 'onKill'>> {
  if (animationInputs.length === 0) {
    throw new Error('createCombinedAnimation requires at least one input')
  }

  const callLifecycleCallbacks = (callbackName: 'onPlay' | 'onStop' | 'onKill') => {
    animationInputs.forEach((animationInput) => {
      animationInput[callbackName]?.()
    })
  }

  return {
    getStatePerDraw: (drawParams) => {
      return animationInputs.reduce<Partial<WheelAnimationState>>((state, animationInput) => {
        return {
          ...state,
          ...animationInput.getStatePerDraw(drawParams),
        }
      }, {})
    },
    onPlay: () => {
      callLifecycleCallbacks('onPlay')
    },
    onStop: () => {
      callLifecycleCallbacks('onStop')
    },
    onKill: () => {
      callLifecycleCallbacks('onKill')
    },
  }
}

/**
 * Builds shuffled light groups for the wheel celebration animation.
 *
 * @returns Light id batches cycled by the animation loop.
 */
export function createPredefinedLightGroups(
  len: number,
  groupLen: number,
  getRandomIntInclusive: (max: number) => number,
): number[][] {
  const base = Math.trunc(len / groupLen)
  const left = len % groupLen
  const baseGroups = Array.from({ length: base }, (_, i) => {
    return Array.from({ length: groupLen }, (__, j) => i + j * base)
  })
  const leftGroups = Array.from({ length: left }, (_, i) => [len - 1 - i])
  return shuffleLightGroups([...baseGroups, ...leftGroups], getRandomIntInclusive)
}

/**
 * Repeats shuffled light groups for the indefinite celebration loop.
 *
 * @returns Generator that yields each group repeatedly.
 */
export function* repeatLightGroups(groups: number[][]): Generator<number[]> {
  while (asBoolean(true)) {
    yield* groups
  }
}

/**
 * Wraps a promise so an abort signal can reject it early.
 *
 * @returns Promise that mirrors the source promise unless aborted first.
 */
export function cancellablePromise<T>(promise: Promise<T>, signal: AbortSignal): Promise<T> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Cancelled'))
      return
    }

    signal.addEventListener(
      'abort',
      () => {
        reject(new Error('Cancelled'))
      },
      { once: true },
    )
    promise.then(resolve, reject)
  })
}

/**
 * Checks whether the stopped wheel angle already points at the winning segment.
 *
 * @returns True when final rotation is inside the winning segment bounds.
 */
export function isSpinEndPositionAcceptable(params: {
  rotationAngle: number
  winIndex?: number
  segmentsLength: number
  segmentAngle: number
  winSegmentPos: number
}): boolean {
  const { rotationAngle, winIndex, segmentsLength, segmentAngle, winSegmentPos } = params
  const curSegmentPos = rotationAngle % 360 || 360
  const curSegmentIdx = segmentsLength - Math.round(curSegmentPos / segmentAngle)

  if (winIndex !== curSegmentIdx) return false

  const winSegmentPosL = (winSegmentPos - segmentAngle / 2) % 360
  const winSegmentPosR = (winSegmentPos + segmentAngle / 2) % 360
  const checkAngleDiffL = Math.abs(winSegmentPosL - curSegmentPos)
  const checkAngleDiffR = Math.abs(winSegmentPosR - curSegmentPos)
  return checkAngleDiffL > 1 && checkAngleDiffR > 1
}

function shuffleLightGroups(groups: number[][], getRandomIntInclusive: (max: number) => number): number[][] {
  let curIndex = groups.length
  while (curIndex--) {
    const randIndex = getRandomIntInclusive(curIndex)
    const a = groups[curIndex]
    const b = groups[randIndex]
    if (a === undefined || b === undefined) continue
    ;[groups[curIndex], groups[randIndex]] = [b, a]
  }
  return groups
}
