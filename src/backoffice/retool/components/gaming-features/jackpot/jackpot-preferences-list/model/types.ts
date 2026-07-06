/**
 * Row shape returned by `db/queries/jackpot_preferences_list.sql` — verbatim
 * column projection of `jackpot.preferences` plus the three aggregates the
 * prod retool table reads (`count`, `string_agg`, `bool_or` — all unaliased
 * per prod's `JackpotPreferencesListQuery.sql`).
 *
 * `id` is the bigint primary key — the user-facing stable id the editor
 * reads via `url.searchParams.id` with `url.searchParams.preferenceId` and
 * `jackpotPreferenceEditTarget.value` as fallback (mirrors the prod retool
 * `PrefID` state hand-off without Retool page-load timing races).
 */
export interface JackpotPreferenceRow {
  id: number
  optional: boolean
  duration: number
  version: number
  createdAt: string
  modifiedAt: string
  chance: string | null
  minContribution: string
  maxContribution: string | null
  currency: 'GC' | 'SC'
  enabled: boolean
  oldLogic: boolean
  tags: readonly string[] | null
  suppliers: readonly string[] | null
  minMultiplier: string | null
  maxMultiplier: string | null
  title: string | null
  name: string | null
  rank: number | null
  type: string | null
  gamePreviewTag: string | null
  promotionUrl: string | null
  // aggregates — unaliased per prod retool query column keys
  count: number
  stringAgg: string | null
  boolOr: boolean | null
}

/**
 * Filter shape — mirrors prod's currency tabs and replaces prod's binary
 * show-inactive switch with a coherent tri-state status filter. Currency is
 * driven by the React tab in this implementation (replaces the prod tab
 * container that wrote to `JackpotCurrency` state). The SC tab's visibility is
 * gated by an external feature-flag input prop, NOT a filter field.
 */
export interface JackpotPreferencesFilters {
  /** 'GC' | 'SC' — currency tab. */
  currency: 'GC' | 'SC'
  /** '' = all, 'true' = disabled only, 'false' = enabled only. */
  showInactive: '' | 'true' | 'false'
}
