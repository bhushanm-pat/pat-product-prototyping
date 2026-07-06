// Random Reward Template validator — mirrors prod Retool-form validators +
// engagement-crm Jakarta bean constraints. Returns inline errors so each
// field can surface its own message and the Save button can gate on
// `hasTemplateErrors(...)`.

import { hasPresentMessages, requireHttpsUrl } from '@/backoffice/retool/shared/validation'
import type { RandomRewardTemplate } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'
import {
  LIMIT_MAX,
  MAX_EXPIRATION_MS,
  MIN_EXPIRATION_MS,
  URL_MAX,
} from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-template/model/types'

/** Errors for a template — every field error is a string if present. */
export interface TemplateErrors {
  name?: string
  displayName?: string
  displayNameShort?: string
  displayTagline?: string
  miniGameTypeId?: string
  miniGameThemeId?: string
  prizeTableId?: string
  placements?: string
  iconSmallClosed?: string
  iconLargeClosed?: string
  iconSmallOpen?: string
  iconLargeOpen?: string
  shopIconSmall?: string
  shopIconLarge?: string
  rewardDrawerIconSmall?: string
  rewardDrawerIconLarge?: string
  termUrl?: string
  availableFrom?: string
  availableTo?: string
  expirationDurationMs?: string
  limitPerDay?: string
  limitTotal?: string
}

