/**
 * Tiny cell-level coercers for raw values arriving via Retool query state.
 * Every panel does the same trio — `str(value, '')`, `num(value, 0)`,
 * `bool(value, false)` — re-implemented locally as 3-line helpers. This
 * module is the canonical home; per-feature copies should import from
 * `@/backoffice/retool/shared/retool` instead.
 *
 * Behaviour is intentionally narrow:
 *   - `readString` accepts only a string; non-strings collapse to fallback.
 *   - `readNumber` accepts a finite number, or a non-empty numeric string.
 *   - `readBoolean` recognises booleans, the textual literals
 *     `'true'`/`'false'`/`'on'`/`'off'`, and `1`/`0` numeric or string literals.
 *
 * Variants that diverge from these defaults (e.g. `String(value)` fallthrough,
 * permissive `Number(value)` casting that accepts arrays) intentionally stay
 * local — they encode prod-parity quirks and shouldn't drift through this
 * shared layer.
 */

/** Read a record field with a same-row fallback key. */
export function readFallbackField(row: Record<string, unknown>, primaryKey: string, fallbackKey: string): unknown {
  return row[primaryKey] ?? row[fallbackKey]
}

/** Coerce to a string; non-string input collapses to `fallback` (default `''`). */
export function readString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

/** Coerce string or finite number cells to display text. */
export function readStringOrNumber(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return fallback
}

/** Coerce to a non-empty string or `null`; blank strings collapse to null. */
export function readNullableString(value: unknown): string | null {
  if (typeof value !== 'string') return null
  return value.length > 0 ? value : null
}

/** True when a raw string exactly matches one of a finite set of values. */
export function isOneOf<T extends string>(value: unknown, values: readonly T[]): value is T {
  return typeof value === 'string' && (values as readonly string[]).includes(value)
}

/** Coerce an unknown to one finite string value, or return the fallback. */
export function readOneOf<T extends string>(value: unknown, values: readonly T[], fallback: T): T {
  return isOneOf(value, values) ? value : fallback
}

/** Coerce an unknown to one finite string value, or return null. */
export function readNullableOneOf<T extends string>(value: unknown, values: readonly T[]): T | null {
  return isOneOf(value, values) ? value : null
}

/**
 * Coerce to a finite number; non-numeric input collapses to `fallback`
 * (default `0`). Accepts numeric strings ("42", "3.14") for raw SQL results.
 */
export function readNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.length > 0) {
    const trimmed = value.trim()
    if (trimmed.length === 0) return fallback
    const n = Number(trimmed)
    return Number.isFinite(n) ? n : fallback
  }
  return fallback
}

/**
 * Coerce to a finite number or `null` when the input is missing/invalid.
 * Differs from `readNumber` only in the fallback — returns `null` instead
 * of a numeric default. Use for nullable DB columns (rtp, supplierId, …).
 */
export function readNullableNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.length > 0) {
    const trimmed = value.trim()
    if (trimmed.length === 0) return null
    const n = Number(trimmed)
    return Number.isFinite(n) ? n : null
  }
  return null
}

/** Coerce to a boolean; recognises common truthy/falsy literals from SQL. */
export function readBoolean(value: unknown, fallback = false): boolean {
  return readNullableBoolean(value) ?? fallback
}

/** Coerce to a boolean or `null` when the input is missing/invalid. */
export function readNullableBoolean(value: unknown): boolean | null {
  if (typeof value === 'boolean') return value
  if (value === 'true' || value === 'on' || value === '1' || value === 1) return true
  if (value === 'false' || value === 'off' || value === '0' || value === 0) return false
  return null
}
