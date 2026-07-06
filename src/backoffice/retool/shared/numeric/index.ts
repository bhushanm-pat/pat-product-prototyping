/**
 * Tiny numeric input parsers shared across editor `<Input type="number">`
 * onChange handlers. Pure TypeScript; no React.
 *
 * Differences from `@/backoffice/retool/shared/retool` `readNumber` / `readNullableNumber`:
 *   - These accept only strings (input.target.value); no boolean / number
 *     fallthrough.
 *   - Empty input collapses to `null`, not the numeric default.
 *   - Use `Number.parseInt` / `Number.parseFloat` so partial numeric
 *     prefixes (e.g. user mid-typing "1.") still parse — matching the
 *     prod admin behaviour where the editor accepts the prefix and lets
 *     the validator complain on save.
 *
 * Use `readNullableNumber` from `@/backoffice/retool/shared/retool` instead when coercing a
 * Retool jsonb cell value (which arrives as a typed JS value, not a
 * string).
 */

/** Parse an integer-shaped string; empty / non-numeric input → null. */
export function parseOptionalInt(raw: string): number | null {
  if (raw.length === 0) return null
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) ? n : null
}

/** Parse a float-shaped string; empty / non-numeric input → null. */
export function parseOptionalFloat(raw: string): number | null {
  if (raw.length === 0) return null
  const n = Number.parseFloat(raw)
  return Number.isFinite(n) ? n : null
}

/** Parse a selected id string into a positive integer; empty / invalid input → null. */
export function parsePositiveInt(raw: string | null | undefined): number | null {
  if (raw === null || raw === undefined || raw.length === 0) return null
  const parsed = Number(raw)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}
