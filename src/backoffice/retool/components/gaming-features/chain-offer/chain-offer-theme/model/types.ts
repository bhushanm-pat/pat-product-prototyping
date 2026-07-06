/**
 * Chain Offer Theme DTO types — mirrors prod ApiChainOfferDynamicFigmaTheme
 * wire shape byte-for-byte. Save body is `{ dynamicFigmaTheme: ChainOfferTheme }`.
 * Offer payload is nested into stateImages / foregroundOverlays / buttonIcons /
 * rewardIcons groups, matching prod retool's GenerateChainOffersThemeOffers.js
 * and AddChainOffersThemeOffer.js.
 */

import { defineDto } from '@/backoffice/retool/shared/dto'
import { asRecord, readNullableString, readNumber, readString } from '@/backoffice/retool/shared/retool'

/** Offer state-image URLs (locked / unlocked / claimed). */
export interface ChainOfferThemeOfferStateImages {
  lockedUrl: string
  unlockedUrl: string
  claimedUrl: string
}

/** Offer foreground overlay URLs (per state). */
export interface ChainOfferThemeOfferForegroundOverlays {
  lockedUrl: string
  unlockedUrl: string
  claimedUrl: string
}

/** Per-state button icon URLs. */
export interface ChainOfferThemeOfferButtonIcons {
  defaultIconUrl: string
  hoverIconUrl: string
  activeIconUrl: string
  disabledIconUrl: string
  claimedIconUrl: string
}

/** Per-reward-type icon URLs surfaced inside an offer. */
export interface ChainOfferThemeOfferRewardIcons {
  gcIconUrl: string
  scIconUrl: string
  freeSpinsIconUrl: string
  purchaseIconUrl: string
}

/** Per-offer image set for a dynamic figma theme. */
export interface ChainOfferThemeOffer {
  code: string
  position: number
  stateImages: ChainOfferThemeOfferStateImages
  foregroundOverlays: ChainOfferThemeOfferForegroundOverlays
  buttonIcons: ChainOfferThemeOfferButtonIcons
  rewardIcons: ChainOfferThemeOfferRewardIcons
}

/** Full theme row round-tripped with the backend (prod parity shape). */
export interface ChainOfferTheme {
  id?: string | null
  /** Stable UUID slug returned by the GET RPC; identifier shown in chrome
   *  copy chip. Null on a "new" theme. */
  code: string | null
  name: string
  positionsJson: string
  backgroundImageUrl: string
  headerActiveUrl: string
  headerSuccessUrl: string
  headerFailUrl: string
  offers: ChainOfferThemeOffer[]
}

/** Save payload envelope — matches prod `requestBody` of
 *  `createOrUpdateDynamicFigmaTheme`: `{"id":..., "dynamicFigmaTheme":{...}}`.
 *  Prod sends `id` as a top-level peer (functions.rsx:4825), not nested
 *  inside the theme object. The datasource binds `{{ payload.id }}`. */
export interface SaveChainOfferThemePayload {
  id: string | null
  dynamicFigmaTheme: ChainOfferTheme
}

/** Minimum offer count accepted by the bulk generator. */
export const OFFER_COUNT_MIN = 1
/** Maximum offer count accepted by the bulk generator. */
export const OFFER_COUNT_MAX = 32
/** Default offer count when seeding a new theme. */
export const OFFER_COUNT_DEFAULT = 3

/** Identifier for the active top-level tab in the theme editor. */
export type ThemeTab = 'basic' | 'global' | 'offers'

/** Offer-count presets surfaced as quick-pick chips on the generator. */
export const OFFER_COUNT_PRESETS: readonly number[] = [1, 3, 5, 8, 12, 16]

/** Empty state-images set. */
const EMPTY_STATE_IMAGES: ChainOfferThemeOfferStateImages = {
  lockedUrl: '',
  unlockedUrl: '',
  claimedUrl: '',
}

/** Empty foreground overlays set. */
const EMPTY_FOREGROUND_OVERLAYS: ChainOfferThemeOfferForegroundOverlays = {
  lockedUrl: '',
  unlockedUrl: '',
  claimedUrl: '',
}

