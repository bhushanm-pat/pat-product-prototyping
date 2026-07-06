/**
 * Tournament Countdown Hook
 *
 * Provides live-updating time remaining for tournament end dates.
 * Uses verbose format ("5 days", "21:09:09") suitable for tournament displays.
 *
 * This hook is a convenience wrapper around useCountdownTimer with the verbose formatter.
 *
 * @example
 * ```tsx
 * function TournamentTimer({ endDate }: { endDate: string }) {
 *   const timeLeft = useTournamentCountdown(endDate)
 *   return <span>{timeLeft}</span>
 * }
 * ```
 */

import { formatCountdownVerbose } from '@/app/utils/timeFormatters'
import { useCountdownTimer } from './countdown/useCountdownTimer'

/**
 * Hook that returns live-updating time remaining until tournament end.
 *
 * Uses verbose format for tournament/dialog headers:
 * - >= 2 days: "5 days"
 * - 1 day: "1 day"
 * - >= 1 hour: "HH:MM:SS"
 * - < 1 hour: "MM:SS"
 * - Expired: "00:00"
 *
 * @param endDate - ISO date string for tournament end time
 * @returns Formatted time remaining string that updates every second
 *
 * @example
 * ```tsx
 * const timeLeft = useTournamentCountdown('2025-12-31T23:59:59Z')
 * // Returns "5 days", "23:45:30", "00:00", etc. and updates every second
 * ```
 */
export function useTournamentCountdown(endDate: string): string {
  return useCountdownTimer(endDate, {
    formatter: formatCountdownVerbose,
    expiredText: '00:00',
  })
}
