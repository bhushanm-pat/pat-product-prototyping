/**
 * Tournament Formatting Utilities
 *
 * Shared formatting functions for tournament display across components.
 * Centralizes time and currency formatting to ensure consistency.
 *
 * @example
 * ```tsx
 * import { formatTimeRemaining, formatAmount } from '@/app/utils/tournament/formatters'
 *
 * const timeLeft = formatTimeRemaining(tournament.endDate)
 * const prizeDisplay = formatAmount(tournament.prizePool.sc)
 * ```
 */

import { formatCompact } from '@/app/utils/formatUtils'
import { formatCountdownVerbose, formatCountdownWithSuffix } from '@/app/utils/timeFormatters'

/**
 * Format time remaining until a given end date.
 *
 * Production format (from @patrianna-ui-features/tournaments):
 * - "00:00" if past due
 * - "X days" for 2+ days remaining
 * - "1 day" for 1 day remaining
 * - "HH:MM:SS" for 1-24 hours remaining
 * - "MM:SS" for less than 60 minutes
 *
 * Delegates to centralized formatCountdownVerbose utility.
 *
 * @param endDate - ISO date string for the end time
 * @returns Formatted time remaining string
 *
 * @example
 * ```tsx
 * formatTimeRemaining('2025-12-31T23:59:59Z') // "5 days" or "21:09:09" etc.
 * ```
 */
export const formatTimeRemaining = formatCountdownVerbose

/**
 * Format time remaining with descriptive suffix.
 *
 * Similar to formatTimeRemaining but with "left" suffix for dialog headers.
 * Delegates to centralized formatCountdownWithSuffix utility.
 *
 * @param endDate - ISO date string for the end time
 * @returns Formatted time remaining with suffix
 *
 * @example
 * ```tsx
 * formatTimeRemainingVerbose('2025-12-31T23:59:59Z') // "5 days left"
 * ```
 */
export const formatTimeRemainingVerbose = formatCountdownWithSuffix

/**
 * Format currency amount for compact display.
 *
 * Delegates to centralized formatCompact utility.
 * @see {@link formatCompact} from '@/app/utils/formatUtils'
 *
 * @param amount - Numeric currency amount
 * @returns Formatted amount string (e.g., "1.5K" or "500")
 *
 * @example
 * ```tsx
 * formatAmount(1500) // "1.5K"
 * formatAmount(500)  // "500"
 * ```
 */
export const formatAmount = formatCompact
