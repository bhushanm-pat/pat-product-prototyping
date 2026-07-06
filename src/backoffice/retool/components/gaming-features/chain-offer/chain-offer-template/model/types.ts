// Chain Offer Template types — mirrors prod CreateOfferChainTemplate /
// UpdateOfferChainTemplate DTOs. FREE items use the shared <RewardPicker>
// (codes-only on the wire per ADR-0003); PURCHASE / MULTIPLE_PURCHASE items
// keep typed-scalar content[] rows (saveCO.js:67-70). See helpers.ts for
// the two-phase save + per-atom UPPERCASE proto-enum mapping.

import type { Reward } from '@/backoffice/retool/shared/pickers/rewards-picker'

/** Discriminator for a map item — values from prod OfferChainMapItemTypeItem enum. */
export type ChainOfferItemType = 'FREE' | 'PURCHASE' | 'MULTIPLE_PURCHASE'

/** Per-offer type discriminator — mirrors prod
 *  ApiOfferChainMapItemOfferType (uam-commons/.../offerchain.proto:313-322). */
export type ChainOfferItemOfferType =
  'GC' | 'SC' | 'FREE_SPINS' | 'PURCHASE_OFFER' | 'RANDOM_REWARD' | 'THIRD_PARTY' | 'CARD' | 'UNKNOWN'

/**
 * One typed offer payload inside a map item's content[]. The proto's
 * deprecated typed-scalar fields (gcAmount, scAmount, freeSpinsAmount /
 * Value / BetLevel / GameId, fallback1Value / Bet / Game,
 * fallback2Value / Bet / Game, offerImages) were dropped in
 * migration 0026 — the swap-day path is rewardCode-only. Only
 * `randomRewardIds`, `purchaseOfferTemplateCode`, `rewardCode`, and
 * `thirdPartyRewardCode` carry meaningful values.
 */
export interface ChainOfferItemOffer {
  id?: number | null
  code?: string | null
  type: ChainOfferItemOfferType
  randomRewardIds: number[]
  purchaseOfferTemplateCode: string | null
  rewardCode: string | null
  thirdPartyRewardCode: string | null
}

/** Button-image set for an offer card — one URL per interaction state. */
export interface ButtonImages {
  defaultImage: string | null
  hover: string | null
  active: string | null
  disabled: string | null
  claimed: string | null
}

/** Offer-card image set — each state is an optional URL. */
export interface OfferImages {
  locked: string | null
  unlocked: string | null
  claimed: string | null
}

/** Header image triple for a figma theme. */
export interface FigmaHeaderImages {
  active: string | null
  success: string | null
  fail: string | null
}

/** Optional figma theme — `configJson` is raw JSON-encoded positions text. */
export interface FigmaTheme {
  configJson: string | null
  backgroundImage: string | null
  headerImages: FigmaHeaderImages
}

/** Map-type params — prod passes these through as a typed bag. */
export interface MapTypeParams {
  mapListHeader?: { stringValue: string } | null
  mapListItemBackgrounds?: { listValue: string[] } | null
}

/** Template-level map-theme reference. Wire-shape parity with prod's
 *  CreateChainOfferTemplate body (functions.rsx:2123 emits
 *  `mapTheme: { code: ... }`) — code-only, no `themeId`. Demo persists the
 *  associated theme via per-placement `offer_chain_template_placement_type.theme_id`. */
export interface MapThemeRef {
  code: string | null
}

/** Draft placement row. Prod save requires `placementTypeThemeId`; draft state
 *  keeps `null` until validation forces the user to choose one. */
export interface Placement {
  placementTypeId: number
  placementTypeThemeId: number | null
}

/**
 * A single map item — the "step" users progress through.
 *
 * - `content[]`: typed offers (PURCHASE / MULTIPLE_PURCHASE only). For FREE
 *   items it is rebuilt at save time from `draftRewards` + `rewardCodes` —
 *   each draft atom emits a row with the proto-mapped UPPERCASE type, each
 *   orphan code emits a `type='UNKNOWN'` row. See helpers.ts.
 * - `rewardCodes[]` (FREE only): orphan codes from load — atoms that didn't
 *   hydrate (mirror of prod `ChainOfferTemplateEditToggler.js`).
 * - `draftRewards[]` (FREE only): UI-only staging for the shared
 *   `<RewardPicker>`. Hydrated from `rewardCodes` on load; codes assigned
 *   by Phase A. Never serialized to the feature DTO.
 */
