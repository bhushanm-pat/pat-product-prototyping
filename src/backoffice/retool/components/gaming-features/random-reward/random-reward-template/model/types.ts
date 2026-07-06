// Random Reward Template domain types — mirror prod V2 admin wire shape
// (engagement-crm `Engagement-Admin-API`, paths
// `/v1/admin/random_reward/reward_template/{create,update}`). See
// docs/swap-day/random-reward.md §5 for the byte-for-byte create/update body
// references and `random_reward.proto` for the underlying gRPC contract.
//
// Durations: prod V2 sends ONLY `expirationDurationMs` (int64 ms). The
// deprecated `expiresAfterHours` (proto:216, 277, 310) is not on the wire.
// The UI exposes hours via the "Expires After Hours" input; the editor stores
// `expirationDurationMs` and projects hours via `helpers.msToHours` at render.

import {
  bool,
  defineDto,
  nullableNumber,
  nullableString,
  requiredNumber,
  requiredString,
  stringArray,
} from '@/backoffice/retool/shared/dto'

/** A placement reference in the DTO — the prod shape is `{ placementTypeId }`. */
export interface PlacementRef {
  placementTypeId: number
}

/**
 * The canonical editor value for one Random Reward Template. Mirrors the
 * prod `RandomRewardTemplate` DTO one-for-one; the only difference is that
 * durations are kept as ms (prod convention) — the UI layer projects hours.
 */
export interface RandomRewardTemplate {
  id: number | null
  code: string | null
  name: string
  displayName: string | null
  displayNameShort: string | null
  displayTagline: string | null
  active: boolean
  test: boolean
  /**
   * Server-controlled flag — the React UI does not edit it but round-trips it.
   * Prod comment: "Cannot be edited" on CreateTemplateRequest.available.
   */
  available: boolean
  /**
   * Mini-game type pointer. Prod's CreateTemplateRequest accepts only
   * `miniGameTypeId` + `miniGameThemeId`; `brandMiniGameTypeId` is derived
   * server-side via the `random_reward_brand_mini_game_type` bridge from
   * `(brand_id, mini_game_type_id, mini_game_theme_id)`. (Audit G-API-03 /
   * G-COMP-04.)
   */
  miniGameTypeId: number | null
  miniGameThemeId: number | null
  prizeTableId: number
  placements: PlacementRef[]
  iconSmallClosed: string | null
  iconLargeClosed: string | null
  iconSmallOpen: string | null
  iconLargeOpen: string | null
  shopIconSmall: string | null
  shopIconLarge: string | null
  rewardDrawerIconSmall: string | null
  rewardDrawerIconLarge: string | null
  termUrl: string | null
  timeLimited: boolean
  availableFrom: string | null
  availableTo: string | null
  expirationDurationMs: number
  limitPerDay: number | null
  limitTotal: number | null
  /** Brand-scoped tag list. Carried on the wire (sent by prod retool, persisted
   *  in random_reward.random_reward_template.tags). */
  tags: string[]
}

/**
 * Flat wire body for `POST /v1/admin/random_reward/reward_template/create`.
 * Mirrors `functions.rsx:1829` (PostCreateRewardTemplateCopyV2), the prod
 * create body that preserves all fields exposed by the full edit form.
 */
export interface RandomRewardTemplateCreateBody {
  brandId: '0'
  name: string
  active: boolean
  test: boolean
  available: boolean
  miniGameTypeId: number | null
  miniGameThemeId: number | null
  prizeTableId: number
  placements: PlacementRef[]
  iconSmallClosed: string | null
  iconLargeClosed: string | null
  iconSmallOpen: string | null
  iconLargeOpen: string | null
  shopIconSmall: string | null
  shopIconLarge: string | null
  rewardDrawerIconSmall: string | null
  rewardDrawerIconLarge: string | null
  termUrl: string | null
  displayName: string | null
  displayNameShort: string | null
  displayTagline: string | null
  timeLimited: boolean
  availableFrom: string | null
  availableTo: string | null
  expirationDurationMs: number
  limitPerDay: number | null
  limitTotal: number | null
  tags: string[]
}

