/**
 * Row type for the ChainOfferThemes list — column subset of
 * `db/queries/chain_offer_themes_list.sql`. The SELECT preserves
 * camelCase aliases the React side reads (`offersCount`, `createdAt`,
 * `modifiedAt`). `code` is the figma_theme.code UUID (the user-facing
 * stable id used by the editor's `url.searchParams.code` hand-off);
 * `id` is the bigint primary key (display only).
 *
 * Note: prod's `COThemesConfiguratorContainer.rsx` shows a minimal
 * id/name/offers/created/modified table with a single Edit Action and
 * no toolbar filters. The demo mirrors that surface and adds a
 * server-side free-text `q` filter (matches name OR id::text OR
 * code::text) so a populated database stays browsable. The underlying
 * table `offer_chain.figma_theme` is a demo-only prototype with no
 * `is_active` / `is_test` / tags columns, so no further filters are
 * exposed.
 */
export interface ChainOfferThemeRow {
  id: number
  code: string
  name: string
  offersCount: number
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — single free-text `q` matching name OR id OR code as
 * defined in `chain_offer_themes_list.sql`. The hidden filters output
 * mirrors this exactly so the `additionalScope` payload to
 * `chainOfferThemesList` / `chainOfferThemesCount` stays in lockstep
 * with the SQL contract.
 */
export interface ChainOfferThemesFilters {
  /** Free-text — name OR id::text OR code::text ILIKE. */
  q: string
}
