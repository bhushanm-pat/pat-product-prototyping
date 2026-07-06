/**
 * Time Formatting Utilities
 *
 * Centralized time and countdown formatting functions.
 * Provides consistent time display across the application.
 *
 * @example
 * ```tsx
 * import {
 *   getTimeDiff,
 *   formatCountdownCompact,
 *   formatCountdownVerbose,
 *   formatExpirationRelative
 * } from '@/app/utils/timeFormatters'
 *
 * const diff = getTimeDiff(endTime)
 * if (diff.isExpired) return 'Expired'
 *
 * formatCountdownCompact(diff)    // "6d 4h" or "23:55:07"
 * formatCountdownVerbose(diff)    // "5 days" or "21:09:09"
 * formatExpirationRelative(diff)  // "2 days" or "3h 45m"
 * ```
 */

// =============================================================================
// TYPES
// =============================================================================

/**
 * Time difference breakdown
 */
export interface TimeDiff {
  /** Total milliseconds remaining */
  totalMs: number
  /** Days remaining */
  days: number
  /** Hours remaining (0-23) */
  hours: number
  /** Minutes remaining (0-59) */
  minutes: number
  /** Seconds remaining (0-59) */
  seconds: number
  /** Whether the time has passed */
  isExpired: boolean
}

// =============================================================================
// CORE CALCULATION
// =============================================================================

/**
 * Calculate time difference from now to a target time.
 *
 * @param endTime - Target time as ISO string, timestamp, or Date
 * @param nowMs - Current timestamp used for deterministic formatting
 * @returns TimeDiff breakdown of remaining time
 *
 * @example
 * ```tsx
 * const diff = getTimeDiff('2025-12-31T23:59:59Z')
 * console.log(diff.days, diff.hours, diff.minutes, diff.seconds)
 * ```
 */
export function getTimeDiff(endTime: string | number | Date, nowMs = Date.now()): TimeDiff {
  const targetTime =
    typeof endTime === 'string'
      ? new Date(endTime).getTime()
      : typeof endTime === 'number'
        ? endTime
        : endTime.getTime()

  if (!Number.isFinite(targetTime)) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    }
  }

  const totalMs = targetTime - nowMs

  if (totalMs <= 0) {
    return {
      totalMs: 0,
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isExpired: true,
    }
  }

  const days = Math.floor(totalMs / (1000 * 60 * 60 * 24))
  const hours = Math.floor((totalMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((totalMs % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((totalMs % (1000 * 60)) / 1000)

  return {
    totalMs,
    days,
    hours,
    minutes,
    seconds,
    isExpired: false,
  }
}

// =============================================================================
// FORMATTERS
// =============================================================================

/**
 * Format countdown in compact format for icons/badges.
 *
 * Output format:
 * - More than 24 hours: "6d 4h"
 * - Less than 24 hours: "23:55:07"
 * - Expired: "Expired"
 *
 * @param diff - TimeDiff or endTime to format
 * @returns Formatted string
 *
 * @example
 * ```tsx
 * formatCountdownCompact(getTimeDiff(endTime)) // "6d 4h" or "23:55:07"
 * formatCountdownCompact(endTime)              // Same, calculates diff internally
 * ```
 */
export function formatCountdownCompact(diff: TimeDiff | string | number | Date): string {
  const timeDiff = isTimeDiff(diff) ? diff : getTimeDiff(diff)

  if (timeDiff.isExpired) return 'Expired'

  if (timeDiff.days > 0) {
    return `${String(timeDiff.days)}d ${String(timeDiff.hours)}h`
  }

  return `${pad(timeDiff.hours)}:${pad(timeDiff.minutes)}:${pad(timeDiff.seconds)}`
}

/**
 * Format countdown in verbose format for tournament/dialog headers.
 *
 * Output format:
 * - >= 2 days: "5 days"
 * - 1 day: "1 day"
 * - >= 1 hour: "HH:MM:SS"
 * - < 1 hour: "MM:SS"
 * - Expired: "00:00"
 *
 * @param diff - TimeDiff or endTime to format
 * @returns Formatted string
 *
 * @example
 * ```tsx
 * formatCountdownVerbose(getTimeDiff(endTime)) // "5 days" or "21:09:09"
 * ```
 */
export function formatCountdownVerbose(diff: TimeDiff | string | number | Date): string {
  const timeDiff = isTimeDiff(diff) ? diff : getTimeDiff(diff)

  if (timeDiff.isExpired) return '00:00'

  if (timeDiff.days >= 2) return `${String(timeDiff.days)} days`
  if (timeDiff.days === 1) return '1 day'

  if (timeDiff.hours >= 1) {
    return `${pad(timeDiff.hours)}:${pad(timeDiff.minutes)}:${pad(timeDiff.seconds)}`
  }

  return `${pad(timeDiff.minutes)}:${pad(timeDiff.seconds)}`
}

/**
 * Format countdown with "left" suffix for dialog headers.
 *
 * Output format:
 * - >= 2 days: "5 days left"
 * - 1 day: "1 day left"
 * - < 1 day: "HH:MM left"
 * - Expired: "Ended"
 *
 * @param diff - TimeDiff or endTime to format
 * @returns Formatted string with suffix
 */
export function formatCountdownWithSuffix(diff: TimeDiff | string | number | Date): string {
  const timeDiff = isTimeDiff(diff) ? diff : getTimeDiff(diff)

  if (timeDiff.isExpired) return 'Ended'

  if (timeDiff.days >= 2) return `${String(timeDiff.days)} days left`
  if (timeDiff.days === 1) return '1 day left'

  return `${pad(timeDiff.hours)}:${pad(timeDiff.minutes)} left`
}

/**
 * Format expiration in human-readable relative format.
 *
 * Output format:
 * - >= 1 day: "X day(s)"
 * - < 1 day: "Xh Xm"
 * - Expired: "Expired"
 *
 * Used for free spins expiration display.
 *
 * @param diff - TimeDiff or endTime to format
 * @returns Human-readable relative time
 *
 * @example
 * ```tsx
 * formatExpirationRelative(timestamp) // "2 days" or "3h 45m"
 * ```
 */
export function formatExpirationRelative(diff: TimeDiff | string | number | Date): string {
  const timeDiff = isTimeDiff(diff) ? diff : getTimeDiff(diff)

  if (timeDiff.isExpired) return 'Expired'

  if (timeDiff.days > 0) {
    return `${String(timeDiff.days)} day${timeDiff.days > 1 ? 's' : ''}`
  }

  return `${String(timeDiff.hours)}h ${String(timeDiff.minutes)}m`
}

// =============================================================================
// HELPERS
// =============================================================================

/**
 * Pad number with leading zero
 */
function pad(n: number): string {
  return String(n).padStart(2, '0')
}

/**
 * Type guard for TimeDiff
 */
function isTimeDiff(value: unknown): value is TimeDiff {
  return typeof value === 'object' && value !== null && 'totalMs' in value && 'isExpired' in value
}
