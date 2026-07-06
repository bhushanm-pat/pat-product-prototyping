/**
 * Canonical subtitle copy for `<ListShell subtitle>` across every list page.
 * Replaces the verbatim 4-line `buildSubtitle(total, isFetching)` helper
 * that 18 list pages declared independently.
 *
 *   - `total > 0`            → `"N total"`
 *   - else `isFetching`      → `"Loading…"`
 *   - else                   → `"0 results"`
 *
 * AccountSearchPanel intentionally diverges (custom "Searching… / No results /
 * N result(s)" copy) and keeps its own variant.
 */
export function formatListSubtitle(total: number, isFetching: boolean): string {
  if (total > 0) return `${String(total)} total`
  return isFetching ? 'Loading…' : '0 results'
}
