import type { SpinAnimationStageState, WheelAnimationState } from './wheelInteractiveHelpers'
import { isSpinEndPositionAcceptable } from './wheelInteractiveHelpers'

export interface WheelSpinKinematicsConfig {
  spinsPerSec: number
  timeS3: number
  vfCoef: number
}

export interface WheelSpinKinematics {
  initialVelocity: number
  finalVelocity: number
  maxDistanceS3: number
  getDistanceS3: (timeDiff: number, totalTime?: number) => number
  getTimeS3: (distance: number) => number
}

export interface SpinEndRotationResolution {
  isAcceptable: boolean
  rotationAngle: number
  winSegmentPosition: number
}

/**
 * Creates the mutable timeline state used by the three-stage spin animation.
 *
 * @returns Initial spin stage state.
 */
export function createSpinAnimationStageState(): SpinAnimationStageState {
  return {
    stage: 's1',
    timeS3: 0,
    initTimeDiffS3: 0,
    initAngleS3: 0,
  }
}

/**
 * Derives the pointer bounce offset for a draw frame.
 *
 * @returns Pointer shift in canvas units.
 */
export function derivePointerShift(params: { timeDiff: number; time: number; shift: number }): number {
  const { timeDiff, time, shift } = params
  const dir = ((timeDiff / time) ^ 0) % 2 ? 1 : -1
  const progress = (timeDiff % time) / time
  const dirProgress = dir === -1 ? progress : 1 - progress

  return shift * dirProgress
}

/**
 * Applies the configured fade easing to an animation progress value.
 *
 * @returns Eased fade progress.
 */
export function deriveFadeProgress(progress: number, easeOut: (progress: number) => number): number {
  return easeOut(progress)
}

/**
 * Builds reusable velocity and distance functions for the final deceleration stage.
 *
 * @returns Spin kinematics derived from animation config.
 */
export function createSpinKinematics(config: WheelSpinKinematicsConfig): WheelSpinKinematics {
  const { spinsPerSec, timeS3, vfCoef } = config
  const initialVelocity = (360 * spinsPerSec) / 1000
  const finalVelocity = initialVelocity * vfCoef

  const getDistanceS3 = (timeDiff: number, totalTime = timeS3) => {
    const b = (finalVelocity - initialVelocity) / totalTime ** 2

    return initialVelocity * timeDiff + (b * timeDiff ** 3) / 3
  }

  const getTimeS3 = (distance: number) => {
    return distance / (initialVelocity + (finalVelocity - initialVelocity) / 3)
  }

  return {
    initialVelocity,
    finalVelocity,
    maxDistanceS3: getDistanceS3(timeS3),
    getDistanceS3,
    getTimeS3,
  }
}

/**
 * Resolves the angle where the winning segment should align with the pointer.
 *
 * @returns Winning segment position in degrees.
 */
export function getWinSegmentPosition(params: {
  segmentsLength: number
  winIndex: number
  segmentAngle: number
}): number {
  return (params.segmentsLength - params.winIndex) * params.segmentAngle
}

/**
 * Chooses the stage-three travel distance that lands on the winning segment.
 *
 * @returns Deceleration travel distance in degrees.
 */
export function deriveSpinStageThreeDistance(params: {
  maxDistanceS3: number
  initAngleS3: number
  segmentPosition: number
}): number {
  const { maxDistanceS3, initAngleS3, segmentPosition } = params
  const minDistanceS3 =
    segmentPosition < initAngleS3 ? 360 - initAngleS3 + segmentPosition : segmentPosition - initAngleS3

  return Math.round((maxDistanceS3 - minDistanceS3) / 360) * 360 + minDistanceS3
}

/**
 * Derives the absolute spin angle for the active stage at a draw frame.
 *
 * @returns Rotation angle in degrees.
 */
export function deriveSpinRotationAngle(params: {
  timeDiff: number
  timeS1: number
  initialVelocity: number
  stageState: SpinAnimationStageState
  easeIn: (progress: number) => number
  getDistanceS3: (timeDiff: number, totalTime?: number) => number
}): number {
  const { timeDiff, timeS1, initialVelocity, stageState, easeIn, getDistanceS3 } = params

  if (stageState.stage === 's1') {
    const progressS1 = timeDiff / timeS1

    return easeIn(progressS1) * initialVelocity * timeS1
  }

  if (stageState.stage === 's2') {
    return initialVelocity * timeDiff
  }

  const timeDiffS3 = timeDiff - stageState.initTimeDiffS3

  return stageState.initAngleS3 + getDistanceS3(timeDiffS3, stageState.timeS3)
}

/**
 * Normalizes a rotation angle to the rounded value used for canvas drawing.
 *
 * @returns Rotation angle modulo 360 rounded to two decimals.
 */
export function normalizeWheelRotationAngle(rotationAngle: number): number {
  return Math.round((rotationAngle % 360) * 100) / 100
}

/**
 * Resolves whether the stopped spin angle needs to snap to the winning segment.
 *
 * @returns Final angle resolution and acceptability metadata.
 */
export function resolveSpinEndRotationAngle(params: {
  rotationAngle: number
  winIndex: number
  segmentsLength: number
  segmentAngle: number
}): SpinEndRotationResolution {
  const { rotationAngle, winIndex, segmentsLength, segmentAngle } = params
  const winSegmentPosition = getWinSegmentPosition({ segmentsLength, winIndex, segmentAngle })
  const isAcceptable = isSpinEndPositionAcceptable({
    rotationAngle,
    winIndex,
    segmentsLength,
    segmentAngle,
    winSegmentPos: winSegmentPosition,
  })

  return {
    isAcceptable,
    rotationAngle: isAcceptable ? rotationAngle : winSegmentPosition,
    winSegmentPosition,
  }
}

/**
 * Builds the final visible state used when the tab regains focus after a known win.
 *
 * @returns Animation state aligned to the winning segment with the button fully faded.
 */
export function deriveFocusedSpinCompletionState(params: {
  currentState: WheelAnimationState
  segmentsLength: number
  winIndex: number
}): WheelAnimationState {
  const { currentState, segmentsLength, winIndex } = params
  const segmentAngle = 360 / segmentsLength

  return {
    ...currentState,
    stage: 's3',
    fadeProgress: 1,
    rotationAngle: getWinSegmentPosition({ segmentsLength, winIndex, segmentAngle }),
  }
}
