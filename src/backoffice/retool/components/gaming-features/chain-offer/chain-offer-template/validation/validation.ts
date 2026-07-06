// Chain Offer Template validation — mirrors prod validators byte-for-byte.
// Source of truth: monetisation/.../GameFeatures/lib/saveCO.js + prod
// CreateOfferChainTemplateRequest Bean Validation.
//
// FREE items use the shared rewards-picker validation (validateRewardList)
// over `draftRewards` — matches prod saveCO.js:25-43 where each rewardDetail
// is validated as a Reward atom.
//
// PURCHASE / MULTIPLE_PURCHASE items must have exactly one PURCHASE_OFFER
// row in `content` with `purchaseOfferTemplateCode` set (saveCO.js:67-70 —
// `purchase_offer_template_code` is required). MULTIPLE_PURCHASE is a
// production template-wide mode: either every map item is MULTIPLE_PURCHASE or
// none is. MULTIPLE_PURCHASE templates additionally require every item's
// purchase-offer code to be unique across items — mirrors prod
// COMapItemContentContainer.rsx:497-499 disabledByIndex rule.

import type {
  ChainOfferTemplate,
  MapType,
  Placement,
  PlacementType,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import {
  MAX_EXPIRATION_MS,
  MIN_EXPIRATION_MS,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-template/model/types'
import { hasPresentMessageInFields } from '@/backoffice/retool/shared/validation'
import { assignFigmaErrors, detectDynamicFigmaMap, detectFigmaMap } from './validation.figma'
import { assignItemErrors, type ItemErrors } from './itemValidation'

export { CHAIN_OFFER_REWARD_VALIDATION_CONFIG, hasItemErrors, validateItem, type ItemErrors } from './itemValidation'

/** Per-placement errors. */
export interface PlacementErrors {
  placementTypeId?: string
  placementTypeThemeId?: string
}

/** Errors for the full template. */
export interface ChainOfferTemplateErrors {
  name?: string
  displayName?: string
  displayNameShort?: string
  displayTagline?: string
  displayDescription?: string
  displayDescriptionShort?: string
  iconSmall?: string
  iconLarge?: string
  iconInbox?: string
  arrowImgUrl?: string
  termUrl?: string
  availableFrom?: string
  availableTo?: string
  expirationDurationMs?: string
  placements?: string
  placementErrors: Map<number, PlacementErrors>
  mapType?: string
  items?: string
  itemErrors: Map<number, ItemErrors>
  mapListItemBackgrounds?: string
  figmaTheme?: string
  /** Set when the active map type's `feature_key === 'dynamic_figma'` and
   *  the user has not picked a theme. Mirrors prod behaviour where
   *  `dynamicFigmaThemeId` is required for dynamic-figma maps. */
  dynamicFigmaThemeId?: string
}

const URL_RE = /^https?:\/\/.+/
const URL_MAX = 2048
const NAME_MIN = 3
const NAME_MAX = 128
const SHORT_NAME_MAX = 96
const TAGLINE_MAX = 16
const LONG_DESC_MAX = 2048
const DESC_MAX = 512
const ONE_DAY_MS = 86_400_000

const NAME_RE = /^[a-zA-Z0-9_\-\s'.?!]+$/
const NAME_CHARS_HINT = 'letters, numbers, spaces, and: _ - ? !'
const DISPLAY_NAME_RE = /^[a-zA-Z0-9_\-\s'.?!%]+$/
const DISPLAY_NAME_CHARS_HINT = 'letters, numbers, spaces, and: _ - ? ! %'

const TEMPLATE_ERROR_KEYS: readonly (keyof ChainOfferTemplateErrors)[] = [
  'name',
  'displayName',
  'displayNameShort',
  'displayTagline',
  'displayDescription',
  'displayDescriptionShort',
  'iconSmall',
  'iconLarge',
  'iconInbox',
  'arrowImgUrl',
  'termUrl',
  'availableFrom',
  'availableTo',
  'expirationDurationMs',
  'placements',
  'mapType',
  'items',
  'mapListItemBackgrounds',
  'figmaTheme',
  'dynamicFigmaThemeId',
]

/** Context required to run the item-level & figma validators. */
export interface ValidateContext {
  mapTypes: readonly MapType[]
  placementTypes?: readonly PlacementType[]
}

/** True when any error blocks save. */
export function hasTemplateErrors(e: ChainOfferTemplateErrors): boolean {
  if (hasPresentMessageInFields(e, TEMPLATE_ERROR_KEYS)) return true
  if (e.itemErrors.size > 0) return true
  if (e.placementErrors.size > 0) return true
  return false
}

/** Validate the full chain-offer template. Pass catalog maps as context. */
export function validateTemplate(
  t: ChainOfferTemplate,
  ctx: ValidateContext = { mapTypes: [], placementTypes: [] },
): ChainOfferTemplateErrors {
  const isFigmaMap = detectFigmaMap(t, ctx)
  const isDynamicFigmaMap = detectDynamicFigmaMap(t, ctx)
  const isListMap = detectMapFeature(t, ctx.mapTypes, 'list')
  const requiresInboxIcon = hasInboxPlacement(t.placements, ctx.placementTypes ?? [])

  const out: ChainOfferTemplateErrors = {
    ...validateRequired(t, requiresInboxIcon),
    ...validateOptionalDescriptions(t),
    ...validateAvailability(t),
    ...validateDuration(t),
    ...validateMapBlock(t),
    placementErrors: new Map(),
    itemErrors: new Map(),
  }
  assignPlacementErrors(out, t.placements)
  // Item-level offer images are NOT required for dynamic_figma maps — the
  // theme bundles them. Only the legacy `figma` feature requires per-item
  // locked/unlocked/claimed images.
  assignItemErrors(out, t.items, isFigmaMap)
  assignMapListBackgrounds(out, t, isListMap)
  // Skip the legacy figma-theme structural check for dynamic_figma maps —
  // those maps do not carry inline `figmaTheme` data; their theme is
  // resolved server-side from `dynamicFigmaThemeId`.
  assignFigmaErrors(out, t, isFigmaMap && !isDynamicFigmaMap)
  if (isDynamicFigmaMap) {
    if (t.dynamicFigmaThemeId === null || !(t.dynamicFigmaThemeId > 0)) {
      out.dynamicFigmaThemeId = 'A theme is required for Dynamic Figma maps.'
    }
  }
  return out
}

/** Validate the required identity, display, and icon URL fields. */
function validateRequired(t: ChainOfferTemplate, requiresInboxIcon: boolean): Partial<ChainOfferTemplateErrors> {
  const out: Partial<ChainOfferTemplateErrors> = {}
  const name = validateRequiredString(t.name, 'Name', NAME_MIN, NAME_MAX, NAME_RE, NAME_CHARS_HINT)
  if (name !== undefined) out.name = name
  const dn = validateRequiredString(
    t.displayName,
    'Display name',
    NAME_MIN,
    NAME_MAX,
    DISPLAY_NAME_RE,
    DISPLAY_NAME_CHARS_HINT,
  )
  if (dn !== undefined) out.displayName = dn
  const dns = validateRequiredString(
    t.displayNameShort,
    'Short display name',
    NAME_MIN,
    SHORT_NAME_MAX,
    DISPLAY_NAME_RE,
    DISPLAY_NAME_CHARS_HINT,
  )
  if (dns !== undefined) out.displayNameShort = dns
  const is = validateUrl(t.iconSmall, 'Icon small', true)
  if (is !== undefined) out.iconSmall = is
  const il = validateUrl(t.iconLarge, 'Icon large', true)
  if (il !== undefined) out.iconLarge = il
  const ii = requiresInboxIcon
    ? validateUrl(t.iconInbox ?? '', 'Icon inbox', true)
    : validateOptionalUrl(t.iconInbox, 'Icon inbox')
  if (ii !== undefined) out.iconInbox = ii
  const au = validateOptionalUrl(t.arrowImgUrl, 'Arrow image URL')
  if (au !== undefined) out.arrowImgUrl = au
  const tu = validateOptionalUrl(t.termUrl, 'Term URL')
  if (tu !== undefined) out.termUrl = tu
  return out
}

/** Validate the optional long/short description and tagline lengths. */
function validateOptionalDescriptions(t: ChainOfferTemplate): Partial<ChainOfferTemplateErrors> {
  const out: Partial<ChainOfferTemplateErrors> = {}
  const dd = validateOptionalString(t.displayDescription, 'Description', LONG_DESC_MAX)
  if (dd !== undefined) out.displayDescription = dd
  const dds = validateOptionalString(t.displayDescriptionShort, 'Short description', DESC_MAX)
  if (dds !== undefined) out.displayDescriptionShort = dds
  const dt = validateOptionalString(t.displayTagline, 'Tagline', TAGLINE_MAX)
  if (dt !== undefined) out.displayTagline = dt
  return out
}

/** Validate the time-limited From/To window when isTimeLimited is on. */
function validateAvailability(t: ChainOfferTemplate): Partial<ChainOfferTemplateErrors> {
  const out: Partial<ChainOfferTemplateErrors> = {}
  if (!t.isTimeLimited) return out
  if (t.availableFrom === null || t.availableFrom.length === 0) {
    out.availableFrom = 'Start date is required when time-limited.'
  }
  if (t.availableTo === null || t.availableTo.length === 0) {
    out.availableTo = 'End date is required when time-limited.'
  }
  if (t.availableFrom !== null && t.availableFrom.length > 0 && t.availableTo !== null && t.availableTo.length > 0) {
    const fromMs = Date.parse(t.availableFrom)
    const toMs = Date.parse(t.availableTo)
    if (Number.isFinite(fromMs) && Number.isFinite(toMs) && toMs < fromMs + ONE_DAY_MS) {
      out.availableTo = 'End date must be at least 1 day after the start date.'
    }
  }
  return out
}

/** Validate the per-instance expiration window against prod NumberInput bounds. */
function validateDuration(t: ChainOfferTemplate): Partial<ChainOfferTemplateErrors> {
  const out: Partial<ChainOfferTemplateErrors> = {}
  if (t.expirationDurationMs < MIN_EXPIRATION_MS) {
    out.expirationDurationMs = 'Expiration must be at least 0.01 hours.'
  } else if (t.expirationDurationMs > MAX_EXPIRATION_MS) {
    out.expirationDurationMs = 'Expiration must be at most 26280 hours.'
  }
  return out
}

/** Validate the template-level mapType selection. */
function validateMapBlock(t: ChainOfferTemplate): Partial<ChainOfferTemplateErrors> {
  const out: Partial<ChainOfferTemplateErrors> = {}
  if (t.mapType.code.length === 0) out.mapType = 'Map type is required.'
  return out
}

/** Validate every URL in the map-list backgrounds array. */
function assignMapListBackgrounds(errors: ChainOfferTemplateErrors, t: ChainOfferTemplate, isListMap: boolean): void {
  if (!isListMap) return
  const bg = t.mapType.params?.mapListItemBackgrounds?.listValue ?? []
  for (const url of bg) {
    if (url.length === 0) continue
    const e = validateUrl(url, 'Background URL', false)
    if (e !== undefined) {
      errors.mapListItemBackgrounds = e
      return
    }
  }
}

/** Populate placementErrors when a placement is missing its type or theme. */
function assignPlacementErrors(errors: ChainOfferTemplateErrors, placements: Placement[]): void {
  if (placements.length === 0) {
    errors.placements = 'At least one placement is required.'
    return
  }
  placements.forEach((p, i) => {
    const e: PlacementErrors = {}
    if (!(p.placementTypeId > 0)) {
      e.placementTypeId = 'Placement type is required.'
    }
    if (p.placementTypeThemeId === null || !(p.placementTypeThemeId > 0)) {
      e.placementTypeThemeId = 'Theme is required.'
    }
    if (Object.keys(e).length > 0) errors.placementErrors.set(i, e)
  })
}

/** True when the active map catalog row carries the requested feature key. */
function detectMapFeature(t: ChainOfferTemplate, mapTypes: readonly MapType[], featureKey: string): boolean {
  const code = t.mapType.code.trim().toLowerCase()
  if (code.length === 0) return false
  return mapTypes.some((m) => m.code.trim().toLowerCase() === code && (m.feature_key ?? '') === featureKey)
}

/** Prod marks Inbox Icon URL required when any selected placement type is the
 *  `inbox_notification` catalog row. */
function hasInboxPlacement(placements: readonly Placement[], placementTypes: readonly PlacementType[]): boolean {
  return placements.some((p) =>
    placementTypes.some((t) => t.feature_key === 'inbox_notification' && t.id === p.placementTypeId),
  )
}

/** Validate a required string against length bounds and an optional regex. */
function validateRequiredString(
  v: string,
  label: string,
  min: number,
  max: number,
  regex?: RegExp,
  charsHint?: string,
): string | undefined {
  const trimmed = v.trim()
  if (trimmed.length === 0) return `${label} is required.`
  if (trimmed.length < min) return `${label} must be at least ${String(min)} characters.`
  if (trimmed.length > max) return `${label} must be at most ${String(max)} characters.`
  if (regex !== undefined && !regex.test(trimmed))
    return `${label} may only contain ${charsHint ?? 'valid characters'}.`
  return undefined
}

/** Validate an optional string only if non-empty, against a max length. */
function validateOptionalString(v: string, label: string, max: number): string | undefined {
  if (v.length === 0) return undefined
  if (v.length > max) return `${label} must be at most ${String(max)} characters.`
  return undefined
}

/** Validate a string against the http(s) URL pattern and length cap. */
function validateUrl(v: string, label: string, required: boolean): string | undefined {
  if (v.length === 0) {
    return required ? `${label} is required.` : undefined
  }
  if (v.length > URL_MAX) return `${label} must be at most ${String(URL_MAX)} characters.`
  if (!URL_RE.test(v)) return `${label} must be a valid http(s) URL.`
  return undefined
}

/** Validate a nullable URL string, skipping null/empty inputs. */
function validateOptionalUrl(v: string | null, label: string): string | undefined {
  if (v === null) return undefined
  return validateUrl(v, label, false)
}
