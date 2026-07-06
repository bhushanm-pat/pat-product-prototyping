/**
 * XP-variant-picker domain types. Composed on top of the generic
 * foundation in `@/backoffice/retool/shared/pickers/common`; only the bits specific to the
 * `loyalty.variant` catalog (sortable column union, row option shape,
 * search params) live here.
 */

import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the <XpVariantPicker> table. Keep in sync with the
 *  xp_variants_search.sql client-side sort branches. */
export type XpVariantSortColumn = 'id' | 'code' | 'name' | 'displayName' | 'abbreviation'

/** Ascending / descending — re-exported for backward compatibility. */
export type XpVariantSortDir = SortDir

/** Filter the caller imposes on the picker's catalog. `active: true`
 *  returns only variants with `active = TRUE`; `active: false` returns
 *  every variant regardless of the active flag (used for historical
 *  lookups or admin-wide browsing). The hydration query never filters by
 *  `active` so deactivated saved codes still round-trip with an
 *  `isAvailable: false` flag. */
export interface XpVariantPickerFilter {
  active: boolean
}

/** One row returned by xpVariantsSearch / xpVariantsByCodes. `id` is the
 *  numeric primary key rendered as a string — bigint can exceed the JS
 *  safe integer range at prod scale, and the picker only needs to compare
 *  + display it as a label. */
export interface XpVariantOption {
  /** Stringified bigint primary key. Searchable. */
  id: string
  /** UUID code — the stable identifier round-tripped through the reward
   *  atom and any other consumer that persists an XP variant choice. */
  code: string
  /** snake_case lowercase identifier (loyalty.variant.name). Searchable. */
  name: string
  /** Player-facing label (loyalty.variant.display_name). Empty when unset
   *  so the React side renders an em-dash rather than the string 'null'. */
  displayName: string
  /** Short uppercase abbreviation shown in chips/badges. */
  abbreviation: string
  /** 24px badge URL — null when unset. */
  iconUrlSm: string | null
  /** 64px badge URL — null when unset. */
  iconUrlLg: string | null
  /** Days an awarded XP balance lives before reset; null = never expires. */
  xpExpirationDays: number | null
  /** Current active flag — mirrors the DB column. */
  active: boolean
  /** Only meaningful on by-codes rows — search rows default to
   *  `active == filter.active` by construction and set this to true at
   *  the bridge layer. */
  isAvailable: boolean
}

/** Server-side query parameters for xpVariantsSearch. */
export interface XpVariantPickerParams extends BasePickerParams<XpVariantSortColumn> {
  active: boolean
}

/** Id-keyed XP variant option for `loyalty.system.variant_id` consumers. */
export interface XpVariantIdOption {
  /** Stringified `loyalty.variant.id`; this is the generic picker key. */
  id: string
  /** Same as `id`, intentionally keyed by DB id rather than UUID code. */
  code: string
  /** UUID code for display only. */
  variantCode: string
  /** Internal variant name. */
  name: string
  /** Player-facing display name. */
  displayName: string
  /** Short variant abbreviation. */
  abbreviation: string
  /** Current active flag from `loyalty.variant`. */
  active: boolean
  /** Availability flag for selected-pane status. */
  isAvailable: boolean
}

/** No extra filter: hosts already scope by active brand in SQL. */
export type XpVariantIdPickerFilter = null

/** Server-side query parameters for id-keyed XP variant picker search. */
export type XpVariantIdPickerParams = BasePickerParams<XpVariantSortColumn>

/** Server-backed bridge for id-keyed XP variant selection. */
export type XpVariantIdPickerBridge = PickerBridge<XpVariantIdOption, XpVariantIdPickerFilter, XpVariantIdPickerParams>

/** Visual classification for a selected code. Aliases the generic
 *  `SelectionAvailability<XpVariantOption>` so consumers that imported
 *  the bare name keep compiling. */
export type SelectionAvailability = GenericSelectionAvailability<XpVariantOption>

/** React-facing view of the Retool bridge. */
export type XpVariantPickerBridge = PickerBridge<XpVariantOption, XpVariantPickerFilter, XpVariantPickerParams>
