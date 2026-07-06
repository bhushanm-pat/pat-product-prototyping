/** Parse an integer from input text, returning 0 for non-finite values. */
export function parseIntegerInput(value: string): number {
  const numberValue = Number(value)
  return Number.isFinite(numberValue) ? Math.trunc(numberValue) : 0
}

/** Parse a required integer field that uses null to represent an empty input. */
export function parseNullableIntegerInput(value: string): number | null {
  return value.length === 0 ? null : parseIntegerInput(value)
}
