/**
 * Pure helpers for JSON validity summaries rendered by JSON editor chrome.
 */

/** One-line summary of a parsed JSON payload. */
export interface JsonValiditySummary {
  /** True when the string parsed successfully. */
  valid: boolean
  /** Top-level shape — `object` / `array` / `primitive`, or `null` when invalid. */
  kind: 'object' | 'array' | 'primitive' | null
  /** For objects: key count. For arrays: element count. For primitives: 0. */
  size: number
  /** Parse-error message from the runtime, when `valid === false`. */
  error: string | null
}

/**
 * Parse a JSON string and summarise the top-level shape. Uses raw
 * `JSON.parse` so the runtime's parse-error message is preserved for the
 * invalid-state hint — `tryParseJson` discards the message.
 */
export function summariseJson(value: string): JsonValiditySummary {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return { valid: false, kind: null, size: 0, error: null }
  }
  try {
    const parsed: unknown = JSON.parse(trimmed)
    if (Array.isArray(parsed)) {
      return { valid: true, kind: 'array', size: parsed.length, error: null }
    }
    if (parsed !== null && typeof parsed === 'object') {
      return {
        valid: true,
        kind: 'object',
        size: Object.keys(parsed).length,
        error: null,
      }
    }
    return { valid: true, kind: 'primitive', size: 0, error: null }
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err)
    return { valid: false, kind: null, size: 0, error: message }
  }
}

/** Human-readable rendering of a valid-state summary shape. */
export function describeJsonShape(s: JsonValiditySummary): string {
  if (s.kind === 'object') {
    return s.size === 1 ? '1 top-level key' : `${String(s.size)} top-level keys`
  }
  if (s.kind === 'array') {
    return s.size === 1 ? '1 element' : `${String(s.size)} elements`
  }
  return 'primitive value'
}
