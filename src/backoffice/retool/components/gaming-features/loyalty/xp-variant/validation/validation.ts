// XP Variant validation — mirrors LoyaltyXPVariantsContainer.rsx form fields.
//   name (rsx:627-637):          minLength="3" maxLength="128" required
//   displayName (rsx:638-649):   minLength="1" maxLength="32"  required
//   abbreviation (rsx:663-673):  minLength="1" maxLength="32"  required
//   xpExpirationDays (rsx:674-690): min="0" max="99999"         required (integer)
//   iconUrlSm (rsx:704-717):     required, maxLength="256",
//                                 regex ^https.*\.(jpg|jpeg|png|svg|gif)
//   iconUrlLg (rsx:718-731):     required, same regex
//   tags (rsx:734-768):          optional, auto-formatted to [a-z0-9_-]
//
// No snake_case regex on `name`; no uppercase-only rule on `abbreviation`.

import { hasPresentMessages, requireHttpsImageUrl } from '@/backoffice/retool/shared/validation'
import type { XpVariantEntity } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variant/model/types'

/** Errors for a single XP variant — flattened per-field. */
export interface XpVariantErrors {
  name?: string
  displayName?: string
  abbreviation?: string
  iconUrlSm?: string
  iconUrlLg?: string
  xpExpirationDays?: string
  tags?: string
}

const NAME_MIN = 3
const NAME_MAX = 128
const DISPLAY_NAME_MIN = 1
const DISPLAY_NAME_MAX = 32
const ABBR_MIN = 1
const ABBR_MAX = 32
const URL_MAX = 256
const EXPIRATION_MIN = 0
const EXPIRATION_MAX = 99999
const TAG_RE = /^[a-z0-9_-]{1,32}$/

/** True if the errors object contains any blocking error. */
export function hasXpVariantErrors(errors: XpVariantErrors): boolean {
  return hasPresentMessages(Object.values(errors))
}

/** Validate one XP variant and return inline errors. Pure. */
export function validateXpVariant(v: XpVariantEntity): XpVariantErrors {
  const e: XpVariantErrors = {}
  const nameErr = checkName(v.name)
  if (nameErr !== undefined) e.name = nameErr
  const displayErr = checkDisplayName(v.displayName)
  if (displayErr !== undefined) e.displayName = displayErr
  const abbrErr = checkAbbreviation(v.abbreviation)
  if (abbrErr !== undefined) e.abbreviation = abbrErr
  const iconSmErr = checkIconUrl(v.iconUrlSm, 'Small icon URL')
  if (iconSmErr !== undefined) e.iconUrlSm = iconSmErr
  const iconLgErr = checkIconUrl(v.iconUrlLg, 'Large icon URL')
  if (iconLgErr !== undefined) e.iconUrlLg = iconLgErr
  const expirationErr = checkExpiration(v.xpExpirationDays)
  if (expirationErr !== undefined) e.xpExpirationDays = expirationErr
  const tagsErr = checkTags(v.tags)
  if (tagsErr !== undefined) e.tags = tagsErr
  return e
}

/** Validates the variant `name` length bounds. */
function checkName(name: string): string | undefined {
  const trimmed = name.trim()
  if (trimmed.length < NAME_MIN) return `Name must be ≥ ${String(NAME_MIN)} characters.`
  if (trimmed.length > NAME_MAX) return `Name must be ≤ ${String(NAME_MAX)} characters.`
  return undefined
}

/** Validates the variant `displayName` is present and within bounds. */
function checkDisplayName(displayName: string): string | undefined {
  const trimmed = displayName.trim()
  if (trimmed.length < DISPLAY_NAME_MIN) return 'Display name is required.'
  if (trimmed.length > DISPLAY_NAME_MAX) {
    return `Display name must be ≤ ${String(DISPLAY_NAME_MAX)} characters.`
  }
  return undefined
}

/** Validates the variant `abbreviation` is present and within bounds. */
function checkAbbreviation(abbr: string): string | undefined {
  const trimmed = abbr.trim()
  if (trimmed.length < ABBR_MIN) return 'Abbreviation is required.'
  if (trimmed.length > ABBR_MAX) {
    return `Abbreviation must be ≤ ${String(ABBR_MAX)} characters.`
  }
  return undefined
}

/** Validates a required icon URL: present, length-bounded, allowed extension. */
function checkIconUrl(url: string | null, label: string): string | undefined {
  // Prod marks required={true} on both icon inputs.
  return requireHttpsImageUrl(url, {
    label,
    required: true,
    maxLen: URL_MAX,
    messages: { tooLong: `${label} must be ≤ ${String(URL_MAX)} characters.` },
  })
}

/** Validates the XP expiration days field (whole-number day count or "no expiry"). */
function checkExpiration(days: number | null): string | undefined {
  if (days === null) return 'XP expiration (days) is required.'
  if (!Number.isFinite(days) || !Number.isInteger(days)) {
    return 'XP expiration must be a whole number of days.'
  }
  if (days < EXPIRATION_MIN || days > EXPIRATION_MAX) {
    return `XP expiration must be ${String(EXPIRATION_MIN)}–${String(EXPIRATION_MAX)} days.`
  }
  return undefined
}

/** Validates each tag matches the lowercase slug pattern. */
function checkTags(tags: readonly string[]): string | undefined {
  for (const t of tags) {
    if (!TAG_RE.test(t)) {
      return `Tag "${t}" must be 1–32 chars of a–z, 0–9, underscore or hyphen.`
    }
  }
  return undefined
}
