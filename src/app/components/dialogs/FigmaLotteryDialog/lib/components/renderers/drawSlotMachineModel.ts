import bezier from '@/app/canvas/bezier-easing'
import { DRAW_ICON_STATES, type DrawIconState } from '@/app/components/dialogs/FigmaLotteryDialog/lib/types'

export type ReelPhase =
  | 'idle'
  | 'accelerating'
  | 'spinning'
  | 'decelerating'
  | 'settling'
  | 'overshootPaused'
  | 'springingBack'
  | 'revealing'
  | 'complete'

export interface ReelAnimationState {
  offset: number
  velocity: number
  phase: ReelPhase
  targetIndex: number | null
  overshootIndex: number | null
  phaseStartTime: number
  decelStartOffset: number
  decelEndOffset: number
  scale: number
}

/** Tunable timing values for the draw slot-machine animation. */
export const DRAW_SLOT_MACHINE_TIMING = {
  accelerationDuration: 200,
  decelerationDuration: 400,
  overshootPause: 150,
  reelStartStagger: 60,
  revealDuration: 250,
  settlingPause: 100,
  springBackDuration: 300,
} as const

/** Public animation defaults accepted by the renderer props. */
export const DRAW_SLOT_MACHINE_DEFAULTS = {
  reelStopDelay: 600,
  spinDuration: 1500,
  spinVelocity: 15,
} as const

/** Scale values used by the result reveal pop animation. */
export const DRAW_SLOT_MACHINE_SCALE = {
  revealPeak: 1.08,
} as const

/** Easing functions shared by the animation state machine. */
export const DRAW_SLOT_MACHINE_EASING = {
  easeInCubic: bezier(0.4, 0, 1, 1),
  easeOutCubic: bezier(0, 0, 0.2, 1),
} as const

const MAX_BLUR = 3
const BLUR_THRESHOLD = 3
const EXTRA_STOP_ROTATIONS = 2

/** Creates the initial idle animation state for one reel. */
export function createIdleReelAnimationState(): ReelAnimationState {
  return {
    offset: 1,
    velocity: 0,
    phase: 'idle',
    targetIndex: null,
    overshootIndex: null,
    phaseStartTime: 0,
    decelStartOffset: 0,
    decelEndOffset: 0,
    scale: 1,
  }
}

/** Creates idle animation state for all configured reels. */
export function createInitialReelAnimationStates(reelCount: number): ReelAnimationState[] {
  return Array.from({ length: reelCount }, () => createIdleReelAnimationState())
}

/** Normalizes a reel offset into one icon-strip cycle. */
export function normalizeDrawSlotOffset(offset: number): number {
  const cycleLength = DRAW_ICON_STATES.length
  let normalized = offset % cycleLength
  if (normalized < 0) normalized += cycleLength
  return normalized
}

/** Calculates velocity-scaled motion blur for reel icons. */
export function getDrawSlotBlurAmount(velocity: number, spinVelocity: number): number {
  const absVelocity = Math.abs(velocity)
  if (absVelocity < BLUR_THRESHOLD) return 0
  const normalizedVelocity = Math.min(absVelocity, spinVelocity) / spinVelocity
  return MAX_BLUR * normalizedVelocity
}

/** Maps target draw icon states to reel indices. */
export function getDrawSlotTargetIndices(targetResult: readonly DrawIconState[]): number[] {
  return targetResult.map((state) => DRAW_ICON_STATES.indexOf(state))
}

/** Prepares existing reels for a new spin with fresh targets and optional lose overshoot. */
export function prepareReelsForSpin(
  reels: readonly ReelAnimationState[],
  targetResult: readonly DrawIconState[],
  isLoseResult: boolean,
): ReelAnimationState[] {
  const targetIndices = getDrawSlotTargetIndices(targetResult)
  const thirdTarget = targetIndices[2] ?? 0
  const overshootIndexForReel2 = isLoseResult ? (thirdTarget + 1) % DRAW_ICON_STATES.length : null

  return reels.map((reel, index) => {
    const target = targetIndices[index] ?? 1
    return {
      ...reel,
      offset: Math.round(reel.offset),
      velocity: 0,
      phase: 'idle',
      targetIndex: target >= 0 ? target : 1,
      overshootIndex: index === 2 ? overshootIndexForReel2 : null,
      phaseStartTime: 0,
      decelStartOffset: 0,
      decelEndOffset: 0,
      scale: 1,
    }
  })
}

/** Returns the delay before a reel should start decelerating. */
export function getReelStopDelay(reelIndex: number, spinDuration: number, reelStopDelay: number): number {
  return reelIndex * DRAW_SLOT_MACHINE_TIMING.reelStartStagger + spinDuration + reelIndex * reelStopDelay
}

/** Returns the target a reel should land on, including lose-case overshoot for the final reel. */
export function getReelLandingTarget(reel: ReelAnimationState, reelIndex: number): number {
  if (reelIndex === 2 && reel.overshootIndex !== null) return reel.overshootIndex
  return getRequiredReelTargetIndex(reel)
}

/** Returns the required target index or throws for an invalid animation state. */
export function getRequiredReelTargetIndex(reel: ReelAnimationState): number {
  if (reel.targetIndex === null) {
    throw new Error('Draw slot reel is missing target index')
  }
  return reel.targetIndex
}

/** Calculates forward-only deceleration distance and end offset for a reel stop. */
export function getReelDecelerationPlan(
  currentOffset: number,
  landingTarget: number,
  cycleLength = DRAW_ICON_STATES.length,
): { decelEndOffset: number; totalDistance: number } {
  let forwardDistance = landingTarget - (currentOffset % cycleLength)
  if (forwardDistance <= 0) forwardDistance += cycleLength
  if (forwardDistance < 1) forwardDistance += cycleLength

  const totalDistance = forwardDistance + EXTRA_STOP_ROTATIONS * cycleLength
  return {
    decelEndOffset: currentOffset + totalDistance,
    totalDistance,
  }
}

