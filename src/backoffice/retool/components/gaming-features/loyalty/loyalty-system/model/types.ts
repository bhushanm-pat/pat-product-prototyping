/**
 * Loyalty System — DTO types + EMPTY_* defaults.
 *
 * Mirrors the prod admin-DTO `SaveLoyaltySystemRequest` / `LoyaltySystem`
 * shape byte-for-byte (prod retool save body in
 * `monetisation/repos/repos/retool/remote-admin/apps/admin/GameFeatures/lib/saveLoyaltySystem.js`,
 * load-side rename `eventTriggers` → `events` in
 * `editLoyaltySystem.js:22`). Column sets verified against prod BigQuery
 * exports at `docs/db/loyalty/{loyalty_system, loyalty_system_level,
 * loyalty_system_rtp, loyalty_system_progress_encouragement,
 * loyalty_placement, loyalty_placement_template, loyalty_variant}.json`.
 *
 * Enum values also verified against production retool scripts:
 *   * level_type ∈ { 'named' | 'numbered' | 'time_boxed' }
 *     (retool: editLoyaltySystem.js, changeLoyaltyLevelsType.js, importLoyaltyLevels.js,
 *      LoyaltyFormsContainer.rsx, LoayltyLevelFormContainer.rsx)
 *   * event type ∈ { 'purchase_trigger' | 'play_trigger' | 'contest_join_trigger' }
 *     (retool: LoyaltyFormsContainer.rsx:1238-1258, loyaltyEventCurrencyOptions.js).
 *     The `contest_join_trigger` option is behind the
 *     LoyaltyClubContestJoinTriggerEnabled config-var flag in prod.
 *
 * Deviations from prod (recorded in docs/reports/loyalty-schema.md):
 *   * `loyaltyEvent` table: no prod BigQuery export — persisted locally as
 *     `loyalty.system_event` so round-trips are lossless.
 *
 * The coerce machinery (`coerceLoadedSystem`, `coerceLevel`, …) lives in
 * `./coerce.ts` and is re-exported at the bottom of this file so importers
 * keep using `from '../model/types'`.
 */

/** Prod level_type values. */
export type LoyaltyLevelType = 'named' | 'numbered' | 'time_boxed'

/** Prod event trigger types. */
export type LoyaltyEventType = 'purchase_trigger' | 'play_trigger' | 'contest_join_trigger'

/** Allowed prod event trigger values. */
export const LOYALTY_EVENT_TYPES: readonly LoyaltyEventType[] = [
  'purchase_trigger',
  'play_trigger',
  'contest_join_trigger',
]

/** Prod benefit types (LoyaltyLevelBenefitModal.rsx). */
export type LoyaltyBenefitType = 'PRESENCE' | 'PERCENTAGE'

/** Allowed prod benefit type values. */
export const LOYALTY_BENEFIT_TYPES: readonly LoyaltyBenefitType[] = ['PRESENCE', 'PERCENTAGE']

/** Scope of a loyalty level — private levels are admin-only. */
export type LoyaltyLevelScope = 'private' | 'public'

/**
 * A single loyalty level. Mirrors `loyalty.system_level` columns plus form
 * derived fields. Prod load-side aliases `scope === 'private'` → `private`
 * (see editLoyaltySystem.js:22) — we keep both keys so load → form → save
 * round-trips lossless.
 */
