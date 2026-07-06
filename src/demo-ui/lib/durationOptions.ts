/**
 * Shared Duration Formatting
 *
 * Common duration formatting used across simulator tabs (questlines, random rewards).
 */

/**
 * Formats duration in minutes to human-readable string
 * @param minutes - Duration in minutes (can be fractional)
 * @returns Formatted string like "30 sec", "5 min", "1h", "24h", "3 days"
 */
export function formatDuration(minutes: number): string {
  if (minutes < 1) {
    return `${String(Math.round(minutes * 60))} sec`
  }
  if (minutes < 60) {
    return `${String(minutes)} min`
  }
  if (minutes < 1440) {
    return `${String(Math.round(minutes / 60))}h`
  }
  const days = Math.round(minutes / 1440)
  return days === 1 ? '1 day' : `${String(days)} days`
}
