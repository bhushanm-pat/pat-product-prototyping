/**
 * useCountUp — animated numeric count-up backed by a Motion value.
 *
 * Re-runs smoothly when `target` changes. Respects prefers-reduced-motion:
 * reduced users jump straight to the final value without animation.
 */

import { useEffect } from 'react'
import { animate, useMotionValue, useReducedMotion } from 'motion/react'
import type { MotionValue } from 'motion/react'

export interface UseCountUpOptions {
  /** Target numeric value to reach. */
  target: number
  /** Starting value for the count. Defaults to 0. */
  from?: number
  /** Total animation duration in seconds. Defaults to 0.9s. */
  durationSec?: number
  /** Delay before the count-up starts, in seconds. Defaults to 0. */
  delaySec?: number
}

/**
 * Returns a Motion value that animates from `from` to `target`.
 * Callers consume it via `useTransform` or by rendering with `motion/react-m`.
 */
export function useCountUp({
  target,
  from = 0,
  durationSec = 0.9,
  delaySec = 0,
}: UseCountUpOptions): MotionValue<number> {
  const value = useMotionValue(from)
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    if (reduceMotion === true) {
      value.set(target)
      return
    }
    const controls = animate(value, target, {
      duration: durationSec,
      delay: delaySec,
      ease: [0.22, 1, 0.36, 1],
    })
    return () => {
      controls.stop()
    }
  }, [target, durationSec, delaySec, reduceMotion, value])

  return value
}
