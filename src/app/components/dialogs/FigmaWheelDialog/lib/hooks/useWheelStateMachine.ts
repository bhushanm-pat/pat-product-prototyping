/**
 * Wheel Spin State Machine Hook
 *
 * Manages the deterministic state machine for wheel spin logic.
 * States: IDLE → SPINNING → COMPLETE
 *
 * The animation uses CSS transition with an extreme ease-out curve
 * that creates natural "near miss" excitement.
 */

import { useReducer, useEffect, useRef, useCallback } from 'react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import type { WheelState } from '../types'

type RngFunction = () => number

/** Events that trigger state transitions */
type WheelEvent =
  | { type: 'START_SPIN'; targetSegment: number; finalRotation: number }
  | { type: 'SPIN_COMPLETE' }
  | { type: 'RESET'; initialRotation?: number }

/** State machine data */
interface WheelStateMachineState {
  state: WheelState
  rotation: number
  targetRotation: number
  targetSegment: number | null
}

/** Animation timing (milliseconds) */
const SPIN_DURATION = 8000

/** Rotation calculation parameters */
const MIN_FULL_SPINS = 4
const MAX_FULL_SPINS = 5

function clampSegmentIndex(segmentIndex: number, segmentCount: number): number {
  if (segmentCount <= 0) {
    return 0
  }

  return Math.max(0, Math.min(segmentIndex, segmentCount - 1))
}

/**
 * Calculate initial rotation to position a segment at 12 o'clock
 */
function calculateInitialRotation(segmentIndex: number, segmentCount: number): number {
  const segmentAngle = 360 / segmentCount
  const segmentOriginalAngle = segmentIndex * segmentAngle + segmentAngle / 2 - 90
  const pointerAngle = -90
  return (pointerAngle - segmentOriginalAngle + 360) % 360
}

/**
 * Calculate rotation needed to land winning segment at 12 o'clock position
 */
function calculateRotation(
  currentRotation: number,
  targetSegment: number,
  segmentCount: number,
  rng: RngFunction,
): { final: number } {
  const segmentAngle = 360 / segmentCount
  const segmentOriginalAngle = targetSegment * segmentAngle + segmentAngle / 2 - 90
  const segmentCurrentAngle = (segmentOriginalAngle + currentRotation) % 360
  const pointerAngle = -90
  const additionalRotationNeeded = (pointerAngle - segmentCurrentAngle + 360) % 360

  const fullSpins = MIN_FULL_SPINS + Math.floor(rng() * (MAX_FULL_SPINS - MIN_FULL_SPINS + 1))
  const totalRotation = currentRotation + fullSpins * 360 + additionalRotationNeeded

  return { final: totalRotation }
}

function createIdleState(initialRotation = 0): WheelStateMachineState {
  return {
    state: 'IDLE',
    rotation: initialRotation,
    targetRotation: initialRotation,
    targetSegment: null,
  }
}

function createSpinningState(
  state: WheelStateMachineState,
  event: Extract<WheelEvent, { type: 'START_SPIN' }>,
): WheelStateMachineState {
  return {
    ...state,
    state: 'SPINNING',
    targetSegment: event.targetSegment,
    targetRotation: event.finalRotation,
  }
}

function canStartSpin(state: WheelState): boolean {
  return state === 'IDLE' || state === 'COMPLETE'
}

/**
 * State machine reducer with explicit transitions
 */
function wheelStateMachineReducer(state: WheelStateMachineState, event: WheelEvent): WheelStateMachineState {
  switch (event.type) {
    case 'RESET':
      return createIdleState(event.initialRotation)
    case 'START_SPIN':
      return canStartSpin(state.state) ? createSpinningState(state, event) : state
    case 'SPIN_COMPLETE':
      return state.state === 'SPINNING' ? { ...state, state: 'COMPLETE', rotation: state.targetRotation } : state
  }

  return state
}

/** Hook configuration */
interface UseWheelStateMachineConfig {
  segmentCount: number
  onSpinComplete?: (segment: number) => void
  winningSegmentIndex?: number | null
  jackpotSegmentIndex?: number | null
  rng?: RngFunction
}

/** Hook return value */
interface UseWheelStateMachineReturn {
  state: WheelState
  rotation: number
  targetRotation: number
  isSpinning: boolean
  startSpin: () => void
  reset: () => void
}

/**
 * Deterministic state machine hook for wheel spin logic
 */
export function useWheelStateMachine(config: UseWheelStateMachineConfig): UseWheelStateMachineReturn {
  const { segmentCount, onSpinComplete, winningSegmentIndex, jackpotSegmentIndex, rng = Math.random } = config

  const normalizedSegmentCount = Math.max(segmentCount, 1)
  const normalizedJackpotSegmentIndex =
    jackpotSegmentIndex != null ? clampSegmentIndex(jackpotSegmentIndex, normalizedSegmentCount) : null

  // Calculate initial rotation to position jackpot at 12 o'clock
  const initialRotation =
    normalizedJackpotSegmentIndex != null
      ? calculateInitialRotation(normalizedJackpotSegmentIndex, normalizedSegmentCount)
      : 0

  // Store initial rotation in a ref
  const initialRotationRef = useRef(initialRotation)

  useEffect(() => {
    initialRotationRef.current =
      normalizedJackpotSegmentIndex != null
        ? calculateInitialRotation(normalizedJackpotSegmentIndex, normalizedSegmentCount)
        : 0
  }, [normalizedJackpotSegmentIndex, normalizedSegmentCount])

  const [machineState, dispatch] = useReducer(wheelStateMachineReducer, {
    state: 'IDLE',
    rotation: initialRotation,
    targetRotation: initialRotation,
    targetSegment: null,
  })

  const { scheduleTimeout: scheduleSpinCompleteTimeout, clearTimeouts: cleanupTimeouts } = useTimeoutRegistry()

  const startSpin = useCallback(() => {
    if (machineState.state !== 'IDLE' && machineState.state !== 'COMPLETE') {
      return
    }

    const effectiveSegmentCount = Math.max(segmentCount, 1)

    const targetSegment =
      winningSegmentIndex != null
        ? clampSegmentIndex(winningSegmentIndex, effectiveSegmentCount)
        : Math.floor(rng() * effectiveSegmentCount)
    const rotation = calculateRotation(machineState.rotation, targetSegment, effectiveSegmentCount, rng)

    dispatch({
      type: 'START_SPIN',
      targetSegment,
      finalRotation: rotation.final,
    })

    cleanupTimeouts()
    scheduleSpinCompleteTimeout(() => {
      dispatch({ type: 'SPIN_COMPLETE' })
      onSpinComplete?.(targetSegment)
    }, SPIN_DURATION)
  }, [
    machineState.state,
    machineState.rotation,
    segmentCount,
    onSpinComplete,
    winningSegmentIndex,
    rng,
    cleanupTimeouts,
    scheduleSpinCompleteTimeout,
  ])

  const reset = useCallback(() => {
    cleanupTimeouts()
    dispatch({ type: 'RESET', initialRotation: initialRotationRef.current })
  }, [cleanupTimeouts])

  useEffect(() => {
    return cleanupTimeouts
  }, [cleanupTimeouts])

  return {
    state: machineState.state,
    rotation: machineState.rotation,
    targetRotation: machineState.targetRotation,
    isSpinning: machineState.state === 'SPINNING',
    startSpin,
    reset,
  }
}
