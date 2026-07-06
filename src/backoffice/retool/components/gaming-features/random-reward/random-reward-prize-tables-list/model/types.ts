/**
 * Row type for the RandomRewardPrizeTables list — column subset of
 * `db/queries/prize_tables_list.sql`. The SELECT preserves the camelCase
 * keys the React side has been reading from the prior
 * `random_reward.list_prize_tables_json` RPC: id, code, name, tags,
 * itemCount, createdAt, modifiedAt. `code` is the
 * `random_reward.random_reward_prize_table.code` UUID (the user-facing
 * stable id the editor reads via `prizeTableEditTarget.value` /
 * `url.searchParams.code`); `id` is the bigint primary key (display only).
 *
 * `itemCount` mirrors prod's `prizes` alias (renamed to camelCase for
 * UI consistency with the rest of the demo). The underlying
 * `random_reward.random_reward_prize_table` row has no `is_active` /
 * `is_test` / hidden columns, so no boolean filters are exposed.
 */
export interface RandomRewardPrizeTableRow {
  id: number
  code: string
  name: string
  tags: readonly string[] | null
  itemCount: number
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `RandomRewardsPrizesContainer.rsx`
 * filter set: free-text keyword search + include/exclude tag CSV with
 * AND/OR logic. Tag filters are persisted as comma-separated strings so
 * the `additionalScope` payload to `prizeTablesList` /
 * `prizeTablesCount` (`tagsCsv`, `tagsAnd`, `excludeTagsCsv`,
 * `excludeAnd`) stays in lockstep with the SQL contract documented in
 * `prize_tables_list.sql`.
 */
export interface RandomRewardPrizeTablesFilters {
  /** Free-text — name OR code OR a tag element ILIKE. */
  search: string
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  excludeAnd: '' | 'true'
}
