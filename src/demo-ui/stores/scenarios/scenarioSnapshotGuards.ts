/**
 * Returns true when a snapshot value is a non-array object.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value can be safely read as a string-keyed record.
 */
export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/**
 * Returns true when a snapshot value is a string containing non-whitespace text.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value is a non-blank string.
 */
export function isNonBlankString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

/**
 * Returns a non-blank string snapshot value, or undefined when absent/blank.
 *
 * @param value - Snapshot value to inspect.
 * @returns The string value when non-blank; otherwise undefined.
 */
export function optionalNonBlankString(value: unknown): string | undefined {
  return isNonBlankString(value) ? value : undefined
}

/**
 * Returns a string literal union member from an allowed-value set, or null when absent/unknown.
 *
 * @param value - Snapshot value to inspect.
 * @param values - Allowed string literal values for the target domain.
 * @returns The narrowed string literal value when valid; otherwise null.
 */
export function oneOfString<T extends string>(value: unknown, values: ReadonlySet<T>): T | null {
  if (typeof value !== 'string') return null
  return (values as ReadonlySet<string>).has(value) ? (value as T) : null
}

/**
 * Returns a numeric literal union member from an allowed-value set, or null when absent/unknown.
 *
 * @param value - Snapshot value to inspect.
 * @param values - Allowed numeric literal values for the target domain.
 * @returns The narrowed numeric literal value when valid; otherwise null.
 */
export function oneOfNumber<T extends number>(value: unknown, values: ReadonlySet<T>): T | null {
  if (typeof value !== 'number') return null
  return (values as ReadonlySet<number>).has(value) ? (value as T) : null
}

/**
 * Returns true when a snapshot value is a finite number greater than zero.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value is a positive finite number.
 */
export function isPositiveFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value > 0
}

/**
 * Returns a positive finite number snapshot value, or undefined when invalid.
 *
 * @param value - Snapshot value to inspect.
 * @returns The numeric value when positive and finite; otherwise undefined.
 */
export function optionalPositiveFiniteNumber(value: unknown): number | undefined {
  return isPositiveFiniteNumber(value) ? value : undefined
}

/**
 * Returns true when a snapshot value is a finite number greater than or equal to zero.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value is a nonnegative finite number.
 */
export function isNonNegativeFiniteNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
}

/**
 * Returns true when a snapshot value is a safe integer greater than zero.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value is a positive safe integer.
 */
export function isPositiveSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value > 0
}

/**
 * Returns true when a snapshot value is a safe integer greater than or equal to zero.
 *
 * @param value - Snapshot value to inspect.
 * @returns Whether the value is a nonnegative safe integer.
 */
export function isNonNegativeSafeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
}
