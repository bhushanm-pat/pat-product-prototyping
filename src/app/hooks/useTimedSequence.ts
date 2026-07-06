/**
 * useTimedSequence Hook
 *
 * Schedules a sequence of callbacks at specified delays with proper cleanup.
 * All timers are tracked in the shared timeout registry and cleared on unmount or dependency change.
 *
 * @module hooks/useTimedSequence
 *
 * @example
 * ```tsx
 * // Schedule phase transitions
 * useTimedSequence([
 *   { delay: 300, callback: () => setPhase('anticipation') },
 *   { delay: 600, callback: () => setPhase('burst') },
 *   { delay: 900, callback: () => setPhase('fan') },
 * ])
 * ```
 */

import { useEffect } from 'react'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'

export interface TimedStep {
  /** Delay in milliseconds from effect start */
  delay: number
  /** Callback to execute at this delay */
  callback: () => void
}

/**
 * Schedule multiple callbacks at specified delays with automatic cleanup.
 *
 * @param steps - Array of { delay, callback } to schedule
 * @param steps - Stable array of { delay, callback } to schedule
 */
export function useTimedSequence(steps: readonly TimedStep[]): void {
  const { clearTimeouts, scheduleTimeout } = useTimeoutRegistry()

  useEffect(() => {
    clearTimeouts()
    for (const step of steps) {
      scheduleTimeout(step.callback, step.delay)
    }

    return () => {
      clearTimeouts()
    }
  }, [steps, clearTimeouts, scheduleTimeout])
}
