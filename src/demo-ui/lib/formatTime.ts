/**
 * Time formatting utilities for the demo UI.
 */

/**
 * Formats remaining time in human-readable format.
 * - Under 1 hour: mm:ss
 * - 1-24 hours: Xh Ym
 * - Over 24 hours: Xd Yh
 */
export function formatTimeRemaining(expiresAt: number): string {
  const remaining = Math.max(0, expiresAt - Date.now())
  const totalSeconds = Math.floor(remaining / 1000)
  const totalMinutes = Math.floor(totalSeconds / 60)
  const totalHours = Math.floor(totalMinutes / 60)
  const days = Math.floor(totalHours / 24)

  if (totalHours >= 24) {
    const hours = totalHours % 24
    return `${String(days)}d ${String(hours)}h`
  }
  if (totalMinutes >= 60) {
    const minutes = totalMinutes % 60
    return `${String(totalHours)}h ${String(minutes)}m`
  }
  const seconds = totalSeconds % 60
  return `${String(totalMinutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}
