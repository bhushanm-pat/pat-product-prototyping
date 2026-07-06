import type { Dynamic3dsCheck } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type ThreeDsBadgeVariant = BadgeVariant

export interface ThreeDsFilters {
  action: string
  country: string
}

export interface ThreeDsSummary {
  totalRules: number
  enabledCount: number
  challengeCount: number
  disabledCount: number
}

export type ThreeDsBadgeModel = BadgeModel

export interface ThreeDsCheckRow {
  id: string
  brandId: string
  secure3dAction: ThreeDsBadgeModel
  condition: string | null
  countries: string
  allowHighFraudScore: ThreeDsBadgeModel
}

export const DEFAULT_THREE_DS_FILTERS: ThreeDsFilters = {
  action: '',
  country: '',
}

const THREE_DS_ACTION_BADGES: Record<string, ThreeDsBadgeModel> = {
  enabled: { variant: 'success', label: 'Enabled' },
  disabled: { variant: 'secondary', label: 'Disabled' },
  challenge: { variant: 'warning', label: 'Challenge' },
}

/**
 * Applies Dynamic 3DS rule filters.
 */
export const filterThreeDsChecks = (checks: readonly Dynamic3dsCheck[], filters: ThreeDsFilters): Dynamic3dsCheck[] =>
  checks.filter((check) => {
    if (filters.action.length > 0 && check.secure3dAction !== filters.action) return false
    if (filters.country.length > 0 && check.countries !== null && !check.countries.includes(filters.country))
      return false

    return true
  })

/**
 * Counts Dynamic 3DS rules by action.
 */
export const getThreeDsSummary = (checks: readonly Dynamic3dsCheck[]): ThreeDsSummary => {
  let enabledCount = 0
  let challengeCount = 0
  let disabledCount = 0

  for (const check of checks) {
    if (check.secure3dAction === 'enabled') enabledCount += 1
    if (check.secure3dAction === 'challenge') challengeCount += 1
    if (check.secure3dAction === 'disabled') disabledCount += 1
  }

  return {
    totalRules: checks.length,
    enabledCount,
    challengeCount,
    disabledCount,
  }
}

/**
 * Returns 3DS action badge metadata.
 */
export const getThreeDsActionBadge = (action: string): ThreeDsBadgeModel =>
  THREE_DS_ACTION_BADGES[action] ?? { variant: 'secondary', label: action }

/**
 * Returns high-fraud-score badge metadata.
 */
export const getThreeDsFraudAllowedBadge = (allowed: boolean): ThreeDsBadgeModel =>
  allowed ? { variant: 'warning', label: 'Allowed' } : { variant: 'success', label: 'Blocked' }

/**
 * Builds display-ready Dynamic 3DS table rows.
 */
export const getThreeDsRows = (checks: readonly Dynamic3dsCheck[]): ThreeDsCheckRow[] =>
  checks.map((check) => ({
    id: check.id.toString(),
    brandId: check.brandId != null ? `Brand ${String(check.brandId)}` : 'Global',
    secure3dAction: getThreeDsActionBadge(check.secure3dAction),
    condition: check.condition,
    countries: check.countries?.join(', ') || 'All',
    allowHighFraudScore: getThreeDsFraudAllowedBadge(check.allowHighFraudScore),
  }))

/**
 * Counts non-empty account IDs in the mass 3DS update textarea.
 */
export const countMassUpdateAccountIds = (accountIds: string): number => accountIds.split('\n').filter(Boolean).length

/**
 * Builds the mass 3DS update mock success message.
 */
export const formatMassUpdate3dsMessage = (action: 'enable' | 'disable', accountIds: string): string =>
  `3DS ${action === 'enable' ? 'enabled' : 'disabled'} for ${String(countMassUpdateAccountIds(accountIds))} accounts`
