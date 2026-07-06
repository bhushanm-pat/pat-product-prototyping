import { tryParseJson } from '@/backoffice/retool/shared/json'

/**
 * Normalise values that may arrive as JSONB either parsed or stringified.
 *
 * Retool's Postgres resource decodes jsonb columns to JS objects when the
 * query transformer uses `formatDataAsArray(data)`, but older queries
 * (or direct rpc returns without a transformer) can hand the jsonb to a
 * custom component as a raw string. Every read-site that takes a jsonb
 * value from Retool state should pass it through this helper so the
 * downstream code only sees plain objects.
 */
export function coerceJsonb(raw: unknown): unknown {
  if (typeof raw !== 'string') return raw
  const parsed = tryParseJson(raw)
  return parsed === undefined ? null : parsed
}
