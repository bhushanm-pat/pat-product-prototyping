/**
 * Random-reward-picker domain types. Composed on top of the generic
 * foundation in `@/backoffice/retool/shared/pickers/common`; only the bits specific to the
 * `random_reward_template` catalog (sortable column union, row option
 * shape, search params) live here.
 */

import type {
  BasePickerParams,
  PickerBridge,
  SelectionAvailability as GenericSelectionAvailability,
  SortDir,
} from '@/backoffice/retool/shared/pickers/common'

/** Sortable columns in the <RandomRewardPicker> table. Keep in sync with
 *  the randomRewardTemplatesSearch.sql CASE branches. */
export type RandomRewardSortColumn = 'id' | 'code' | 'name' | 'displayName' | 'available' | 'active'

/** Ascending / descending — re-exported for backward compatibility. */
export type RandomRewardSortDir = SortDir

/** Filter the caller imposes on the picker's catalog. `active: true` returns
 *  only templates with `active = TRUE`; `active: false` returns every template
 *  regardless of the active flag (used for historical lookups or admin-wide
 *  browsing). The hydration query never filters by `active` so deactivated
 *  saved codes still round-trip with an `isAvailable: false` flag. */
export interface RandomRewardPickerFilter {
  active: boolean
}

/** One row returned by randomRewardTemplatesSearch / randomRewardTemplatesByCodes.
 *  `id` is the numeric primary key rendered as a string — bigint can exceed the
 *  JS safe integer range at prod scale, and the picker only needs to compare +
 *  display it as a label. */
export interface RandomRewardOption {
  /** Stringified bigint primary key. Searchable. */
  id: string
  /** UUID code — the stable identifier round-tripped through the reward atom. */
  code: string
  /** Internal short name (`random_reward_template.name`). */
  name: string
  /** Player-facing label (`random_reward_template.display_name`); empty when
   *  unset so React can render a blank highlighted cell instead of 'null'. */
  displayName: string
  /** Prod RRModalShin visible column: template availability flag. */
  available?: boolean
  /** Current active flag — mirrors the DB column. */
  active: boolean
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  test?: boolean
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  createdAt?: string | undefined
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  modifiedAt?: string | undefined
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  prizeTableName?: string | undefined
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  miniGameThemeName?: string | undefined
  /** Hidden prod RRModalShin column, carried for row-shape parity. */
  miniGameTypeName?: string | undefined
  /** Only meaningful on by-codes rows — search rows default to `active ==
   *  filter.active` by construction and set this to true at the bridge layer. */
  isAvailable: boolean
}

/** Server-side query parameters for randomRewardTemplatesSearch. */
export interface RandomRewardPickerParams extends BasePickerParams<RandomRewardSortColumn> {
  active: boolean
}

/** Visual classification for a selected code. Aliases the generic
 *  `SelectionAvailability<RandomRewardOption>` so existing consumers that
 *  imported the bare name keep compiling. */
export type SelectionAvailability = GenericSelectionAvailability<RandomRewardOption>

/** React-facing view of the Retool bridge. Extends the generic
 *  `PickerBridge` with random-reward-specific prefetch plumbing the
 *  embedding RewardPicker uses to gate its toggle state. */
export interface RandomRewardPickerBridge extends PickerBridge<
  RandomRewardOption,
  RandomRewardPickerFilter,
  RandomRewardPickerParams
> {
  /** True once the first search fetch has resolved (success OR failure). Used
   *  to gate the "no templates" disabled state on the embedding toggle so a
   *  cold-start bridge does not falsely report an empty catalog. */
  hasPrefetched: boolean
  /** Fire the initial search once per bridge instance — a no-op after the
   *  first call. Embedders (RewardPicker) call this on mount so the toggle's
   *  empty-catalog gate has a real totalCount to reason about. */
  prefetch: (filter: RandomRewardPickerFilter) => void
}
