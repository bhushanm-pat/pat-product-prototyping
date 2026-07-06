/**
 * Converts a value into a URL/test-id-safe slug segment.
 *
 * Trims, lowercases, collapses every run of non-alphanumeric characters into a
 * single hyphen, and strips leading/trailing hyphens. When the result is empty
 * the provided `fallback` is returned (default `''`, leaving the empty-string
 * handling to the caller).
 *
 * @param value - Source string or number to slugify.
 * @param fallback - Value returned when the slug would be empty.
 * @returns The slugified segment, or `fallback` when empty.
 * @example
 * slugify('Hello, World!') // 'hello-world'
 * slugify('   ', 'section') // 'section'
 * slugify(42) // '42'
 */
export function slugify(value: string | number, fallback = ''): string {
  const segment = String(value)
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
  return segment.length > 0 ? segment : fallback
}
