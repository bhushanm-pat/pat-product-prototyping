/**
 * Row type for the RandomRewardThemes list — column subset of
 * `db/queries/random_reward_themes_list.sql`. The SELECT preserves the
 * camelCase keys the React side has been reading from the prior RPC
 * return (`featureKey`, `miniGameTypeFeatureKey`, `hasFigmaWheel`,
 * `hasDetailsJson`, `createdAt`, `modifiedAt`).
 *
 * `code` is the `random_reward.random_reward_mini_game_theme.code` UUID
 * — the user-facing stable id the editor reads via
 * `randomRewardThemeEditTarget.value` (mirrors the
 * `url.searchParams.code` hand-off). `id` is the bigint primary key
 * (display only).
 *
 * Note: prod has no list view of random-reward themes — its
 * `RandomRewardsThemesConfiguratorContainer.rsx` is a single
 * dropdown-driven editor. The demo's list view is therefore demo-only,
 * mirroring the same shape ChainOfferThemesList exposes for its
 * sibling figma_theme prototype.
 */
export interface RandomRewardThemeRow {
  id: number
  code: string
  name: string
  featureKey: string
  miniGameTypeFeatureKey: string | null
  hasFigmaWheel: boolean
  hasDetailsJson: boolean
  createdAt: string
  modifiedAt: string
}

/**
 * Filter shape — single free-text `q` matching name OR id::text OR
 * code::text as defined in `random_reward_themes_list.sql`. The hidden
 * filters output mirrors this exactly so the `additionalScope` payload
 * to `randomRewardThemesList` / `randomRewardThemesCount` stays in
 * lockstep with the SQL contract. The underlying table
 * `random_reward.random_reward_mini_game_theme` is a global catalog with
 * no `is_active` / `is_test` / tags columns, so no further filters are
 * exposed.
 */
export interface RandomRewardThemesFilters {
  /** Free-text — name OR id::text OR code::text ILIKE. */
  q: string
}