/** Advance one reel by one animation frame. */
export function advanceReelAnimation(
  reel: ReelAnimationState,
  reelIndex: number,
  now: number,
  deltaTime: number,
  spinVelocity: number,
): ReelAnimationState {
  if (reel.phase === 'complete' || reel.phase === 'idle') {
    return reel
  }

  switch (reel.phase) {
    case 'accelerating':
      return advanceAcceleratingReel(reel, now, deltaTime, spinVelocity)
    case 'spinning':
      return advanceSpinningReel(reel, deltaTime)
    case 'decelerating':
      return advanceDeceleratingReel(reel, reelIndex, now)
    case 'settling':
      return advanceSettlingReel(reel, now)
    case 'overshootPaused':
      return advanceOvershootPausedReel(reel, now)
    case 'springingBack':
      return advanceSpringingBackReel(reel, now)
    case 'revealing':
      return advanceRevealingReel(reel, now)
    default:
      return reel
  }
}

function advanceAcceleratingReel(
  reel: ReelAnimationState,
  now: number,
  deltaTime: number,
  spinVelocity: number,
): ReelAnimationState {
  const progress = phaseProgress(now, reel.phaseStartTime, DRAW_SLOT_MACHINE_TIMING.accelerationDuration)
  const velocity = spinVelocity * DRAW_SLOT_MACHINE_EASING.easeInCubic(progress)
  const offset = normalizeDrawSlotOffset(reel.offset + velocity * deltaTime)

  if (progress >= 1) {
    return {
      ...reel,
      offset,
      velocity: spinVelocity,
      phase: 'spinning',
    }
  }
  return { ...reel, offset, velocity }
}

function advanceSpinningReel(reel: ReelAnimationState, deltaTime: number): ReelAnimationState {
  return {
    ...reel,
    offset: normalizeDrawSlotOffset(reel.offset + reel.velocity * deltaTime),
  }
}

function advanceDeceleratingReel(reel: ReelAnimationState, reelIndex: number, now: number): ReelAnimationState {
  const { decelStartOffset, decelEndOffset } = reel
  const progress = phaseProgress(now, reel.phaseStartTime, DRAW_SLOT_MACHINE_TIMING.decelerationDuration)
  const easedProgress = DRAW_SLOT_MACHINE_EASING.easeOutCubic(progress)
  const offset = decelStartOffset + (decelEndOffset - decelStartOffset) * easedProgress
  const totalDistance = decelEndOffset - decelStartOffset
  const velocity =
    ((totalDistance * (1 - easedProgress)) / (DRAW_SLOT_MACHINE_TIMING.decelerationDuration / 1000)) * 0.3

  if (progress >= 1) {
    return completeDeceleration(reel, reelIndex, now)
  }

  return { ...reel, offset, velocity }
}

function completeDeceleration(reel: ReelAnimationState, reelIndex: number, now: number): ReelAnimationState {
  const hasFinalReelOvershoot = reelIndex === 2 && reel.overshootIndex !== null
  return {
    ...reel,
    offset: hasFinalReelOvershoot ? (reel.overshootIndex ?? 0) : getRequiredReelTargetIndex(reel),
    velocity: 0,
    phase: hasFinalReelOvershoot ? 'overshootPaused' : 'settling',
    phaseStartTime: now,
  }
}

function advanceSettlingReel(reel: ReelAnimationState, now: number): ReelAnimationState {
  if (now - reel.phaseStartTime < DRAW_SLOT_MACHINE_TIMING.settlingPause) return reel
  return {
    ...reel,
    velocity: 0,
    phase: 'revealing',
    phaseStartTime: now,
    scale: 1,
  }
}

function advanceOvershootPausedReel(reel: ReelAnimationState, now: number): ReelAnimationState {
  if (now - reel.phaseStartTime < DRAW_SLOT_MACHINE_TIMING.overshootPause) return reel
  return {
    ...reel,
    phase: 'springingBack',
    phaseStartTime: now,
    decelStartOffset: reel.offset,
    decelEndOffset: getRequiredReelTargetIndex(reel),
    velocity: 0,
  }
}

function advanceSpringingBackReel(reel: ReelAnimationState, now: number): ReelAnimationState {
  const { decelStartOffset, decelEndOffset } = reel
  const progress = phaseProgress(now, reel.phaseStartTime, DRAW_SLOT_MACHINE_TIMING.springBackDuration)
  const easedProgress = easeOutBack(progress)
  const offset = decelStartOffset + (decelEndOffset - decelStartOffset) * easedProgress

  if (progress >= 1) {
    return {
      ...reel,
      offset: decelEndOffset,
      velocity: 0,
      phase: 'revealing',
      phaseStartTime: now,
      scale: 1,
    }
  }

  return { ...reel, offset, velocity: 0 }
}

function advanceRevealingReel(reel: ReelAnimationState, now: number): ReelAnimationState {
  const progress = phaseProgress(now, reel.phaseStartTime, DRAW_SLOT_MACHINE_TIMING.revealDuration)
  const scaleOffset = (DRAW_SLOT_MACHINE_SCALE.revealPeak - 1) * Math.sin(progress * Math.PI)
  const nextScale = 1 + scaleOffset

  if (progress >= 1) {
    return {
      ...reel,
      scale: 1,
      phase: 'complete',
    }
  }

  return { ...reel, scale: nextScale }
}

function phaseProgress(now: number, phaseStartTime: number, duration: number): number {
  return Math.min(1, (now - phaseStartTime) / duration)
}

function easeOutBack(progress: number): number {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2)
}
