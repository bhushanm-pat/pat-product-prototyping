// Pure helpers for the XP Variant editor.
//
// Tag normalisation lives here even after the UI moved to a chip-based
// Multiselect: we still enforce the prod regex (lowercase/digits/-/_) when a
// user types a free-form chip, so a pasted "Featured Tag" becomes
// "featured-tag" before landing in state.

import { normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'

/**
 * Trim abbreviation and enforce the 32-char cap. Prod does NOT force
 * uppercase or alphanumerics (LoyaltyXPVariantsContainer.rsx:663-672: only
 * maxLength="32" minLength="1" required).
 */
export function normalizeAbbreviation(raw: string): string {
  return raw.slice(0, 32)
}

/**
 * Normalise a single free-form tag entry into the prod regex shape
 * `[a-z0-9_-]{1,32}`. Returns an empty string when the input has no
 * preservable characters — callers should drop those.
 *
 *  * Trims surrounding whitespace.
 *  * Lowercases.
 *  * Replaces internal whitespace runs with a single hyphen.
 *  * Strips any character outside `[a-z0-9_-]`.
 *  * Caps the length at 32.
 */
export function normalizeTag(raw: string): string {
  return normalizeTagText(raw, { trim: true, maxLength: 32 })
}

/**
 * Parse a numeric input value into `number | null`. Empty string becomes null
 * (not filled). Non-integer numerics also become null so values like `3.5`
 * cannot be silently truncated into a different valid expiration.
 */
export function parseOptionalInt(raw: string): number | null {
  const trimmed = raw.trim()
  if (trimmed.length === 0) return null
  if (!/^-?\d+$/.test(trimmed)) return null
  const n = Number.parseInt(trimmed, 10)
  return Number.isFinite(n) ? n : null
}

export { readNullableString as emptyToNull } from '@/backoffice/retool/shared/retool'
