/** Thousands-separator integer formatter for pager labels and counts. */
export function formatInt(n: number): string {
  return nonNegativeInt(n).toLocaleString('en-US')
}

/**
 * Format the visible range for a zero-based paged result set.
 * Returns an empty string when the result set has no rows.
 */
export function pagerRangeLabel(input: { offset: number; rowsOnPage: number; totalCount: number }): string {
  const offset = nonNegativeInt(input.offset)
  const rowsOnPage = nonNegativeInt(input.rowsOnPage)
  const totalCount = nonNegativeInt(input.totalCount)
  if (totalCount <= 0) return ''
  if (rowsOnPage <= 0) return ''
  if (offset >= totalCount) return ''
  const start = offset + 1
  const end = Math.min(offset + rowsOnPage, totalCount)
  return `Showing ${formatInt(start)}–${formatInt(end)} of ${formatInt(totalCount)}`
}

/** Clamp pager display inputs to a finite non-negative integer. */
function nonNegativeInt(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.max(0, Math.floor(value))
}
