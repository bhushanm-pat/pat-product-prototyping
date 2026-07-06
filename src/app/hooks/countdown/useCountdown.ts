/**
 * useCountdown Hook
 *
 * Countdown hook for the new shop page (/shop-new).
 * Returns rich state including urgency/warning flags and formatted display.
 *
 * @example
 * ```tsx
 * const { formatted, isExpired, isUrgent, isWarning, timeLeft } = useCountdown(expiresAt)
 * // formatted: "2h 34m 12s" | "34m 12s" | "12s"
 * // isWarning: true when < 1 hour
 * // isUrgent: true when < 5 minutes
 * ```
 */

import { useMemo } from 'react'

import { useCountdownEngine } from './useCountdownEngine'

/** 5 minutes in ms */
const URGENT_THRESHOLD = 5 * 60 * 1000
/** 1 hour in ms */
const WARNING_THRESHOLD = 60 * 60 * 1000

export interface CountdownResult {
  /** Milliseconds remaining */
  timeLeft: number
  /** Formatted display string (e.g., "2h 34m 12s") */
  formatted: string
  /** Timer has reached zero */
  isExpired: boolean
  /** Less than 5 minutes remaining */
  isUrgent: boolean
  /** Less than 1 hour remaining */
  isWarning: boolean
}

/**
 * Format milliseconds into a compact countdown string.
 * "2h 34m 12s" when hours > 0, "34m 12s" when < 1 hour, "12s" when < 1 minute.
 */
function formatCountdown(ms: number): string {
  if (ms <= 0) return '0s'

  const totalSeconds = Math.floor(ms / 1000)
  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const seconds = totalSeconds % 60

  if (hours > 0) {
    return `${String(hours)}h ${String(minutes)}m ${String(seconds)}s`
  }
  if (minutes > 0) {
    return `${String(minutes)}m ${String(seconds)}s`
  }
  return `${String(seconds)}s`
}

/**
 * Countdown hook with urgency state for the new shop timers.
 *
 * @param expiresAt - Unix timestamp (ms) when the timer expires. Pass null/undefined to disable.
 * @param onExpire - Optional callback fired once when timer reaches zero.
 */
export function useCountdown(expiresAt: number | null | undefined, onExpire?: () => void): CountdownResult {
  const targetMs = expiresAt ?? null

  // `stopTickOnExpire` reproduces the original tick-enable optimization:
  // no tick while disabled (null target) or after the timer has expired.
  const { timeLeftMs, isExpired } = useCountdownEngine(targetMs, {
    onExpire,
    intervalMs: 1000,
    enabled: targetMs != null,
    stopTickOnExpire: true,
  })

  return useMemo(() => {
    if (targetMs == null) {
      return { timeLeft: 0, formatted: '', isExpired: true, isUrgent: false, isWarning: false }
    }

    return {
      timeLeft: timeLeftMs,
      formatted: isExpired ? '0s' : formatCountdown(timeLeftMs),
      isExpired,
      isUrgent: !isExpired && timeLeftMs < URGENT_THRESHOLD,
      isWarning: !isExpired && timeLeftMs < WARNING_THRESHOLD,
    }
  }, [targetMs, timeLeftMs, isExpired])
}