export interface LoyaltyLevel {
  id: number | null
  /** UI-only source id for prototype translation keys (`level[raw_id]`). */
  translationKey: string | null
  internalName: string
  displayName: string
  displayNameShort: string | null
  scope: LoyaltyLevelScope
  /** Mirror of `scope === 'private'`; kept for prod form-state compat. */
  private: boolean
  /** Matches `${level_type}_level` pattern on load; recomputed on save. */
  type: string
  subLevel: boolean
  rank: number | null
  xpRequired: number
  xpMultiplier: number
  /** time_boxed-only: XP gained per advancement unit. */
  xpAdvancement: number | null
  /** Nullable per prod export — only levels with a linked reward set this. */
  hasReward: boolean | null
  /** time_boxed-only: days until level expires. */
  levelRetentionDays: number | null
  /** Prod form-state keys (LoyaltySystemsFormGroup6.rsx). */
  iconUrlSm: string | null
  iconUrlLg: string | null
  levelUpIconUrl: string | null
  levelUpTitle: string | null
  secondaryIconUrl: string | null
  /** time_boxed-only: text color (hex / css color name). */
  colorText: string | null
  frontendBuilderId: string | null
  /** Feature-flagged (LoyaltyClubBenefitsEnabled). Prod form-state shape:
   *  `[{ label, type, value | null, iconUrl }]`. See saveLoyaltyBenefit.js. */
  benefits: LoyaltyLevelBenefit[]
}

/** One benefit attached to a level. */
export interface LoyaltyLevelBenefit {
  label: string
  type: LoyaltyBenefitType
  /** Null when type === 'PRESENCE'. For 'PERCENTAGE' stored as 0-1 decimal. */
  value: number | null
  iconUrl: string | null
}

/** An event trigger. Form-state shape — prod renames this key to `eventTriggers` on save. */
export interface LoyaltyEvent {
  name: string
  type: LoyaltyEventType
  currency: string
  xpPerBaseUnit: number
  threshold: number
  /** Shown only for non-purchase triggers (LoyaltySystemsFormGroup9.rsx). */
  gameCodes: string[]
  gameSuppliers: string[]
  gameTypes: string[]
}

/**
 * A per-system placement — points at `loyalty.placement_template(id)` and picks
 * one of that template's `themes` array entries.
 */
export interface LoyaltyPlacement {
  placementTemplateId: number
  theme: string
}

/** A per-currency RTP entry. Prod: currency, min_rtp, max_rtp, xp_modifier, description. */
export interface LoyaltyRtp {
  code: string | null
  currency: string
  minRtp: number | null
  maxRtp: number | null
  xpModifier: number
  description: string | null
}

/**
 * A progress encouragement message. Prod shape is only
 * `{ progress_threshold, message }` — see `loyalty_system_progress_encouragement.json`.
 * UI-only keys from old demo (code/currency/displayText/iconUrl) are dropped.
 */
export interface ProgressEncouragement {
  /** UI-only source code for prototype translation keys (`encouragement[code]`). */
  translationKey: string | null
  progressThreshold: number
  message: string
}

/** The editable loyalty-system root. */
export interface LoyaltySystem {
  id: number | null
  code: string | null
  name: string
  description: string | null
  detailsUrl: string | null
  active: boolean
  testOnly: boolean
  locked: boolean
  /** Prod `level_type`. Alias `levelType`/`type` both emitted by RPC. */
  type: LoyaltyLevelType
  xpExpirationDays: number | null
  giveXpGoals: boolean
  xpFirstGoal: number | null
  xpEveryNextGoal: number | null
  popupReminderIntervalDays: number | null
  iconUrlSm: string | null
  iconUrlLg: string | null
  levelUpToastIconUrl: string | null
  /** FK to `loyalty.variant(id)`. RPC emits as both `xpVariantId` and `variantId`. */
  xpVariantId: number
  tags: string[]
  levels: LoyaltyLevel[]
  /** Prod form-state key — prod save transformer renames this to `eventTriggers`. */
  events: LoyaltyEvent[]
  placements: LoyaltyPlacement[]
  loyaltySystemRtps: LoyaltyRtp[]
  progressEncouragements: ProgressEncouragement[]
}

/** Save payload — matches prod `SaveLoyaltySystemRequest` byte-for-byte. */
export type SaveLoyaltySystem = Omit<
  LoyaltySystem,
  'levels' | 'events' | 'placements' | 'loyaltySystemRtps' | 'progressEncouragements'
