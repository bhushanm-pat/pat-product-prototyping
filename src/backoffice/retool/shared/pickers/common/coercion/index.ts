/** Primitive coercion helpers for Retool picker bridge row boundaries. */

import { readBoolean, readStringOrNumber } from '@/backoffice/retool/shared/retool/cells'

/**
 * Coerce a Retool string/number id into the picker string identity.
 *
 * @param raw - Raw id value from a Retool query row.
 * @returns String id for picker keys, or an empty string when invalid.
 */
export function coerceStringifiedFiniteId(raw: unknown): string {
  return readStringOrNumber(raw)
}

/**
 * Coerce a Retool string/number id into a safe positive integer id.
 *
 * @param raw - Raw id value from a Retool query row.
 * @returns Positive safe integer id, or `0` when invalid.
 */
export function coercePositiveIntegerId(raw: unknown): number {
  if (typeof raw === 'number') return Number.isSafeInteger(raw) && raw > 0 ? raw : 0
  if (typeof raw !== 'string') return 0
  const trimmed = raw.trim()
  if (!/^[1-9]\d*$/.test(trimmed)) return 0
  const value = Number(trimmed)
  return Number.isSafeInteger(value) ? value : 0
}

/**
 * Parse a nullable, non-negative Postgres count that may arrive as an int8 string.
 *
 * @param raw - Raw count value from a Retool query row.
 * @returns Safe non-negative integer count, or `null` when absent or malformed.
 */
export function coerceNullablePgCount(raw: number | string | null | undefined): number | null {
  if (typeof raw === 'number') {
    return Number.isSafeInteger(raw) && raw >= 0 ? raw : null
  }
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) return null
  const parsed = Number(trimmed)
  return Number.isSafeInteger(parsed) ? parsed : null
}

/**
 * Read a row availability flag, falling back when Retool omits or nulls it.
 *
 * @param raw - Raw `isAvailable` flag from a Retool query row.
 * @param fallbackAvailable - Default availability for this row source.
 * @returns Explicit row availability when present, otherwise the fallback.
 */
export function coerceAvailability(raw: unknown, fallbackAvailable: boolean): boolean {
  return readBoolean(raw, fallbackAvailable)
}