/** Empty button icons set. */
const EMPTY_BUTTON_ICONS: ChainOfferThemeOfferButtonIcons = {
  defaultIconUrl: '',
  hoverIconUrl: '',
  activeIconUrl: '',
  disabledIconUrl: '',
  claimedIconUrl: '',
}

/** Empty reward icons set. */
const EMPTY_REWARD_ICONS: ChainOfferThemeOfferRewardIcons = {
  gcIconUrl: '',
  scIconUrl: '',
  freeSpinsIconUrl: '',
  purchaseIconUrl: '',
}

/** Blank offer with code="offer1" and every URL blank. */
export const EMPTY_OFFER: ChainOfferThemeOffer = {
  code: 'offer1',
  position: 1,
  stateImages: { ...EMPTY_STATE_IMAGES },
  foregroundOverlays: { ...EMPTY_FOREGROUND_OVERLAYS },
  buttonIcons: { ...EMPTY_BUTTON_ICONS },
  rewardIcons: { ...EMPTY_REWARD_ICONS },
}

/** Default "new theme" shape. */
export const EMPTY_THEME: ChainOfferTheme = {
  id: null,
  code: null,
  name: '',
  positionsJson: '',
  backgroundImageUrl: '',
  headerActiveUrl: '',
  headerSuccessUrl: '',
  headerFailUrl: '',
  offers: [],
}

/** Coerce a raw state-images blob into the typed sub-record. */
function coerceStateImages(raw: unknown, parent: Record<string, unknown>): ChainOfferThemeOfferStateImages {
  const r = asRecord(raw)
  return {
    lockedUrl: readString(r.lockedUrl ?? parent.lockedImageUrl),
    unlockedUrl: readString(r.unlockedUrl ?? parent.unlockedImageUrl),
    claimedUrl: readString(r.claimedUrl ?? parent.claimedImageUrl),
  }
}

/** Coerce a raw foreground-overlays blob into the typed sub-record. */
function coerceForegroundOverlays(
  raw: unknown,
  parent: Record<string, unknown>,
): ChainOfferThemeOfferForegroundOverlays {
  const r = asRecord(raw)
  return {
    lockedUrl: readString(r.lockedUrl ?? parent.foregroundLockedImageUrl),
    unlockedUrl: readString(r.unlockedUrl ?? parent.foregroundUnlockedImageUrl),
    claimedUrl: readString(r.claimedUrl ?? parent.foregroundClaimedImageUrl),
  }
}

/** Coerce a raw button-icons blob into the typed sub-record. */
function coerceButtonIcons(raw: unknown, parent: Record<string, unknown>): ChainOfferThemeOfferButtonIcons {
  const r = asRecord(raw)
  return {
    defaultIconUrl: readString(r.defaultIconUrl ?? parent.buttonDefaultIconUrl),
    hoverIconUrl: readString(r.hoverIconUrl ?? parent.buttonHoverIconUrl),
    activeIconUrl: readString(r.activeIconUrl ?? parent.buttonActiveIconUrl),
    disabledIconUrl: readString(r.disabledIconUrl ?? parent.buttonDisabledIconUrl),
    claimedIconUrl: readString(r.claimedIconUrl ?? parent.buttonClaimedIconUrl),
  }
}

/** Coerce a raw reward-icons blob into the typed sub-record. */
function coerceRewardIcons(raw: unknown, parent: Record<string, unknown>): ChainOfferThemeOfferRewardIcons {
  const r = asRecord(raw)
  return {
    gcIconUrl: readString(r.gcIconUrl ?? parent.gcIconUrl),
    scIconUrl: readString(r.scIconUrl ?? parent.scIconUrl),
    freeSpinsIconUrl: readString(r.freeSpinsIconUrl ?? parent.freeSpinsIconUrl),
    purchaseIconUrl: readString(r.purchaseIconUrl ?? parent.purchaseIconUrl),
  }
}