// Prod Retool form bounds are stricter than engagement-crm DTO bounds for
// several display fields. Gate on the UI bounds so local Retool cannot submit
// values prod Retool would block before the API call.
const NAME_MIN = 3
const NAME_MAX = 128
const DISPLAY_NAME_MAX = 256
const DISPLAY_NAME_SHORT_MIN = 3
const DISPLAY_NAME_SHORT_MAX = 64
const DISPLAY_TAGLINE_MAX = 16
const NAME_ALLOWED = /^[a-zA-Z0-9_\-\s'.?!]+$/
const DISPLAY_NAME_ALLOWED = /^[a-zA-Z0-9_\-\s'%?!.]*$/
const DISPLAY_TAGLINE_ALLOWED = /^[a-zA-Z0-9_\-\s'?!.]*$/

const URL_MESSAGES = {
  protocol: 'URL must start with https://.',
  tooLong: `URL must be at most ${String(URL_MAX)} characters.`,
} as const

/** True when any field on the errors object is populated. */
export function hasTemplateErrors(e: TemplateErrors): boolean {
  return hasPresentMessages(Object.values(e))
}

/**
 * A minimal existing-templates catalog row used for client-side name
 * uniqueness (mirrors prod's `RandomRewardsTemplatesAddForm` custom
 * validation against `GetRewardTemplatesQueryV2.data`).
 */
export interface ExistingTemplateRow {
  code: string | null
  name: string
}

/** Validate a template and return a populated TemplateErrors (empty when valid). */
export function validateTemplate(
  t: RandomRewardTemplate,
  existing: readonly ExistingTemplateRow[] = [],
): TemplateErrors {
  const e: TemplateErrors = {}
  const nameErr = validateName(t.name, t.code, existing)
  if (nameErr !== undefined) e.name = nameErr

  addDisplayNameError(e, t.displayName)
  addDisplayNameShortError(e, t.displayNameShort)
  addDisplayTaglineError(e, t.displayTagline)

  if (t.miniGameTypeId === null || !(t.miniGameTypeId > 0)) {
    e.miniGameTypeId = 'Choose a mini-game type.'
  }
  if (t.miniGameThemeId === null || !(t.miniGameThemeId > 0)) {
    e.miniGameThemeId = 'Choose a mini-game theme.'
  }
  // Prod cross-field rule `isMiniGameTypeAndThemeConsistent`: partial updates
  // must supply both type+theme together. The demo's create flow already gates
  // both as required above; this branch protects the update path where a
  // refactor (e.g. duplicate-template) might land an asymmetric pair.
  const hasType = t.miniGameTypeId !== null && t.miniGameTypeId > 0
  const hasTheme = t.miniGameThemeId !== null && t.miniGameThemeId > 0
  if (hasType !== hasTheme) {
    if (!hasTheme && e.miniGameThemeId === undefined) {
      e.miniGameThemeId = 'Mini-game theme is required when type is set.'
    }
    if (!hasType && e.miniGameTypeId === undefined) {
      e.miniGameTypeId = 'Mini-game type is required when theme is set.'
    }
  }
  if (!(t.prizeTableId > 0)) e.prizeTableId = 'Choose a prize table.'
  if (t.placements.length === 0) e.placements = 'Add at least one placement.'

  for (const key of URL_FIELDS) addUrlError(e, key, t[key])

  addAvailabilityErrors(e, t)
  addExpirationError(e, t.expirationDurationMs)
  addLimitError(e, 'limitPerDay', t.limitPerDay)
  addLimitError(e, 'limitTotal', t.limitTotal)

  return e
}

/** Validate the template name (length, charset, uniqueness). */
function validateName(
  name: string,
  selfCode: string | null,
  existing: readonly ExistingTemplateRow[],
): string | undefined {
  const trimmed = name.trim()
  if (trimmed.length === 0) return 'Name is required.'
  if (trimmed.length < NAME_MIN) return `Name must be at least ${String(NAME_MIN)} characters.`
  if (trimmed.length > NAME_MAX) return `Name must be ${String(NAME_MIN)}–${String(NAME_MAX)} characters.`
  if (!NAME_ALLOWED.test(trimmed)) {
    return "Use letters, numbers, spaces and . _ - ' ? ! only."
  }
  const lower = trimmed.toLowerCase()
  const clash = existing.some((row) => row.code !== selfCode && row.name.trim().toLowerCase() === lower)
  if (clash) return 'Name already exists.'
  return undefined
}

/** Append a displayName validation error to `e` when the value fails. */
function addDisplayNameError(e: TemplateErrors, value: string | null): void {
  if (value === null || value.length === 0) {
    e.displayName = 'Display name is required.'
    return
  }
  if (value.length > DISPLAY_NAME_MAX) {
    e.displayName = `Must be 1–${String(DISPLAY_NAME_MAX)} characters.`
    return
  }
  if (!DISPLAY_NAME_ALLOWED.test(value)) {
    e.displayName = "Use letters, numbers, spaces and . _ - ' ? ! % only."
  }
}

/** Append a displayNameShort validation error to `e` when the value fails. */
function addDisplayNameShortError(e: TemplateErrors, value: string | null): void {
  if (value === null || value.length === 0) {
    e.displayNameShort = 'Short display name is required.'
    return
  }
  if (value.length < DISPLAY_NAME_SHORT_MIN) {
    e.displayNameShort = `Must be ${String(DISPLAY_NAME_SHORT_MIN)}–${String(DISPLAY_NAME_SHORT_MAX)} characters.`
    return
  }
  if (value.length > DISPLAY_NAME_SHORT_MAX) {
    e.displayNameShort = `Must be ${String(DISPLAY_NAME_SHORT_MIN)}–${String(DISPLAY_NAME_SHORT_MAX)} characters.`
    return
  }
  if (!DISPLAY_NAME_ALLOWED.test(value)) {
    e.displayNameShort = "Use letters, numbers, spaces and . _ - ' ? ! % only."
  }
}

/** Append a displayTagline validation error to `e` when the value fails. */
function addDisplayTaglineError(e: TemplateErrors, value: string | null): void {
  if (value === null || value.length === 0) return
  if (value.length > DISPLAY_TAGLINE_MAX) {
    e.displayTagline = `Must be 0–${String(DISPLAY_TAGLINE_MAX)} characters.`
    return
  }
  if (!DISPLAY_TAGLINE_ALLOWED.test(value)) {
    e.displayTagline = "Use letters, numbers, spaces and . _ - ' ? ! only."
  }
}

/**
 * Fields that carry a URL value validated against `URL_MAX` + `URL_RE`. The
 * tuple is the SOLE source of truth — adding a new URL field requires adding
 * its key here, and `UrlField` derives from it so the helper is type-safe
 * without an `Exclude<keyof TemplateErrors, …>` enumeration that rotted on
 * every non-URL field added to TemplateErrors.
 */
const URL_FIELDS = [
  'iconSmallClosed',
  'iconLargeClosed',
  'iconSmallOpen',
  'iconLargeOpen',
  'shopIconSmall',
  'shopIconLarge',
  'rewardDrawerIconSmall',
  'rewardDrawerIconLarge',
  'termUrl',
] as const satisfies readonly (keyof RandomRewardTemplate & keyof TemplateErrors)[]

/** Keys of template fields that hold a URL value (icons + termUrl). */
type UrlField = (typeof URL_FIELDS)[number]

/** Append a URL validation error to `e` for the given URL field. */
function addUrlError(e: TemplateErrors, key: UrlField, value: string | null): void {
  const err = requireHttpsUrl(value, {
    label: '',
    maxLen: URL_MAX,
    messages: URL_MESSAGES,
  })
  if (err !== undefined) e[key] = err
}

/** Validate the time-limited availability window (required + ordering). */
function addAvailabilityErrors(e: TemplateErrors, t: RandomRewardTemplate): void {
  if (!t.timeLimited) return
  if (t.availableFrom === null || t.availableFrom.length === 0) {
    e.availableFrom = 'Start time is required when time-limited.'
  }
  if (t.availableTo === null || t.availableTo.length === 0) {
    e.availableTo = 'End time is required when time-limited.'
  }
  if (
    t.availableFrom !== null &&
    t.availableFrom.length > 0 &&
    t.availableTo !== null &&
    t.availableTo.length > 0 &&
    Date.parse(t.availableFrom) >= Date.parse(t.availableTo)
  ) {
    e.availableTo = 'End time must be after start time.'
  }
}

/** Validate the expiration-duration value against min and max bounds. */
function addExpirationError(e: TemplateErrors, ms: number): void {
  if (!Number.isFinite(ms) || ms < MIN_EXPIRATION_MS) {
    e.expirationDurationMs = 'Expiration must be at least 0.01 hours (36 seconds).'
    return
  }
  if (ms > MAX_EXPIRATION_MS) {
    e.expirationDurationMs = `Expiration must be at most ${String(MAX_EXPIRATION_MS)} ms (26 280 hours).`
  }
}

/** Validate a per-user limit field (whole number within 0..LIMIT_MAX). */
function addLimitError(e: TemplateErrors, key: 'limitPerDay' | 'limitTotal', value: number | null): void {
  if (value === null) return
  if (!Number.isInteger(value) || value < 0 || value > LIMIT_MAX) {
    e[key] = `Must be a whole number 0–${String(LIMIT_MAX)}.`
  }
}
