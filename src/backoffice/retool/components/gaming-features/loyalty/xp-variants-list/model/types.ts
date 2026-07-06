/**
 * Row type for the XP Variants list — column subset of
 * `db/queries/xp_variants_admin_list.sql` (camelCase aliases on the
 * SELECT match the prod admin DTO; the picker that consumes the same
 * query reads `displayName`, `abbreviation`, etc. directly).
 */
export interface XpVariantRow {
  id: number
  code: string
  name: string
  displayName: string
  abbreviation: string
  active: boolean
  iconUrlSm: string | null
  iconUrlLg: string | null
  xpExpirationDays: number
  tags: readonly string[] | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `LoyaltyXPVariantsContainer.rsx` filter set
 * (search keyword + include/exclude tag multiselects with AND/OR logic).
 *
 * Tag filters are persisted as comma-separated strings so the
 * `additionalScope` payload to `xpVariantsAdminList` (`tagsCsv`,
 * `tagsAnd`, `excludeTagsCsv`, `excludeAnd`) stays in lockstep with the
 * SQL contract documented in `xp_variants_admin_list.sql`.
 */
export interface XpVariantsFilters {
  /** Free-text — name OR code OR displayName OR abbreviation ILIKE. */
  search: string
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  /** 'true' = AND (all tags must match), '' = OR (any matches). */
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  /** 'true' = AND (exclude rows that have all tags), '' = OR (exclude any). */
  excludeAnd: '' | 'true'
}