/**
 * Flat wire body for `POST /v1/admin/random_reward/reward_template/update`.
 * Mirrors `functions.rsx:1890` (PostUpdateRewardTemplateV2).
 */
export interface RandomRewardTemplateUpdateBody {
  rewardTemplateId: number
  name: string
  displayTagline: string | null
  active: boolean
  test: boolean
  prizeTableId: number
  miniGameThemeId: number | null
  miniGameTypeId: number | null
  placements: PlacementRef[]
  availableFrom: string | null
  availableTo: string | null
  limitPerDay: number | null
  limitTotal: number | null
  termUrl: string | null
  timeLimited: boolean
  iconSmallClosed: string | null
  iconLargeClosed: string | null
  iconSmallOpen: string | null
  iconLargeOpen: string | null
  shopIconLarge: string | null
  shopIconSmall: string | null
  displayName: string | null
  displayNameShort: string | null
  rewardDrawerIconSmall: string | null
  rewardDrawerIconLarge: string | null
  expirationDurationMs: number
  tags: string[]
}

/**
 * Catalog row for mini-game types. Mirrors prod's GetMiniGamesQueryV2.sql
 * row shape: a join of random_reward_brand_mini_game_type onto the global
 * random_reward_mini_game_type, brand-scoped via the selected_brand CTE.
 * `id` / `code` are the brand-bridge identifiers; `mini_game_type_id` /
 * `feature_key` / `name` come from the global type. The save DTO writes
 * the global `mini_game_type_id`; the brand-bridge id is incidental.
 */
export interface MiniGameTypeRow {
  id: number
  code: string
  name: string
  mini_game_type_id: number
  feature_key: string
}

/**
 * Catalog row for mini-game themes. Mirrors prod's GetMiniGameThemeQueryV2.sql
 * row shape: only `id`, `code`, `name`. Prod filters by `miniGameTypeId`
 * server-side (the demo's list_mini_game_themes_for_template RPC takes the
 * same param), so the React side never re-filters client-side.
 */
export interface MiniGameThemeRow {
  id: number
  code: string
  name: string
}

/** Catalog row for prize tables — short projection for dropdowns. */
export interface PrizeTableRow {
  id: number
  code: string
  name: string
}

/**
 * Catalog row for placement types. Mirrors prod's
 * GetRewardTemplatePlacementsQueryV2.sql row shape: a join of
 * random_reward_brand_placement_type onto the global
 * random_reward_placement_type, brand-scoped via the selected_brand CTE.
 * The save DTO writes the global `placement_type_id`; the brand-bridge id
 * is exposed for parity but not consumed by the React editor.
 */
export interface PlacementTypeRow {
  brand_placement_type_id: number
  brand_placement_type_code: string
  placement_type_id: number
  placement_type_code: string
  name: string
}

/**
 * Tab keys for the editor's top-nav. Prod parity: three tabs in this exact
 * order (`RandomRewardsTemplatesEditFormTabContainer.rsx` — General Info,
 * Availability, Icons & Images). Placements live inside the General tab as a
 * multiselect, not in a separate tab. Terms URL lives inside the Availability
 * tab (the "Terms" divider), not Images.
 */
export type TabKey = 'general' | 'availability' | 'images'

/** Editor tab keys in the order shown in the tab bar. */
export const TAB_KEYS: readonly TabKey[] = ['general', 'availability', 'images']

/** Display labels for each editor tab key. */
export const TAB_LABELS: Readonly<Record<TabKey, string>> = {
  general: 'General',
  availability: 'Availability',
  images: 'Images',
}

/** One hour in milliseconds — used for hours↔ms conversion. */
export const ONE_HOUR_MS = 3_600_000

