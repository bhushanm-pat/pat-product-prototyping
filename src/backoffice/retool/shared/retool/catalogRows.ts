/** Contract validation for Retool catalog query rows. */

import { tryParseJson } from '@/backoffice/retool/shared/json'
import { isRecord } from '@/backoffice/retool/shared/object'

export { asRecord, isRecord } from '@/backoffice/retool/shared/object'

/** Result of validating a Retool catalog query against its prod projection. */
export interface CatalogValidation<T> {
  data: readonly T[]
  error: string | null
}

/** Type guard that narrows an unknown catalog row to a specific row shape. */
export type CatalogRowGuard<T> = (row: unknown) => row is T

/** Validate catalog rows against exact prod query projections. */
export function coerceCatalogRows<T>(
  raw: unknown,
  guard: CatalogRowGuard<T>,
  catalogName: string,
  normalizeRow: (row: unknown) => unknown = identity,
): CatalogValidation<T> {
  const normalized = normalizeCatalogRows(raw)
  const error =
    `We could not load ${catalogName}. Refresh the page. ` +
    `If this keeps happening, ask an admin to check the ${catalogName} setup.`
  if (!Array.isArray(normalized)) {
    return {
      data: [],
      error,
    }
  }
  const rows: T[] = []
  for (const row of normalized) {
    const candidate = normalizeRow(row)
    if (!guard(candidate)) {
      return {
        data: [],
        error,
      }
    }
    rows.push(candidate)
  }
  return { data: rows, error: null }
}

/** Surface the host-side query error first; fall back to the contract validator. */
export function catalogError(hostError: string, contractError: string | null): string | null {
  return hostError.length > 0 ? hostError : contractError
}

/** True when `row` has exactly the listed keys. */
export function hasExactKeys(row: Record<string, unknown>, keys: readonly string[]): boolean {
  const rowKeys = Object.keys(row)
  return rowKeys.length === keys.length && keys.every((key) => Object.prototype.hasOwnProperty.call(row, key))
}

/** Non-empty string guard for catalog codes / names. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.length > 0
}

/** Positive integer guard for primary keys / ids. */
export function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0
}

/** Coerce Retool SQL integer strings back to prod's numeric id shape. */
export function toPositiveInteger(value: unknown): number | null {
  if (isPositiveInteger(value)) return value
  if (typeof value !== 'string' || !/^[1-9]\d*$/.test(value)) return null
  const parsed = Number(value)
  return Number.isSafeInteger(parsed) ? parsed : null
}

/** Return a value unchanged. Default row normalizer for catalog guards. */
function identity(value: unknown): unknown {
  return value
}

/** Normalize Retool SQL data, accepting row arrays and column-major objects. */
function normalizeCatalogRows(raw: unknown): unknown {
  if (Array.isArray(raw)) {
    const wrapped = raw.length === 1 ? unwrapSingleField(raw[0]) : null
    if (wrapped !== null) return normalizeCatalogRows(wrapped)
    const nestedRows = raw.length === 1 ? rowsFromColumnMajor(raw[0]) : null
    return nestedRows ?? raw
  }
  const wrapped = unwrapSingleField(raw)
  if (wrapped !== null) return normalizeCatalogRows(wrapped)
  return rowsFromColumnMajor(raw) ?? raw
}

/** Unwrap one-column Retool/RPC results, parsing JSON strings if needed. */
export function unwrapSingleField(raw: unknown): unknown | null {
  if (!isRecord(raw)) return null
  const keys = Object.keys(raw)
  if (keys.length !== 1) return null
  const value = raw[keys[0]!]
  if (typeof value !== 'string') return value
  const parsed = tryParseJson(value)
  return parsed === undefined ? value : parsed
}

/** Convert `{ id: [], code: [], ... }` query data into row objects. */
function rowsFromColumnMajor(raw: unknown): unknown[] | null {
  if (!isRecord(raw)) return null
  const keys = Object.keys(raw)
  if (keys.length === 0) return null
  const columns = keys.map((key) => raw[key])
  if (!columns.every(Array.isArray)) return null
  const length = Math.max(...columns.map((column) => column.length))
  return Array.from({ length }, (_value, index) => {
    const row: Record<string, unknown> = {}
    for (const key of keys) {
      const column = raw[key]
      row[key] = Array.isArray(column) ? column[index] : undefined
    }
    return row
  })
}
