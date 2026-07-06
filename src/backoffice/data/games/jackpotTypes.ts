/**
 * Jackpot Types
 * TypeScript interfaces based on backend entity models from:
 * - JackpotPreferencesListQuery.sql
 * - JackpotPreferencesContainer.rsx
 */

/**
 * Jackpot Preference
 * Fields from JackpotPreferencesContainer.rsx (Create/Edit forms):
 * - id, title, chance, min_contribution, max_contribution, optional, enabled, currency
 * - min_multiplier, max_multiplier, tags (edit only)
 */
export interface JackpotPreference {
  id: number
  title: string
  currency: 'GC' | 'SC'
  chance: number
  minContribution: number
  maxContribution: number
  minMultiplier: number
  maxMultiplier: number
  optional: boolean // Opt-in required
  enabled: boolean
  tags: string[]
  createdAt: string
  modifiedAt: string
}

/**
 * Jackpot Tier (Template)
 * Fields from JackpotTemplatesEditView in JackpotPreferencesContainer.rsx:
 * - id, code, title, type, seed, distribution_type, inactive
 * - chance (Drop Probability), contribution_stake_percent, next_contribution_stake_percent
 * - max_win_amount, community_pool_percentage, community_winner_count, contribution_window
 * - must_drop_enabled, must_drop_days/hours/minutes
 */
export type JackpotTierType = 'mini' | 'minor' | 'major' | 'grand' | 'gold_mine' | 'my_stash' | 'default'
export type JackpotDistributionType = 'default' | 'community'

export interface JackpotTier {
  id: number
  preferencesId: number
  code: string
  title: string
  type: JackpotTierType
  inactive: boolean
  chance: number // Drop probability
  seed: number
  contributionStakePercent: number
  nextContributionStakePercent: number
  distributionType: JackpotDistributionType
  maxWinAmount: number | null
  communityPoolPercentage: number | null
  communityWinnerCount: number | null
  contributionWindow: number | null
  mustDropEnabled: boolean
  mustDropDays: number | null
  mustDropHours: number | null
  mustDropMinutes: number | null
  createdAt: string
  modifiedAt: string
}