/** Coerce a raw offer blob into a typed ChainOfferThemeOffer. */
function coerceOffer(raw: unknown, fallbackIndex: number): ChainOfferThemeOffer {
  const r = asRecord(raw)
  const fallbackCode = `offer${String(fallbackIndex + 1)}`
  const code = readString(r.code)
  const rawCode = code.length > 0 ? code : readString(r.offerKey)
  return {
    code: rawCode.length > 0 ? rawCode : fallbackCode,
    position: readNumber(r.position, fallbackIndex + 1),
    stateImages: coerceStateImages(r.stateImages, r),
    foregroundOverlays: coerceForegroundOverlays(r.foregroundOverlays, r),
    buttonIcons: coerceButtonIcons(r.buttonIcons, r),
    rewardIcons: coerceRewardIcons(r.rewardIcons, r),
  }
}

/**
 * Mirrors prod admin DTO `ApiChainOfferDynamicFigmaTheme` save body
 * (`monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/lib/GenerateCOThemeOffers.js`
 * and the `dynamicFigmaTheme` envelope at `functions.rsx`'s
 * `createOrUpdateDynamicFigmaTheme` request body). Multi-source field
 * aliases (`headerActiveUrl ?? headerActiveImageUrl`, per-offer
 * `code/offerKey`, parent-row image-URL fallbacks) handled inline because
 * legacy theme exports use the prototype flat-image shape, not the
 * canonical nested groups.
 */
const themeDto = defineDto<ChainOfferTheme>({
  // Prod retool accepts any of (id, code, name) as a "loaded" anchor; an
  // entirely empty row collapses to null (new mode).
  identity: (parsed) => {
    if (Object.keys(parsed).length === 0) return false
    const hasId = readNullableString(parsed['id']) !== null || readNullableString(parsed['code']) !== null
    const hasName = readNullableString(parsed['name']) !== null
    return hasId || hasName
  },
  fields: {
    id: {
      // Theme `id` is a UUID string (prod parity) — stays nullable.
      kind: 'custom',
      camel: 'id',
      snake: 'id',
      empty: null,
      coerce: (raw, parent) => {
        return readNullableString(raw) ?? readNullableString(parent['code'])
      },
    },
    code: {
      kind: 'string|null',
      camel: 'code',
      snake: 'code',
      empty: null,
    },
    name: {
      kind: 'custom',
      camel: 'name',
      snake: 'name',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    positionsJson: {
      kind: 'custom',
      camel: 'positionsJson',
      snake: 'positions_json',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    backgroundImageUrl: {
      kind: 'custom',
      camel: 'backgroundImageUrl',
      snake: 'background_image_url',
      empty: '',
      coerce: (raw) => readString(raw),
    },
    headerActiveUrl: {
      // Prototype flat-image fallback: legacy exports name this
      // `headerActiveImageUrl` (no nested group).
      kind: 'custom',
      camel: 'headerActiveUrl',
      snake: 'header_active_url',
      empty: '',
      coerce: (raw, parent) => readString(raw !== undefined ? raw : parent['headerActiveImageUrl']),
    },
    headerSuccessUrl: {
      kind: 'custom',
      camel: 'headerSuccessUrl',
      snake: 'header_success_url',
      empty: '',
      coerce: (raw, parent) => readString(raw !== undefined ? raw : parent['headerSuccessImageUrl']),
    },
    headerFailUrl: {
      kind: 'custom',
      camel: 'headerFailUrl',
      snake: 'header_fail_url',
      empty: '',
      coerce: (raw, parent) => readString(raw !== undefined ? raw : parent['headerFailImageUrl']),
    },
    offers: {
      kind: 'array',
      camel: 'offers',
      snake: 'offers',
      empty: [],
      coerceElement: (raw, index) => coerceOffer(raw, index),
    },
  },
})

/**
 * Coerce a raw Retool-delivered object into a strict `ChainOfferTheme`.
 * Returns null for empty / non-plausible rows so the editor can render
 * "new" mode with empty defaults.
 */
export function coerceLoadedTheme(raw: unknown): ChainOfferTheme | null {
  return themeDto.coerce(raw)
}
