/**
 * Deal Period Validation & Formatting
 *
 * Shared utilities for validating and formatting deal history periods.
 * Used by both app (CreatorProfilePage, DealHistoryDialog) and
 * backoffice (DealHistorySection) domains.
 *
 * @module shared/utils/dealValidation
 */

import type { DealPeriod, DealValidationResult } from '@/shared/types/deal'
import { createTimestampId } from '@/shared/utils/ids'

/* ─── Internal helpers ─── */

function pad2(value: number): string {
  return value.toString().padStart(2, '0')
}

function buildIsoDate(year: number, month: number, day: number): string {
  return `${year.toString()}-${pad2(month)}-${pad2(day)}`
}

function addDays(isoDate: string, days: number): string {
  const [year = 0, month = 0, day = 0] = isoDate.split('-').map(Number)
  const date = new Date(year, month - 1, day)
  date.setDate(date.getDate() + days)
  return buildIsoDate(date.getFullYear(), date.getMonth() + 1, date.getDate())
}

function pushDealError(
  errors: DealValidationResult['errors'],
  periodId: string,
  field: DealValidationResult['errors'][number]['field'],
  message: string,
): void {
  errors.push({ periodId, field, message })
}

function validatePeriodFields(period: DealPeriod, errors: DealValidationResult['errors']): void {
  if (period.revSharePercent < 0 || period.revSharePercent > 100) {
    pushDealError(errors, period.id, 'revSharePercent', 'Revenue share must be between 0% and 100%.')
  }
  if (period.fixedFee < 0) {
    pushDealError(errors, period.id, 'fixedFee', 'Fixed fee cannot be negative.')
  }
  if (period.endDate !== null && period.startDate >= period.endDate) {
    pushDealError(errors, period.id, 'endDate', 'End date must be after start date.')
  }
}

function validateOpenEndedPeriods(sorted: DealPeriod[], errors: DealValidationResult['errors']): void {
  const openEnded = sorted.filter((p) => p.endDate === null)
  if (openEnded.length > 1) {
    openEnded.forEach((period) => {
      pushDealError(errors, period.id, 'endDate', 'Only one period can be ongoing (no end date).')
    })
  }

  const lastSorted = sorted[sorted.length - 1]
  const firstOpenEnded = openEnded[0]
  if (openEnded.length === 1 && lastSorted && firstOpenEnded && lastSorted.id !== firstOpenEnded.id) {
    pushDealError(errors, firstOpenEnded.id, 'endDate', 'The ongoing period (no end date) must be the last period.')
  }
}

function validatePeriodSequence(sorted: DealPeriod[], errors: DealValidationResult['errors']): void {
  for (let i = 0; i < sorted.length - 1; i++) {
    const current = sorted[i]
    const next = sorted[i + 1]
    if (!current || !next || current.endDate === null) continue

    validatePeriodTransition(current, current.endDate, next, errors)
  }
}

function validatePeriodTransition(
  current: DealPeriod,
  currentEndDate: string,
  next: DealPeriod,
  errors: DealValidationResult['errors'],
): void {
  if (next.startDate <= currentEndDate) {
    pushDealError(
      errors,
      next.id,
      'startDate',
      'Period overlaps with the previous period (ends ' + currentEndDate + ').',
    )
  }

  const expectedNextStart = addDays(currentEndDate, 1)
  if (next.startDate > expectedNextStart) {
    pushDealError(
      errors,
      next.id,
      'startDate',
      'There is a gap between ' + currentEndDate + ' and ' + next.startDate + '. Periods must be contiguous.',
    )
  }
}

/* ─── Public API ─── */

/**
 * Format an ISO date string (YYYY-MM-DD) to a human-readable short date.
 *
 * @param isoDate - e.g. "2025-01-01"
 * @returns e.g. "Jan 1, 2025"
 */
export function formatDealDate(isoDate: string): string {
  const [year = 0, month = 0, day = 0] = isoDate.split('-').map(Number)
  return new Date(year, month - 1, day).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  })
}

/**
 * Format a DealPeriod's date range as a human-readable string.
 *
 * @param period - The deal period to format
 * @returns e.g. "Jan 1, 2025 – Sep 30, 2025" or "Oct 1, 2025 – Present"
 */
export function formatDealPeriodRange(period: DealPeriod): string {
  const start = formatDealDate(period.startDate)
  const end = period.endDate ? formatDealDate(period.endDate) : 'Present'
  return `${start} – ${end}`
}

/**
 * Generate a simple unique ID for new deal periods.
 * Uses a timestamp + random suffix – adequate for a mock prototype.
 */
export function generateDealPeriodId(): string {
  return createTimestampId('deal', { suffixLength: 5 })
}

/**
 * Validate a set of DealPeriod entries for correctness.
 *
 * Rules:
 * 1. Each period must have startDate < endDate (or endDate null)
 * 2. revSharePercent must be in [0, 100]
 * 3. fixedFee must be >= 0
 * 4. Periods must not overlap
 * 5. There must be no gaps between consecutive periods
 * 6. At most one period may have endDate === null, and it must be the last one
 *
 * @param periods - The deal history to validate (any order; will be sorted internally)
 * @returns A DealValidationResult with errors and warnings
 */
export function validateDealHistory(periods: DealPeriod[]): DealValidationResult {
  const errors: DealValidationResult['errors'] = []
  const warnings: DealValidationResult['warnings'] = []

  if (periods.length === 0) {
    return { valid: true, errors: [], warnings: [] }
  }

  // Sort by startDate ascending for sequential checks
  const sorted = [...periods].sort((a, b) => a.startDate.localeCompare(b.startDate))

  sorted.forEach((period) => {
    validatePeriodFields(period, errors)
  })
  validateOpenEndedPeriods(sorted, errors)
  validatePeriodSequence(sorted, errors)

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  }
}
