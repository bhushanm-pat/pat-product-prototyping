/**
 * Creator Earnings Utilities
 *
 * Mirrors the production earnings calculation from:
 *   backend/creator-service/server/src/main/java/creator/handlers/GetCreatorCurrentEarningsRequestHandler.java
 *
 * Formula per completed calendar day:
 *   earned = (rawPurchaseAmount × purchaseMultiplier × revSharePercent/100) + dailyProRatedFixedFee
 *
 * dailyProRatedFixedFee = fixedFee / daysInMonth
 *
 * The active deal for a given date is the DealPeriod whose [startDate, endDate] range
 * covers that date. If no deal covers a day, that day contributes zero earnings.
 */

import type { DealPeriod } from '@/shared/types/deal'

// Re-export shared validation/formatting so existing app consumers don't need to change imports
export {
  validateDealHistory,
  formatDealPeriodRange,
  formatDealDate,
  generateDealPeriodId,
} from '@/shared/utils/dealValidation'

/** Default purchase multiplier (mirrors CREATOR_EARNING_CALCULATIONS_PURCHASE_MULTIPLIER) */
const DEFAULT_PURCHASE_MULTIPLIER = 1.0

function pad2(value: number): string {
  return value.toString().padStart(2, '0')
}

function buildIsoDate(year: number, month: number, day: number): string {
  return `${year.toString()}-${pad2(month)}-${pad2(day)}`
}

function parseYearMonth(isoDate: string): { year: number; month: number } {
  const [yearStr = '0', monthStr = '0'] = isoDate.split('-')
  return { year: parseInt(yearStr, 10), month: parseInt(monthStr, 10) }
}

function compareYearMonth(left: { year: number; month: number }, right: { year: number; month: number }): -1 | 0 | 1 {
  if (left.year < right.year) return -1
  if (left.year > right.year) return 1
  if (left.month < right.month) return -1
  if (left.month > right.month) return 1
  return 0
}

function resolveTargetMonth(
  purchasesByDay: Record<string, number>,
  now: Date,
): { year: number; month: number; daysInMonth: number; completedDays: number } {
  const purchaseDates = Object.keys(purchasesByDay).sort()
  const firstPurchaseDate = purchaseDates[0]
  const target =
    firstPurchaseDate != null
      ? parseYearMonth(firstPurchaseDate)
      : {
          year: now.getFullYear(),
          month: now.getMonth() + 1,
        }

  const daysInMonth = new Date(target.year, target.month, 0).getDate()
  const nowMonth = { year: now.getFullYear(), month: now.getMonth() + 1 }
  const monthRelation = compareYearMonth(target, nowMonth)

  const completedDays = monthRelation === 0 ? now.getDate() : monthRelation < 0 ? daysInMonth : 0

  return {
    ...target,
    daysInMonth,
    completedDays: Math.max(0, Math.min(completedDays, daysInMonth)),
  }
}

function roundToUsd(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

/**
 * Find which DealPeriod was active on a specific calendar date.
 *
 * @param dealHistory - Full deal history, any order
 * @param date        - ISO date string (YYYY-MM-DD)
 * @returns The matching DealPeriod, or null if none covers the date
 */
export function getActiveDealForDate(dealHistory: DealPeriod[], date: string): DealPeriod | null {
  for (const period of dealHistory) {
    if (date < period.startDate) continue
    if (period.endDate !== null && date > period.endDate) continue
    return period
  }
  return null
}

/**
 * Calculate estimated earnings for the month represented by purchasesByDay.
 * Each day's earnings use whichever deal was active on that calendar date.
 *
 * @param dealHistory        - Full deal history
 * @param purchasesByDay     - Map of ISO date → raw USD purchase amount for that day
 * @param purchaseMultiplier - Multiplier applied to raw purchases (default: 1.0)
 * @param now                - Current date used to determine completed days
 * @returns Total estimated earnings as a number (USD)
 */
export function calculateMonthlyEarnings(
  dealHistory: DealPeriod[],
  purchasesByDay: Record<string, number>,
  purchaseMultiplier: number = DEFAULT_PURCHASE_MULTIPLIER,
  now: Date = new Date(),
): number {
  const { year, month, daysInMonth, completedDays } = resolveTargetMonth(purchasesByDay, now)
  if (completedDays === 0) return 0

  let total = 0

  for (let day = 1; day <= completedDays; day++) {
    const date = buildIsoDate(year, month, day)
    const deal = getActiveDealForDate(dealHistory, date)
    if (!deal) continue

    const rawAmount = purchasesByDay[date] ?? 0
    const revShareEarned = rawAmount * purchaseMultiplier * (deal.revSharePercent / 100)
    const dailyFixedFee = deal.fixedFee / daysInMonth

    total += revShareEarned + dailyFixedFee
  }

  return roundToUsd(total)
}

/**
 * Format a numeric USD amount to a locale string with two decimal places.
 *
 * @param amount - USD amount
 * @returns e.g. "1,234.56"
 */
export function formatCurrency(amount: number): string {
  return amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}