> & {
  levels: Array<Record<string, unknown>>
  /** Prod key rename: form-state `events` → payload `eventTriggers`. */
  eventTriggers: Array<Record<string, unknown>>
  placements: Array<Record<string, unknown>>
  loyaltySystemRtps: Array<Record<string, unknown>>
  progressEncouragements: Array<Record<string, unknown>>
}

export interface SaveLoyaltySystemPayload {
  xpVariantId: number
  loyaltySystem: SaveLoyaltySystem
}

/** Catalog row for the XP variant picker. */
export interface XpVariantOption {
  id: number
  code: string
  name: string
  displayName: string
  abbreviation: string
}

/** Catalog row for the placement-template picker (brand-scoped). */
export interface PlacementTemplateOption {
  id: number
  name: string
  featureId: string
  type: string
  themes: string[]
}

/** Defaults when constructing a new loyalty system from scratch. */
export const EMPTY_SYSTEM: LoyaltySystem = {
  id: null,
  code: null,
  name: '',
  description: null,
  detailsUrl: null,
  active: false,
  testOnly: false,
  locked: false,
  type: 'named',
  xpExpirationDays: null,
  giveXpGoals: false,
  xpFirstGoal: 1,
  xpEveryNextGoal: 0,
  popupReminderIntervalDays: null,
  iconUrlSm: null,
  iconUrlLg: null,
  levelUpToastIconUrl: null,
  xpVariantId: 0,
  tags: [],
  levels: [],
  events: [],
  placements: [],
  loyaltySystemRtps: [],
  progressEncouragements: [],
}

/** Defaults for a newly-added level. */
export const EMPTY_LEVEL: LoyaltyLevel = {
  id: null,
  translationKey: null,
  internalName: '',
  displayName: '',
  displayNameShort: null,
  scope: 'public',
  private: false,
  type: 'numbered',
  subLevel: false,
  rank: null,
  xpRequired: 0,
  xpMultiplier: 1,
  xpAdvancement: null,
  hasReward: null,
  levelRetentionDays: null,
  iconUrlSm: null,
  iconUrlLg: null,
  levelUpIconUrl: null,
  levelUpTitle: null,
  secondaryIconUrl: null,
  colorText: null,
  frontendBuilderId: null,
  benefits: [],
}

/** Defaults for a newly-added event (mirrors prod addNewLoyaltyEvent.js). */
export const EMPTY_EVENT: LoyaltyEvent = {
  name: '',
  type: 'purchase_trigger',
  currency: 'USD',
  xpPerBaseUnit: 0.001,
  threshold: 0,
  gameCodes: [],
  gameSuppliers: [],
  gameTypes: [],
}

/** Defaults for a newly-added level benefit. */
export const EMPTY_BENEFIT: LoyaltyLevelBenefit = {
  label: '',
  type: 'PRESENCE',
  value: null,
  iconUrl: null,
}

/** Defaults for a newly-added placement. */
export const EMPTY_PLACEMENT: LoyaltyPlacement = {
  placementTemplateId: 0,
  theme: '',
}

/** Defaults for a newly-added rtp row. */
export const EMPTY_RTP: LoyaltyRtp = {
  code: null,
  currency: 'GC',
  minRtp: null,
  maxRtp: null,
  xpModifier: 1,
  description: null,
}

/** Defaults for a newly-added progress encouragement (prod shape: threshold + message). */
export const EMPTY_ENCOURAGEMENT: ProgressEncouragement = {
  translationKey: null,
  progressThreshold: 0,
  message: '',
}

// Re-export the coerce machinery so existing imports
// (`from '../model/types'`) continue to work after the file split.
export {
  coerceBenefit,
  coerceLevel,
  coerceEvent,
  coercePlacement,
  coerceRtp,
  coerceEncouragement,
  coerceLoadedSystem,
} from './coerce'
