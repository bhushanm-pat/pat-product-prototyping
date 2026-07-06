/**
 * Tiny JSON helpers shared across editors, validators, and Retool bridges.
 * Pure TypeScript; no React, no Retool SDK.
 *
 * Replaces the `try { JSON.parse(s) } catch {}` boilerplate that was
 * duplicated across 14+ files. `undefined` is the failure sentinel so
 * `JSON.parse('null')` (which returns `null`) is distinguishable from a
 * parse error — `JSON.parse` never returns `undefined`.
 */

/** Parse a JSON string. Returns the parsed value or `undefined` on empty / unparseable input. */
export function tryParseJson(value: string): unknown {
  if (typeof value !== 'string' || value.trim().length === 0) return undefined
  try {
    return JSON.parse(value) as unknown
  } catch {
    return undefined
  }
}

/** True iff `value` is a non-empty string that parses as JSON. */
export function isParseableJson(value: string): boolean {
  return tryParseJson(value) !== undefined
}
