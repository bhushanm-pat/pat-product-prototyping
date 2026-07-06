/**
 * Returns fallback when value is nullish.
 */
export const coalesce = <T>(value: T, fallback: T): T => value ?? fallback

/**
 * Coerce a value to boolean in a way that avoids static truthiness assumptions.
 */
export const asBoolean = (value: unknown): boolean => Boolean(value)

/**
 * Runtime non-null assertion helper.
 */
export const must = <T>(value: T | null | undefined, message = 'Expected value to be present'): T => {
  if (value == null) {
    throw new Error(message)
  }

  return value
}
