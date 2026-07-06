/**
 * Pure validation for `ChainOfferTheme`. Returns an inline errors object —
 * each leaf is a readable error string or `null` when valid. Rules mirror
 * prod Retool's `COThemeEdit*` custom validations and
 * `OfferValidationRules`.
 */

import { isParseableJson, tryParseJson } from '@/backoffice/retool/shared/json'
import { isRecord } from '@/backoffice/retool/shared/retool'
import { hasPresentMessages, isHttpsUrl, requireHttpsUrl } from '@/backoffice/retool/shared/validation'
import type {
  ChainOfferTheme,
  ChainOfferThemeOffer,
} from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-theme/model/types'

const THEME_NAME_MAX = 255
const POSITION_JSON_KEYS = ['frameSize', 'timer', 'offers', 'buttons'] as const

const PROTOCOL_MESSAGE = 'URL must start with https://'

/** True iff `s` starts with the HTTPS prefix required by prod Retool. */
export function isValidUrl(s: string): boolean {
  return isHttpsUrl(s)
}

/** True iff `s` is parseable JSON. */
export function isValidJson(s: string): boolean {
  return isParseableJson(s)
}

/** Per-offer error map (null when field is valid). */
export interface OfferErrors {
  lockedUrl: string | null
  unlockedUrl: string | null
  claimedUrl: string | null
  foregroundLockedUrl: string | null
  foregroundUnlockedUrl: string | null
  foregroundClaimedUrl: string | null
  buttonDefaultIconUrl: string | null
  buttonHoverIconUrl: string | null
  buttonActiveIconUrl: string | null
  buttonDisabledIconUrl: string | null
  buttonClaimedIconUrl: string | null
  gcIconUrl: string | null
  scIconUrl: string | null
  freeSpinsIconUrl: string | null
  purchaseIconUrl: string | null
}

/** Top-level theme error map. */
export interface ThemeErrors {
  name: string | null
  positionsJson: string | null
  backgroundImageUrl: string | null
  headerActiveUrl: string | null
  headerSuccessUrl: string | null
  headerFailUrl: string | null
  offers: Map<number, OfferErrors>
  offersEmpty: string | null
}

/** Validate a required HTTPS URL field; returns an error string or null. */
function requiredHttpsUrlField(s: string, label: string): string | null {
  return (
    requireHttpsUrl(s, {
      label,
      required: true,
      messages: {
        required: `${label} is required`,
        protocol: PROTOCOL_MESSAGE,
      },
    }) ?? null
  )
}

/** Validate an optional HTTPS URL field; returns an error string or null. */
function optionalHttpsUrlField(s: string): string | null {
  return (
    requireHttpsUrl(s, {
      label: '',
      messages: { protocol: PROTOCOL_MESSAGE },
    }) ?? null
  )
}

/** Validate the required theme name. */
function validateName(name: string): string | null {
  if (name.trim().length === 0) return 'Theme name is required'
  if (name.length > THEME_NAME_MAX) return 'Theme name must be 255 characters or less'
  return null
}

/** Validate the required positions JSON: presence, syntax, and prod keys. */
function validatePositions(s: string): string | null {
  if (s.trim().length === 0) return 'Positions JSON is required'
  const parsed = tryParseJson(s)
  if (parsed === undefined || !hasRequiredPositionKeys(parsed)) {
    return 'JSON must contain: frameSize, timer, offers, buttons'
  }
  return null
}

/** True when parsed positions JSON contains every prod-required root key. */
function hasRequiredPositionKeys(parsed: unknown): boolean {
  return isRecord(parsed) && POSITION_JSON_KEYS.every((key) => key in parsed)
}

/** Validate a single offer's required URL fields (state images). */
export function validateOffer(o: ChainOfferThemeOffer): OfferErrors {
  return {
    lockedUrl: requiredHttpsUrlField(o.stateImages.lockedUrl, 'Locked Image URL'),
    unlockedUrl: requiredHttpsUrlField(o.stateImages.unlockedUrl, 'Unlocked Image URL'),
    claimedUrl: requiredHttpsUrlField(o.stateImages.claimedUrl, 'Claimed Image URL'),
    foregroundLockedUrl: optionalHttpsUrlField(o.foregroundOverlays.lockedUrl),
    foregroundUnlockedUrl: optionalHttpsUrlField(o.foregroundOverlays.unlockedUrl),
    foregroundClaimedUrl: optionalHttpsUrlField(o.foregroundOverlays.claimedUrl),
    buttonDefaultIconUrl: optionalHttpsUrlField(o.buttonIcons.defaultIconUrl),
    buttonHoverIconUrl: optionalHttpsUrlField(o.buttonIcons.hoverIconUrl),
    buttonActiveIconUrl: optionalHttpsUrlField(o.buttonIcons.activeIconUrl),
    buttonDisabledIconUrl: optionalHttpsUrlField(o.buttonIcons.disabledIconUrl),
    buttonClaimedIconUrl: optionalHttpsUrlField(o.buttonIcons.claimedIconUrl),
    gcIconUrl: requiredHttpsUrlField(o.rewardIcons.gcIconUrl, 'GC Icon URL'),
    scIconUrl: requiredHttpsUrlField(o.rewardIcons.scIconUrl, 'SC Icon URL'),
    freeSpinsIconUrl: requiredHttpsUrlField(o.rewardIcons.freeSpinsIconUrl, 'Free Spins Icon URL'),
    purchaseIconUrl: requiredHttpsUrlField(o.rewardIcons.purchaseIconUrl, 'Purchase Icon URL'),
  }
}

/** True when any field of the offer error map is non-null. */
export function hasOfferErrors(e: OfferErrors): boolean {
  return hasPresentMessages(Object.values(e))
}

/** Validate the full theme. */
export function validateTheme(t: ChainOfferTheme): ThemeErrors {
  const offersErrors = new Map<number, OfferErrors>()
  t.offers.forEach((o, i) => {
    const e = validateOffer(o)
    if (hasOfferErrors(e)) offersErrors.set(i, e)
  })
  return {
    name: validateName(t.name),
    positionsJson: validatePositions(t.positionsJson),
    backgroundImageUrl: requiredHttpsUrlField(t.backgroundImageUrl, 'Background Image URL'),
    headerActiveUrl: requiredHttpsUrlField(t.headerActiveUrl, 'Header Active URL'),
    headerSuccessUrl: requiredHttpsUrlField(t.headerSuccessUrl, 'Header Success URL'),
    headerFailUrl: requiredHttpsUrlField(t.headerFailUrl, 'Header Fail URL'),
    offers: offersErrors,
    offersEmpty: t.offers.length === 0 ? 'At least one offer is required.' : null,
  }
}

/** True when any top-level or per-offer error is present. */
export function hasThemeErrors(e: ThemeErrors): boolean {
  return (
    hasPresentMessages([
      e.name,
      e.positionsJson,
      e.backgroundImageUrl,
      e.headerActiveUrl,
      e.headerSuccessUrl,
      e.headerFailUrl,
      e.offersEmpty,
    ]) || e.offers.size > 0
  )
}
