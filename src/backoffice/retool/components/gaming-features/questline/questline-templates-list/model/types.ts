/**
 * Row type for the QuestlineTemplates list — column subset of
 * `db/queries/questline_templates_list.sql`. The SELECT preserves the
 * camelCase aliases prod's `GetQLTemplatesQuery` returns (`type` →
 * `questlineType` for the React side; the alias avoids colliding with
 * the JS reserved-ish `type` field name that some downstream typescript
 * tooling rejects in `Record<string, …>` patterns) plus the parity-gap
 * columns added in migration `0017_gaming_feature_parity_gaps.sql`
 * (`tags`).
 *
 * The list query also returns `displayNameShort` and `timeLimited`
 * (mirroring prod's GetQLTemplatesQuery SELECT) but the list page does
 * not surface either — they belong to the editor surface only. The
 * SELECT aliases are left intact so the wire shape stays prod-faithful;
 * this row type drops them so the React side does not carry dead state.
 */
export interface QuestlineTemplateRow {
  id: number
  code: string
  name: string
  displayName: string
  /** Mirrors prod `questline.questline_template.type` — values:
   *  `simple_quest`, `multireward_quest`, `multiple_quests`,
   *  `simple_list_with_bonus`, `sequential_quest`,
   *  `sequential_slim_quest` (see migration 0004). */
  questlineType: string
  active: boolean
  test: boolean
  tags: readonly string[] | null
  /** Inclusive ISO timestamp; null when the template is open-ended. */
  availableFrom: string | null
  /** Inclusive ISO timestamp; null when the template is open-ended. */
  availableTo: string | null
  modifiedAt: string
  createdAt: string
}

/**
 * Filter shape — mirrors prod's `QLTemplatesContainer.rsx` toolbar
 * (`QLTemplatesSearchKeywordsInput`, `QLTemplatesSearchOfferCodeInput`,
 * `QLTemplatesIncludeTagFilter`,
 * `QLTemplatesExcludeTagFilter`). The boolean filters use the same
 * tri-state string contract as chain-offer templates, but are retained
 * only as unwired SQL additionalScope params: '' = no narrow,
 * 'true' / 'false' = exact match. Prod shows active/test as columns,
 * not toolbar filters.
 *
 * Tag filters are persisted as comma-separated strings so the
 * `additionalScope` payload to `questlineTemplatesList` (`tagsCsv`,
 * `tagsAnd`, `excludeTagsCsv`, `excludeAnd`) stays in lockstep with
 * the SQL contract documented in `questline_templates_list.sql`.
 */
export interface QuestlineTemplatesFilters {
  /** Free-text — name OR code OR displayName OR a tag element ILIKE. */
  search: string
  /** Purchase-offer-code prefix — EXISTS through quest_template
   *  → progress_milestone
   *  → reward.reward → purchase_offer_reward_details.offer_code ILIKE. */
  offerCode: string
  /** Tri-state — '' = All, 'true' / 'false' = exact match. */
  active: '' | 'true' | 'false'
  test: '' | 'true' | 'false'
  /** CSV of tags to include. Empty = no narrow. */
  tagsCsv: string
  tagsAnd: '' | 'true'
  /** CSV of tags to exclude. Empty = no narrow. */
  excludeTagsCsv: string
  excludeAnd: '' | 'true'
}
