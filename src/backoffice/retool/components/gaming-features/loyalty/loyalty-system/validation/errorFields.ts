/** Returns true when a row has any non-empty string field, including inside nested arrays. */
export function hasNestedStringError(row: object): boolean {
  for (const value of Object.values(row)) {
    if (hasNestedStringValue(value)) return true
  }
  return false
}

function hasNestedStringValue(value: unknown): boolean {
  if (typeof value === 'string') return value.length > 0
  if (Array.isArray(value)) return value.some(hasNestedStringValue)
  return typeof value === 'object' && value !== null ? hasNestedStringError(value) : false
}

/** Returns true if any row in the array has any error field set. */
export function hasRowErrors(rows: readonly unknown[]): boolean {
  return rows.some((row) => (typeof row === 'object' && row !== null ? hasAnyErrorField(row) : false))
}

/** Returns true if any field on a row error object is populated (string or nested). */
export function hasAnyErrorField(row: object): boolean {
  for (const value of Object.values(row)) {
    if (value === undefined) continue
    if (Array.isArray(value)) {
      if (hasRowErrors(value)) return true
    } else if (typeof value === 'string' && value.length > 0) {
      return true
    } else if (typeof value === 'object' && value !== null) {
      return true
    }
  }
  return false
}
