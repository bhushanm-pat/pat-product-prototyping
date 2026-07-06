/**
 * useCountdownEngine (internal)
 *
 * Shared countdown core for the countdown hook family. NOT exported to callers —
 * use the public adapters (`useCountdown`, `useCountdownTimer`) instead.
 *
 * Owns the single `useCurrentTime` subscription and the fire-once-and-reset
 * `onExpire` ref machinery that both `useCountdown` and `useCountdownTimer`
 * implement today:
 * - `hasExpiredRef` is reset whenever `targetMs` changes (a new timer).
 * - the latest `onExpire` callback is kept in a ref so it never triggers re-runs.
 * - `onExpire` fires exactly once when the timer crosses into the expired state.
 */

import { useEffect, useRef, useState } from 'react'

import { useCurrentTime } from '../useCurrentTime'

export interface UseCountdownEngineOptions {
  /** Fired exactly once when the timer crosses into the expired state. */
  onExpire?: () => void
  /** Tick interval in ms (passed through to `useCurrentTime`). Defaults to 1000. */
  intervalMs?: number
  /**
   * Whether the timer is active. When false, no tick runs and `onExpire`
   * never fires. Defaults to true.
   */
  enabled?: boolean
  /**
   * When true, the internal tick stops once the timer has expired (the
   * `useCountdown` optimization). When false, the tick keeps running while
   * `enabled` (the `useCountdownTimer` behavior). Defaults to false.
   */
  stopTickOnExpire?: boolean
}

export interface UseCountdownEngineResult {
  /** Current refreshed `Date.now()` snapshot driving the countdown. */
  nowMs: number
  /** Milliseconds remaining (clamped to 0), or 0 when disabled. */
  timeLeftMs: number
  /** True when disabled or when the target has been reached. */
  isExpired: boolean
}

/**
 * Core countdown engine shared by the countdown adapter hooks.
 *
 * @param targetMs - Target expiry timestamp in ms. Pass null to disable.
 * @param options - Engine options (see {@link UseCountdownEngineOptions}).
 * @returns `{ nowMs, timeLeftMs, isExpired }`.
 */
export function useCountdownEngine(
  targetMs: number | null,
  options: UseCountdownEngineOptions = {},
): UseCountdownEngineResult {
  const { onExpire, intervalMs = 1000, enabled = true, stopTickOnExpire = false } = options

  const onExpireRef = useRef(onExpire)
  const hasExpiredRef = useRef(false)
  const [hasExpired, setHasExpired] = useState(false)

  onExpireRef.current = onExpire

  // Reset fire-once tracking whenever a new timer target is set.
  useEffect(() => {
    hasExpiredRef.current = false
    setHasExpired(false)
  }, [targetMs])

  const tickEnabled = enabled && (!stopTickOnExpire || !hasExpired)
  const { nowMs } = useCurrentTime({ enabled: tickEnabled, intervalMs })

  // A finite target yields the clamped remaining ms; a non-finite target
  // (e.g. an unparseable date) is treated as already expired with 0 left.
  const hasFiniteTarget = targetMs != null && Number.isFinite(targetMs)
  const timeLeftMs = enabled && hasFiniteTarget ? Math.max(0, targetMs - nowMs) : 0
  const isExpired = !enabled || targetMs == null || !hasFiniteTarget || timeLeftMs <= 0

  // Fire `onExpire` once when crossing into expired, reset on target change.
  useEffect(() => {
    if (!enabled || targetMs == null || !isExpired || hasExpiredRef.current) return

    hasExpiredRef.current = true
    setHasExpired(true)
    onExpireRef.current?.()
  }, [enabled, targetMs, isExpired])

  return { nowMs, timeLeftMs, isExpired }
}