/**
 * Minimum expiration window surfaced in the editor — 0.01 hours (36 seconds),
 * matching prod `RewardTemplateEditExpirationDurationMsInput` `min="0.01"`.
 * Prod DTO `@Min(1)` on expirationDurationMs is enforced by the server, so
 * our validator holds a higher floor so the editor never accepts values the
 * UI could not meaningfully display.
 */
export const MIN_EXPIRATION_MS = 36_000

/** Prod DTO upper bound — 26 280 hours (~3 years) in milliseconds. */
export const MAX_EXPIRATION_MS = 94_608_000_000

/** Upper bound for limitPerDay / limitTotal — matches engagement-crm DTO `@Max(4294967295L)` and prod retool NumberInput `max="4294967295"`. */
export const LIMIT_MAX = 4_294_967_295

/** Max length for icon/term URLs. */
export const URL_MAX = 2048

const placementRefDto = defineDto<PlacementRef>({
  identity: null,
  fields: {
    placementTypeId: requiredNumber('placementTypeId'),
  },
})

const templateDto = defineDto<RandomRewardTemplate>({
  fields: {
    id: nullableNumber('id'),
    code: nullableString('code'),
    name: requiredString('name'),
    displayName: nullableString('displayName'),
    displayNameShort: nullableString('displayNameShort'),
    displayTagline: nullableString('displayTagline'),
    // Create-mode default is true (most templates ship active); loaded
    // payloads missing the field fall back to false to match the original
    // hand-rolled `pickBoolean(...) ?? false` semantics.
    active: bool('active', undefined, { empty: true, loadDefault: false }),
    test: bool('test'),
    available: bool('available'),
    miniGameTypeId: nullableNumber('miniGameTypeId'),
    miniGameThemeId: nullableNumber('miniGameThemeId'),
    prizeTableId: requiredNumber('prizeTableId'),
    placements: {
      kind: 'array',
      camel: 'placements',
      snake: 'placements',
      empty: [],
      coerceElement: (raw) => {
        const p = placementRefDto.coerce(raw)
        return p !== null && p.placementTypeId > 0 ? p : null
      },
    },
    iconSmallClosed: nullableString('iconSmallClosed'),
    iconLargeClosed: nullableString('iconLargeClosed'),
    iconSmallOpen: nullableString('iconSmallOpen'),
    iconLargeOpen: nullableString('iconLargeOpen'),
    shopIconSmall: nullableString('shopIconSmall'),
    shopIconLarge: nullableString('shopIconLarge'),
    rewardDrawerIconSmall: nullableString('rewardDrawerIconSmall'),
    rewardDrawerIconLarge: nullableString('rewardDrawerIconLarge'),
    termUrl: nullableString('termUrl'),
    timeLimited: bool('timeLimited'),
    availableFrom: nullableString('availableFrom'),
    availableTo: nullableString('availableTo'),
    // Create-mode default is 24h (sensible "small campaign"), but a loaded
    // payload missing the field falls back to 1h to match the previous
    // hand-rolled coercer's `?? ONE_HOUR_MS` semantics.
    expirationDurationMs: requiredNumber('expirationDurationMs', undefined, {
      empty: 24 * ONE_HOUR_MS,
      loadDefault: ONE_HOUR_MS,
    }),
    limitPerDay: nullableNumber('limitPerDay'),
    limitTotal: nullableNumber('limitTotal'),
    tags: stringArray('tags'),
  },
})

/**
 * Defaults used when the editor mounts with no loaded template (create mode).
 * expirationDurationMs defaults to 24 hours — a sensible "small campaign"
 * window that passes validation without forcing the user to type a value.
 */
export const EMPTY_TEMPLATE: RandomRewardTemplate = templateDto.Empty

/**
 * Coerce a raw loaded template (camelCase from the admin JSON projection OR
 * snake_case from a raw row) into a strict `RandomRewardTemplate`. Returns
 * `null` when the shape is implausible so the editor falls back to "new"
 * mode without silently rendering a partial object.
 */
export function coerceLoadedTemplate(raw: unknown): RandomRewardTemplate | null {
  return templateDto.coerce(raw)
}
