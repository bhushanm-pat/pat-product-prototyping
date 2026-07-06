import { asStringArray as readStringArray } from '@/backoffice/retool/shared/list'
import { isRecord, readNullableString } from '@/backoffice/retool/shared/retool'
import type { FeatureRow, TemplateOptionRow } from './types'

/** Convert unknown Retool array input into object rows. */
export function coerceRows(value: unknown): FeatureRow[] {
  const unwrapped = unwrapRpcRows(value)
  if (unwrapped !== value) return coerceRows(unwrapped)
  if (!Array.isArray(value)) return coerceColumnarRows(value)
  return value.filter(isRecord)
}

/** Unwrap RPC helpers that return one `rows` column containing JSON rows. */
function unwrapRpcRows(value: unknown): unknown {
  const singletonRows = unwrapSingletonRows(value)
  if (singletonRows !== undefined) return singletonRows

  return unwrapRowsObject(value) ?? value
}

/** Read `rows` from singleton RPC array wrappers. */
function unwrapSingletonRows(value: unknown): unknown {
  if (!Array.isArray(value) || value.length !== 1) return undefined
  return readRowsField(value[0])
}

/** Read nested row arrays from object-shaped RPC wrappers. */
function unwrapRowsObject(value: unknown): unknown {
  if (!isRecord(value)) return undefined
  const rows = value.rows
  if (Array.isArray(rows) && rows.length === 1 && Array.isArray(rows[0])) {
    return rows[0]
  }
  return typeof rows === 'string' ? parseRowsJson(rows) : undefined
}

/** Read direct row arrays or stringified row arrays from a record. */
function readRowsField(value: unknown): unknown {
  if (!isRecord(value)) return undefined
  const rows = value.rows
  if (Array.isArray(rows)) return rows
  return typeof rows === 'string' ? parseRowsJson(rows) : undefined
}

/** Parse stringified JSON row arrays from SQL function wrappers. */
function parseRowsJson(value: string): unknown {
  try {
    const parsed: unknown = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : value
  } catch {
    return value
  }
}

/** Convert Retool SQL columnar `queryData` into row objects when transformers lag. */
function coerceColumnarRows(value: unknown): FeatureRow[] {
  if (!isRecord(value)) return []
  const entries = Object.entries(value).filter((entry): entry is [string, unknown[]] => Array.isArray(entry[1]))
  if (entries.length === 0) return []

  const rowCount = Math.max(...entries.map(([, column]) => column.length))
  return Array.from({ length: rowCount }, (_, index) => {
    const row: FeatureRow = {}
    for (const [key, column] of entries) {
      row[key] = column[index]
    }
    return row
  })
}

/** Convert Retool restriction strings/rows into lock-policy keys. */
export function coerceRestrictions(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  const restrictions: string[] = []
  for (const item of value) {
    if (typeof item === 'string') {
      restrictions.push(item)
      continue
    }
    if (!isRecord(item)) continue
    const row = item
    const nested = row.restrictions
    if (Array.isArray(nested)) {
      restrictions.push(...readStringArray(nested))
    }
    for (const key of ['type', 'restriction', 'value']) {
      const candidate = readNullableString(row[key])
      if (candidate !== null) {
        restrictions.push(candidate)
      }
    }
  }
  return Array.from(new Set(restrictions))
}

/** Convert an unknown value into a stable display string. */
export function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === '') return '-'
  if (typeof value === 'number') return Number.isFinite(value) ? String(value) : '-'
  if (typeof value === 'boolean') return value ? 'true' : 'false'
  return String(value)
}

/** Build select options from prod-shaped template rows. */
export function templateOptions(
  rows: readonly TemplateOptionRow[],
  key: 'id' | 'code',
): { value: string; label: string }[] {
  return rows
    .map((row) => {
      const raw = row[key]
      if (raw === null || raw === undefined || raw === '') return null
      const label = row.displayName ?? row.name ?? raw
      return { value: String(raw), label: `${String(label)} (${String(raw)})` }
    })
    .filter((row): row is { value: string; label: string } => row !== null)
}

/** Request id generator matching prod admin request-id DTO fields. */
export function makeRequestId(prefix: string): string {
  const cryptoObj = globalThis.crypto
  if (cryptoObj !== undefined && 'randomUUID' in cryptoObj) {
    return `${prefix}-${cryptoObj.randomUUID()}`
  }
  return `${prefix}-${Date.now().toString(36)}`
}
