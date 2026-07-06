/**
 * Row type for the RandomRewardTemplates list — column subset of
 * `db/queries/random_reward_templates_list.sql`. The SELECT preserves
 * camelCase aliases prod's `GetRewardTemplatesQueryV2` returns
 * (`prizeTableName`, `miniGameTypeName`, `miniGameThemeName`, `active`,
 * `test`, `available`, `expiresAfterHours`, `modifiedAt`, `createdAt`)
 * plus the join-derived display fields prod surfaces in
 * `RandomRewardsTemplatesContainer.rsx`.
 *
 * `code` is the `random_reward.random_reward_template.code` UUID — the
 * user-facing stable id the editor reads via
 * `randomRewardTemplateEditTarget.value` (mirrors the
 * `url.searchParams.code` hand-off). `id` is the bigint primary key
 * (display only).
 */
export interface RandomRewardTemplateRow {
  id: number
  code: string
  name: string
  active: boolean
  test: boolean
  available: boolean
  brandId: number | null
  miniGameTypeId: number | null
  miniGameThemeId: number | null
  brandMiniGameTypeId: number | null
  prizeTableId: number | null
  prizeTableName: string | null
  miniGameTypeName: string | null
  miniGameThemeName: string | null
  expiresAfterHours: number
  expirationDurationMs: number
  tags: readonly string[] | null
  placementTypeIds: readonly number[]
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `RandomRewardsTemplatesContainer.rsx`
 * filter form: free-text keyword search (matches name OR code OR a tag
 * element ILIKE), purchase-offer-code prefix lookup (EXISTS via
 * `prize_table_item.reward_codes → reward.reward.code →
 * purchase_offer_reward_details.offer_code`), and include/exclude tag
 * CSV with AND/OR logic. Active/test/available use the same tri-state
 * string contract as chain-offer templates: '' = no narrow, 'true' /
 * 'false' = exact match.
 *
 * Tag filters are persisted as comma-separated strings so the
 * `additionalScope` payload to `randomRewardTemplatesList` (`tagsCsv`,
 * `tagsAnd`, `excludeTagsCsv`, `excludeAnd`) stays in lockstep with
 * the SQL contract documented in `random_reward_templates_list.sql`.
 */
export interface RandomRewardTemplatesFilters {
  /** Free-text — matches name OR code OR a tag element ILIKE. */
  search: string
  /** Offer-code prefix — EXISTS purchase_offer_reward_details.offer_code ILIKE 'X%'. */
  offerCode: string
  /** Tri-state — '' = All, 'true' / 'false' = exact match. */
  active: '' | 'true' | 'false'
  test: '' | 'true' | 'false'
  available: '' | 'true' | 'false'
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  excludeAnd: '' | 'true'
}
