/**
 * Row type for the LoyaltySystems list — column subset of
 * `db/queries/loyalty_systems_list.sql`. The SELECT preserves
 * camelCase aliases the React side reads (`levelType`, `testOnly`,
 * `variantId`, `variantName`, `levelsCount`, `createdAt`, `modifiedAt`).
 *
 * `code` is the `loyalty.system.code` UUID — the user-facing stable id
 * the editor reads via `loyaltySystemEditTarget.value` (mirrors the
 * `url.searchParams.code` hand-off). `id` is the bigint primary key
 * (display only).
 *
 * Column ordering and field set mirror prod's
 * `LoyaltySystemsContainer.rsx` (id / code / locked / active / name /
 * test_only / level_type / variant_name / levels_cnt / tags /
 * modified_at / created_at). `level_type` is enum-restricted to
 * `'named' | 'numbered' | 'time_boxed'` — see
 * `docs/reports/loyalty-system-schema.md`.
 */
export interface LoyaltySystemRow {
  id: number
  code: string
  name: string
  levelType: 'named' | 'numbered' | 'time_boxed' | string
  active: boolean
  testOnly: boolean
  locked: boolean
  variantId: number | null
  variantName: string | null
  levelsCount: number
  tags: readonly string[] | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `LoyaltySystemsContainer.rsx` filter set:
 * keyword search + active/test toggles + XP-variant select +
 * include/exclude tag multiselects with AND/OR logic.
 *
 * Tag filters are persisted as comma-separated strings so the
 * `additionalScope` payload to `loyaltySystemsList` (`tagsCsv`,
 * `tagsAnd`, `excludeTagsCsv`, `excludeAnd`) stays in lockstep with
 * the SQL contract documented in `loyalty_systems_list.sql`.
 */
export interface LoyaltySystemsFilters {
  /** Free-text — name ILIKE. */
  search: string
  /** Tri-state — '' = All, 'true' / 'false' = exact match on `active`. */
  active: '' | 'true' | 'false'
  /** Tri-state — '' = All, 'true' / 'false' = exact match on `test_only`. */
  testOnly: '' | 'true' | 'false'
  /** Selected `loyalty.variant.id`, as a string. Empty = no narrow. */
  xpVariantId: string
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  excludeAnd: '' | 'true'
}

/** Catalog option for the LoyaltySystemsView include/exclude tag filters. */
export interface LoyaltySystemsTagOption {
  value: string
  label: string
}
