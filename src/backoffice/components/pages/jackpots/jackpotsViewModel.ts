import type { JackpotPreference, JackpotTier } from '@/backoffice/data/types'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type JackpotBadgeVariant = BadgeVariant

export type JackpotBadgeModel = BadgeModel

export interface JackpotPreferenceFilters {
  currency: string
  enabled: string
  search: string
}

export interface JackpotPreferenceRow {
  editId: number
  id: string
  title: string
  currency: string
  chance: string
  minContribution: string
  maxContribution: string
  optional: string
  tierCount: string
  enabled: JackpotBadgeModel
}

export interface JackpotTierRow {
  editId: number
  id: string
  inactive: JackpotBadgeModel
  chance: string
  seed: string
  contributionStakePercent: string
  title: string
  type: string
  distributionType: string
}

export const DEFAULT_JACKPOT_PREFERENCE_FILTERS: JackpotPreferenceFilters = {
  currency: '',
  enabled: '',
  search: '',
}

/**
 * Applies Jackpot Preferences list filters.
 */
export const filterJackpotPreferences = (
  preferences: readonly JackpotPreference[],
  filters: JackpotPreferenceFilters,
): JackpotPreference[] => {
  const search = filters.search.trim().toLowerCase()

  return preferences.filter((preference) => {
    if (filters.currency.length > 0 && preference.currency !== filters.currency) return false
    if (filters.enabled === 'true' && !preference.enabled) return false
    if (filters.enabled === 'false' && preference.enabled) return false
    if (search.length > 0 && !matchesPreferenceSearch(preference, search)) return false

    return true
  })
}

/**
 * Returns enabled-state badge metadata.
 */
export const getJackpotEnabledBadge = (enabled: boolean): JackpotBadgeModel =>
  enabled ? { variant: 'success', label: 'Enabled' } : { variant: 'secondary', label: 'Disabled' }

/**
 * Builds display-ready Jackpot Preferences rows.
 */
export const getJackpotPreferenceRows = (
  preferences: readonly JackpotPreference[],
  tiers: readonly JackpotTier[],
): JackpotPreferenceRow[] =>
  preferences.map((preference) => ({
    editId: preference.id,
    id: String(preference.id),
    title: preference.title,
    currency: preference.currency,
    chance: String(preference.chance),
    minContribution: String(preference.minContribution),
    maxContribution: String(preference.maxContribution),
    optional: preference.optional ? 'Required' : 'Optional',
    tierCount: String(countPreferenceTiers(preference.id, tiers)),
    enabled: getJackpotEnabledBadge(preference.enabled),
  }))

const matchesPreferenceSearch = (preference: JackpotPreference, search: string): boolean =>
  preference.title.toLowerCase().includes(search) || preference.currency.toLowerCase().includes(search)

const countPreferenceTiers = (preferenceId: number, tiers: readonly JackpotTier[]): number =>
  tiers.filter((tier) => tier.preferencesId === preferenceId).length

/**
 * Applies the Show inactive toggle to Jackpot Tiers.
 */
export const filterJackpotTiers = (tiers: readonly JackpotTier[], showInactive: boolean): JackpotTier[] =>
  showInactive ? [...tiers] : tiers.filter((tier) => !tier.inactive)

/**
 * Returns inactive-state badge metadata.
 */
export const getJackpotTierInactiveBadge = (inactive: boolean): JackpotBadgeModel =>
  inactive ? { variant: 'secondary', label: 'Yes' } : { variant: 'success', label: 'No' }

/**
 * Builds display-ready Jackpot Tier rows.
 */
export const getJackpotTierRows = (tiers: readonly JackpotTier[]): JackpotTierRow[] =>
  tiers.map((tier) => ({
    editId: tier.id,
    id: String(tier.id),
    inactive: getJackpotTierInactiveBadge(tier.inactive),
    chance: String(tier.chance),
    seed: String(tier.seed),
    contributionStakePercent: `${String(tier.contributionStakePercent)}%`,
    title: tier.title,
    type: tier.type.toUpperCase(),
    distributionType: tier.distributionType.toUpperCase(),
  }))
