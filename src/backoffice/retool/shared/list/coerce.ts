/**
 * Coercion helpers shared by every list-page Retool bridge.
 *
 * Each list-page bridge consumes a `useStateArray` of unknown row payloads
 * (the Retool query may return whatever shape the backend chose). Before
 * handing rows to the React table, each bridge runs a per-row coercer that
 * either projects the raw payload to the typed row type or returns `null`
 * to drop a malformed row. These helpers cover the four patterns every
 * coercer needs — string, number, boolean, nullable string, nullable number,
 * and the BigDecimal-as-string pattern used for monetary fields.
 *
 * Promoting these out of every per-list `retoolBridge.ts` removes ~30
 * lines × ~17 list bridges = ~500 lines of identical boilerplate. The
 * `Retool.useStateX` declarations themselves stay at the bridge call site
 * because retool-ccl's manifest scanner requires literal `description` /
 * `initialValue` strings (see `custom-rules/retool-state-hook-literal-name`).
 */

import { isRecord } from '@/backoffice/retool/shared/object'
import { readBoolean } from '@/backoffice/retool/shared/retool/cells'

/** Coerce raw value to a string; empty string when missing. */
export function asString(v: unknown): string {
  return typeof v === 'string' ? v : ''
}

/** Coerce raw string/number identifiers to display strings; empty string when missing. */
export function asStringOrNumber(v: unknown): string {
  if (typeof v === 'string') return v
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  return ''
}

/** Coerce raw value to a string or null. */
export function asNullableString(v: unknown): string | null {
  return typeof v === 'string' ? v : null
}

/** Coerce raw string/number identifiers to display strings or null. */
export function asNullableStringOrNumber(v: unknown): string | null {
  if (typeof v === 'string') return v
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  return null
}

/** Coerce raw value to a finite number; zero when missing or unparseable. */
export function asNumber(v: unknown): number {
  return finiteNumber(v) ?? 0
}

/** Coerce raw value to a finite number or null. */
export function asNullableNumber(v: unknown): number | null {
  return finiteNumber(v)
}

/** Coerce Retool boolean cells without treating arbitrary truthy strings as true. */
export function asBoolean(v: unknown, fallback = false): boolean {
  return readBoolean(v, fallback)
}

/** Coerce an unknown to a readonly array of finite `Number(...)` results. */
export function asNumberArray(v: unknown): readonly number[] {
  if (!Array.isArray(v)) return []
  const out: number[] = []
  for (const item of v) {
    const n = finiteNumber(item)
    if (n !== null) out.push(n)
  }
  return out
}

/** Narrow numeric coercion for Retool query results. */
function finiteNumber(v: unknown): number | null {
  if (typeof v === 'number') return Number.isFinite(v) ? v : null
  if (typeof v !== 'string') return null
  const trimmed = v.trim()
  if (trimmed.length === 0) return null
  const n = Number(trimmed)
  return Number.isFinite(n) ? n : null
}

/** Preserve a numeric field as a BigDecimal string; falls back to '0' when
 *  missing. Mirrors prod's serialization of monetary amounts (price,
 *  threshold, …) — never coerce to `number` or trailing zeros are lost. */
export function asPriceString(v: unknown): string {
  if (typeof v === 'string') return v
  if (typeof v === 'number' && Number.isFinite(v)) return String(v)
  return '0'
}

/** Coerce an unknown to a readonly string array; drops non-string items;
 *  returns `[]` for non-array input. */
export function asStringArray(v: unknown): readonly string[] {
  if (!Array.isArray(v)) return []
  return (v as readonly unknown[]).filter((x): x is string => typeof x === 'string')
}

/** Coerce an unknown to a readonly string array or null for non-array input. */
export function asNullableStringArray(v: unknown): readonly string[] | null {
  return Array.isArray(v) ? asStringArray(v) : null
}

/** Convert Retool's empty-string error state to the nullable UI contract. */
export function emptyStringToNull(value: string): string | null {
  return value.length > 0 ? value : null
}

/** Coerce a raw query-result array into typed rows; drops malformed entries.
 *  Also accepts Retool's columnar query shape when a transformer has not
 *  converted `data` with `formatDataAsArray(data)`. */
export function coerceRowList<TRow>(raw: unknown, coerceRow: (item: unknown) => TRow | null): readonly TRow[] {
  const unwrapped = unwrapRetoolQueryData(raw)
  const source = Array.isArray(unwrapped) ? unwrapped : rowsFromColumnar(unwrapped)
  if (source === null) return []
  const out: TRow[] = []
  for (const item of source) {
    const row = coerceRow(item)
    if (row !== null) out.push(row)
  }
  return out
}

/** Unwraps Retool's runtime SQL envelope before row coercion. */
function unwrapRetoolQueryData(raw: unknown): unknown {
  if (isRetoolQueryWrapper(raw)) return raw.queryData
  if (Array.isArray(raw) && raw.length === 1 && isRetoolQueryWrapper(raw[0])) {
    return raw[0].queryData
  }
  return raw
}

/** True when a value is Retool's wrapped SQL query runtime envelope. */
function isRetoolQueryWrapper(raw: unknown): raw is { readonly queryData: unknown } {
  return isRecord(raw) && raw['__retoolWrappedQuery__'] === true && 'queryData' in raw
}

/** Converts Retool's column-oriented query `data` object into row objects. */
function rowsFromColumnar(raw: unknown): readonly Record<string, unknown>[] | null {
  if (!isRecord(raw)) return null
  const entries = Object.entries(raw)
  if (entries.length === 0 || !entries.every(([, value]) => Array.isArray(value))) {
    return null
  }
  const arrayEntries = entries as readonly [string, readonly unknown[]][]
  const rowCount = Math.max(0, ...arrayEntries.map(([, value]) => value.length))
  return Array.from({ length: rowCount }, (_, i) =>
    Object.fromEntries(arrayEntries.map(([key, value]) => [key, value[i]])),
  )
}
