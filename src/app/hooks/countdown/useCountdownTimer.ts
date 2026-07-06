import { getTimeDiff, formatCountdownCompact, type TimeDiff } from '@/app/utils/timeFormatters'
import { useCountdownEngine } from './useCountdownEngine'

/**
 * Formatter function type for countdown display
 */
export type CountdownFormatter = (diff: TimeDiff) => string

/**
 * Options for the countdown timer hook
 */
export interface CountdownTimerOptions {
  /** Optional callback when countdown reaches zero */
  onCountdownEnd?: () => void
  /** Custom formatter function (defaults to formatCountdownCompact) */
  formatter?: CountdownFormatter
  /** Text to display when expired (defaults to "Expired") */
  expiredText?: string
}

/**
 * Shared countdown timer hook for home feature icons.
 *
 * Returns ONLY the time value (no prefix) like production:
 * - More than 24 hours: "6d 4h"
 * - Less than 24 hours: "23:55:07"
 * - Expired: "Expired"
 *
 * The "Ends in" prefix is added by dialog components, NOT here.
 *
 * @param endTime - Target time as ISO string or timestamp
 * @param optionsOrCallback - Options object or legacy callback
 * @returns Formatted time string
 *
 * @example
 * ```tsx
 * // Simple usage
 * const timeLeft = useCountdownTimer(endTime)
 *
 * // With callback
 * const timeLeft = useCountdownTimer(endTime, { onCountdownEnd: handleEnd })
 *
 * // With custom formatter
 * const timeLeft = useCountdownTimer(endTime, { formatter: formatCountdownVerbose })
 *
 * // Legacy callback syntax (backwards compatible)
 * const timeLeft = useCountdownTimer(endTime, handleEnd)
 * ```
 */
export function useCountdownTimer(
  endTime: string | number,
  optionsOrCallback?: CountdownTimerOptions | (() => void),
): string {
  // Support legacy callback signature for backwards compatibility
  const options: CountdownTimerOptions =
    typeof optionsOrCallback === 'function' ? { onCountdownEnd: optionsOrCallback } : (optionsOrCallback ?? {})

  const { onCountdownEnd, formatter = formatCountdownCompact, expiredText = 'Expired' } = options

  // Engine owns the (always-on) tick and the fire-once `onCountdownEnd` machinery.
  // It always ticks here (no `enabled`/`stopTickOnExpire`), matching the original.
  const targetMs = toTargetMs(endTime)
  const { nowMs } = useCountdownEngine(targetMs, { onExpire: onCountdownEnd, intervalMs: 1000 })

  // Display is still derived from `getTimeDiff` so the formatter/expiredText
  // contract is byte-for-byte unchanged.
  const diff = getTimeDiff(endTime, nowMs)
  return diff.isExpired ? expiredText : formatter(diff)
}

/**
 * Resolve an ISO string or timestamp to the numeric target used by the engine,
 * matching `getTimeDiff`'s parsing. Unparseable input yields `NaN`, which the
 * engine treats as already expired (so `onCountdownEnd` still fires once).
 */
function toTargetMs(endTime: string | number): number {
  return typeof endTime === 'string' ? new Date(endTime).getTime() : endTime
}
