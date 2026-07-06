/**
 * Deal Period Types
 *
 * Shared types used by both app (CreatorProfilePage, DealHistoryDialog)
 * and backoffice (DealHistorySection) domains.
 *
 * @module shared/types/deal
 */

/**
 * A single time-bounded deal period defining rev share and fixed fee.
 * Periods must be contiguous (no gaps, no overlaps); at most one may have
 * a null endDate (the currently active / open-ended deal).
 */
export interface DealPeriod {
  /** Unique identifier for the period (UUID or generated key) */
  id: string
  /** ISO date string – first day the deal applies (inclusive) */
  startDate: string
  /** ISO date string – last day the deal applies (inclusive), null = ongoing */
  endDate: string | null
  /** Creator revenue share percentage, 0–100 */
  revSharePercent: number
  /** Monthly fixed fee paid to the creator in USD */
  fixedFee: number
}

/**
 * Validation result returned by validateDealHistory().
 */
export interface DealValidationResult {
  valid: boolean
  errors: Array<{ periodId: string; field: string; message: string }>
  warnings: string[]
}
