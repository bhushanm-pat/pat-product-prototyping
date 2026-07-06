/**
 * Row type for the RewardTemplates list — column subset of
 * `db/queries/reward_templates_list.sql` (the SELECT preserves prod's
 * RewardTemplatesListQuery surface).
 */
export interface RewardTemplateRow {
  id: number
  code: string
  name: string
  active: boolean
  created_at: string
  modified_at: string
  reward_types: readonly string[] | null
  rewards_count: number
}

/** Filter shape — mirrors prod's `RewardTemplatesSearchForm.data` keys. */
export interface RewardTemplatesFilters {
  /** Free-text — name ILIKE. */
  search: string
  /** Tri-state — '' = All, 'true' / 'false' = exact match. */
  active: '' | 'true' | 'false'
  /** ISO date string (YYYY-MM-DD). Empty = unset. */
  startDate: string
  endDate: string
}