export interface ChainOfferItem {
  id?: number | null
  code?: string | null
  position: number
  name: string
  type: ChainOfferItemType
  displayTagline: string | null
  displayTitle: string | null
  displayDescription: string | null
  backgroundImageUrl: string | null
  smallOpenIconUrl: string | null
  largeOpenIconUrl: string | null
  smallDoneIconUrl: string | null
  largeDoneIconUrl: string | null
  images: OfferImages | null
  buttonImages: ButtonImages | null
  /** Typed per-offer entries — mirrors prod AdminOfferChainMapItem.content.
   *  For FREE items this is rebuilt at save time from rewardCodes; in-memory
   *  it stays empty so the editor surfaces only one source of truth. */
  content: ChainOfferItemOffer[]
  /** FREE-only persisted reward atom codes (UUIDs). Empty for PURCHASE items. */
  rewardCodes: string[]
  /** FREE-only UI-only staging for the shared RewardPicker. Never serialized. */
  draftRewards: Reward[]
}

/** Embedded value-object form of a Dynamic Figma theme. Mirrors prod proto
 *  `ApiChainOfferDynamicFigmaTheme` (offerchain.proto:388-392) — required
 *  strings on the wire, with optional sub-fields on `headerImages`
 *  (proto:394-398). The demo always sends `dynamicFigmaThemeId` instead of
 *  this embed; kept here for type completeness so a future change can
 *  populate it without a wire-shape migration. */
export interface DynamicFigmaThemeEmbed {
  configJson: string
  backgroundImage: string
  headerImages: {
    active: string | null
    success: string | null
    fail: string | null
  }
}

/**
 * Root chain-offer template. Mirrors prod CreateOfferChainTemplate /
 * UpdateOfferChainTemplate — `id` is BIGINT, mapTheme lives per-placement
 * (NOT on the template).
 */
export interface ChainOfferTemplate {
  id: number | null
  /** Stable UUID slug used in URLs, save handoff, and the editor header
   *  copy chip. Returned by `offer_chain.get_offer_chain_template_json` —
   *  null on the "new" template. */
  code: string | null
  name: string
  displayName: string
  displayNameShort: string
  displayTagline: string
  displayDescription: string
  displayDescriptionShort: string
  isActive: boolean
  isTimeLimited: boolean
  isHidden: boolean
  isTest: boolean
  iconSmall: string
  iconLarge: string
  iconInbox: string | null
  arrowImgUrl: string | null
  termUrl: string | null
  availableFrom: string | null
  availableTo: string | null
  expirationDurationMs: number
  placements: Placement[]
  mapType: { code: string; params: MapTypeParams | null }
  /** Template-level map-theme reference (prod proto field). Demo persists via
   *  per-placement `placementTypeThemeId`; this is wire-shape parity. */
  mapTheme: MapThemeRef | null
  items: ChainOfferItem[]
  rewardOfferOnly: boolean
  figmaTheme: FigmaTheme | null
  /** When the active map type's `feature_key === 'dynamic_figma'`, this
   *  holds the picked theme's BIGINT id. Mirrors prod proto:361
   *  `optional int64 dynamicFigmaThemeId`. */
  dynamicFigmaThemeId: number | null
  /** Embedded value-object form. Prod proto:360 ships
   *  `optional ApiChainOfferDynamicFigmaTheme dynamicFigmaTheme`. The demo
   *  always sends the id (above) instead of this embed; kept here for type
   *  completeness so a future change can populate it without a wire-shape
   *  change. Always null on save in this codebase. */
  dynamicFigmaTheme: DynamicFigmaThemeEmbed | null
  /** Free-form admin tags. Round-trip via `offer_chain.offer_chain_template.tags`;
   *  prod sends `tags || []` on every save body
   *  (functions.rsx CreateChainOfferTemplate). */
  tags: string[]
}

