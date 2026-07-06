/**
 * Row type for the ChainOfferTemplates list — column subset of
 * `db/queries/chain_offer_templates_list.sql`. The SELECT preserves
 * camelCase aliases prod's `GetChainOffersTemplatesQuery` returns
 * (`displayName`, `mapTypeName`, `isActive`, `isTest`, `isHidden`,
 * `isTimeLimited`, etc.) plus the demo-derived `mapTheme` column.
 */
export interface ChainOfferTemplateRow {
  id: number
  code: string
  name: string
  displayName: string
  displayNameShort: string
  isActive: boolean
  isTest: boolean
  isHidden: boolean
  isTimeLimited: boolean
  mapTypeId: number | null
  mapTypeName: string | null
  mapTheme: string | null
  steps: number
  expiresAfterHours: number
  expirationDurationMs: number
  tags: readonly string[] | null
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — mirrors prod's `ChainOffersTemplatesContainer.rsx`
 * filter set: keyword search + purchase-offer-code lookup + include/exclude
 * tag CSV with AND/OR logic. `is_active`, `is_test`, `is_hidden`, and
 * `is_time_limited` are visible table columns, not toolbar filters.
 *
 * Tag filters are persisted as comma-separated strings so the
 * `additionalScope` payload to `chainOfferTemplatesList` (`tagsCsv`,
 * `tagsAnd`, `excludeTagsCsv`, `excludeAnd`) stays in lockstep with the
 * SQL contract documented in `chain_offer_templates_list.sql`.
 */
export interface ChainOfferTemplatesFilters {
  /** Free-text — name OR code OR a tag element ILIKE. */
  search: string
  /** Offer-code prefix — EXISTS map_item_offer.purchase_offer_template_code ILIKE. */
  offerCode: string
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  excludeAnd: '' | 'true'
}
