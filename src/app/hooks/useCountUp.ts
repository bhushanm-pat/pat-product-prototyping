import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

export const DEFAULT_COUNT_UP_DURATION_MS = 700

export interface UseCountUpStartOptions {
  durationMs?: number
}

export interface UseCountUpResult {
  value: number
  start: (target: number, options?: UseCountUpStartOptions) => void
  setNow: (value: number) => void
}

/** Cubic ease-out: fast start, gentle settle onto the target. */
function easeOutCubic(progress: number): number {
  return 1 - Math.pow(1 - progress, 3)
}

/**
 * Animates a number from zero up to a target with a cubic ease-out via
 * `requestAnimationFrame`. Starting a new run or calling `setNow` cancels
 * any in-flight animation, and unmount cancels too.
 *
 * @param initialValue - The value shown before any animation runs.
 * @returns The current `value`, a `start(target, { durationMs })` action that
 *   eases up to `target`, and `setNow(value)` which jumps to a value
 *   immediately (used for the reduced-motion path).
 * @example
 * const { value, start, setNow } = useCountUp(0)
 * prefersReducedMotion ? setNow(amount) : start(amount, { durationMs: 1100 })
 * return <span>{value}</span>
 */
export function useCountUp(initialValue = 0): UseCountUpResult {
  const [value, setValue] = useState(initialValue)
  const rafRef = useRef<number | null>(null)

  const cancel = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const start = useCallback(
    (target: number, options: UseCountUpStartOptions = {}) => {
      cancel()
      const { durationMs = DEFAULT_COUNT_UP_DURATION_MS } = options
      const startTime = performance.now()
      function tick(now: number) {
        const elapsed = now - startTime
        const progress = Math.min(elapsed / durationMs, 1)
        const eased = easeOutCubic(progress)
        setValue(Math.round(eased * target))
        if (progress < 1) {
          rafRef.current = requestAnimationFrame(tick)
        } else {
          rafRef.current = null
        }
      }
      rafRef.current = requestAnimationFrame(tick)
    },
    [cancel],
  )

  const setNow = useCallback(
    (next: number) => {
      cancel()
      setValue(next)
    },
    [cancel],
  )

  useEffect(() => cancel, [cancel])

  return useMemo(() => ({ value, start, setNow }), [value, start, setNow])
}