/** Save-request envelope — flat per prod (`ApiOfferChainTemplateInfo` is sent
 *  directly as the body, no `chainOffer` wrapper). The type alias preserves
 *  the historical name so call sites stay grep-able. */
export type SaveChainOfferTemplatePayload = ChainOfferTemplate

/** Map-type catalog row (offer_chain_map_type). */
export interface MapType {
  id: number
  code: string
  name: string
  feature_key?: string | null
}

/** Placement-type catalog row (offer_chain_placement_type). */
export interface PlacementType {
  id: number
  code: string
  name: string
  feature_key?: string | null
}

/** Global prod `offer_chain.offer_chain_theme` catalog row. */
export interface PlacementTheme {
  id: number
  name: string
}

/** Milliseconds in one hour — used to convert hour inputs to ms. */
export const ONE_HOUR_MS = 3_600_000
/** Prod Retool NumberInput lower bound for expires-after hours. */
export const MIN_EXPIRATION_HOURS = 0.01
/** Prod Retool NumberInput upper bound for expires-after hours. */
export const MAX_EXPIRATION_HOURS = 26_280
/** Minimum persisted expiration window in milliseconds. Rounded to an integer
 *  because `MIN_EXPIRATION_HOURS * ONE_HOUR_MS` drifts to 36000.0000000001 in
 *  IEEE 754 — and the UI persists `Math.round(hours * ONE_HOUR_MS)`, so a
 *  user entering exactly 0.01 h must clear validation. */
export const MIN_EXPIRATION_MS = Math.round(MIN_EXPIRATION_HOURS * ONE_HOUR_MS)
/** Maximum persisted expiration window in milliseconds. */
export const MAX_EXPIRATION_MS = MAX_EXPIRATION_HOURS * ONE_HOUR_MS
/** Default expiration window in hours for new templates. */
export const DEFAULT_EXPIRATION_HOURS = 168

/** Build a fresh blank typed-offer entry. */
export function blankOffer(type: ChainOfferItemOfferType = 'GC'): ChainOfferItemOffer {
  return {
    id: null,
    code: null,
    type,
    randomRewardIds: [],
    purchaseOfferTemplateCode: null,
    rewardCode: null,
    thirdPartyRewardCode: null,
  }
}

/** Build a new blank item at the end of an existing list. */
export function blankItem(position: number): ChainOfferItem {
  return {
    id: null,
    code: null,
    position,
    name: 'Untitled',
    type: 'FREE',
    displayTagline: null,
    displayTitle: null,
    displayDescription: null,
    backgroundImageUrl: null,
    smallOpenIconUrl: null,
    largeOpenIconUrl: null,
    smallDoneIconUrl: null,
    largeDoneIconUrl: null,
    images: null,
    buttonImages: null,
    content: [],
    rewardCodes: [],
    draftRewards: [],
  }
}

/** Default "new template" shape. */
export const EMPTY_TEMPLATE: ChainOfferTemplate = {
  id: null,
  code: null,
  name: '',
  displayName: '',
  displayNameShort: '',
  displayTagline: '',
  displayDescription: '',
  displayDescriptionShort: '',
  isActive: false,
  isTimeLimited: false,
  isHidden: false,
  isTest: false,
  iconSmall: '',
  iconLarge: '',
  iconInbox: null,
  arrowImgUrl: null,
  termUrl: null,
  availableFrom: null,
  availableTo: null,
  expirationDurationMs: DEFAULT_EXPIRATION_HOURS * ONE_HOUR_MS,
  placements: [],
  mapType: { code: '', params: null },
  mapTheme: null,
  items: [blankItem(1)],
  rewardOfferOnly: false,
  figmaTheme: null,
  dynamicFigmaThemeId: null,
  dynamicFigmaTheme: null,
  tags: [],
}

/** Coerce helpers live in `./coerce.ts` to keep this types-only file under the
 *  500-line cap. Re-exported here so existing import sites (`from './types'`)
 *  keep working. */
export { coerceLoadedTemplate } from './coerce'
