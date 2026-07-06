/**
 * Canonical formatters for the table cells across every list view.
 *
 * Two shapes:
 *   - date-only:        `YYYY-MM-DD`         (e.g. created/modified columns)
 *   - date + minutes:   `YYYY-MM-DD HH:MM`   (e.g. instance lifecycle ts)
 *
 * Both are UTC-anchored so two viewers in different timezones see the same
 * cell. Both follow the same null-safety contract used by every list:
 *
 *   - empty / null / undefined → ''
 *   - unparseable input        → echo the raw input back (so a bad row
 *                                surfaces the offending value rather than
 *                                rendering "Invalid Date")
 *   - valid ISO timestamp      → formatted form
 *
 * Centralising these closes a 17-instance duplication across the
 * `*List/columns.tsx` files. See the corresponding `*.test.ts` for the
 * locked-in contract.
 */

/** UTC-formatted `YYYY-MM-DD` for a column cell. */
export function formatIsoAsDate(iso: string | null | undefined): string {
  return formatIsoForDisplay(iso, (date) => date.toISOString().slice(0, 10))
}

/** UTC-formatted `YYYY-MM-DD HH:MM` (no seconds) for a column cell. */
export function formatIsoAsDateTime(iso: string | null | undefined): string {
  return formatIsoForDisplay(iso, (date) => date.toISOString().slice(0, 16).replace('T', ' '))
}

function formatIsoForDisplay(iso: string | null | undefined, formatDate: (date: Date) => string): string {
  if (iso === null || iso === undefined || iso.length === 0) return ''
  if (hasImpossibleIsoDatePrefix(iso)) return iso

  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return iso

  return formatDate(date)
}

/** Detect date prefixes that JS Date would otherwise normalize into another day. */
function hasImpossibleIsoDatePrefix(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:$|T|\s)/u.exec(value)
  if (match === null) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return true
  return day < 1 || day > daysInMonth(year, month)
}

/** Days in a 1-based UTC calendar month. */
function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate()
}
