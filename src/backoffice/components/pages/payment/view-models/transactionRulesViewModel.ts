import type { CurrencyRate, RedeemPolicy, TransactionLimit } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type TransactionRuleBadgeVariant = BadgeVariant

export interface LimitFilters {
  limitType: string
  transactionType: string
  currency: string
  active: string
}

export interface PolicyFilters {
  provider: string
  currency: string
}

export type TransactionRuleBadgeModel = BadgeModel

export interface TransactionLimitRow {
  id: string
  limitType: TransactionRuleBadgeModel
  transactionType: TransactionRuleBadgeModel
  currency: string
  minAmount: string
  maxAmount: string
  vipLevel: string
  countries: string
  active: TransactionRuleBadgeModel
}

export interface RedeemPolicyRow {
  id: string
  provider: string
  currency: string
  maxAmount: string
}

export interface CurrencyRateRow {
  id: string
  currencyCode: string
  rate: string
  equivalent: string
}

export const DEFAULT_LIMIT_FILTERS: LimitFilters = {
  limitType: '',
  transactionType: '',
  currency: '',
  active: '',
}

export const DEFAULT_POLICY_FILTERS: PolicyFilters = {
  provider: '',
  currency: '',
}

const LIMIT_TYPE_BADGES: Record<string, TransactionRuleBadgeModel> = {
  per_transaction: { variant: 'info', label: 'Per Transaction' },
  daily: { variant: 'warning', label: 'Daily' },
  weekly: { variant: 'warning', label: 'Weekly' },
  monthly: { variant: 'secondary', label: 'Monthly' },
  lifetime: { variant: 'destructive', label: 'Lifetime' },
}

const TRANSACTION_TYPE_BADGES: Record<string, TransactionRuleBadgeModel> = {
  purchase: { variant: 'info', label: 'Purchase' },
  redemption: { variant: 'warning', label: 'Redemption' },
  both: { variant: 'success', label: 'Both' },
}

/**
 * Applies transaction-limit tab filters.
 */
export const filterTransactionLimits = (
  limits: readonly TransactionLimit[],
  filters: LimitFilters,
): TransactionLimit[] =>
  limits.filter((limit) => {
    if (filters.limitType.length > 0 && limit.limitType !== filters.limitType) return false
    if (filters.transactionType.length > 0 && limit.transactionType !== filters.transactionType) return false
    if (filters.currency.length > 0 && limit.currency !== filters.currency) return false
    if (filters.active === 'true' && !limit.active) return false
    if (filters.active === 'false' && limit.active) return false

    return true
  })

/**
 * Applies redeem-policy tab filters.
 */
export const filterRedeemPolicies = (policies: readonly RedeemPolicy[], filters: PolicyFilters): RedeemPolicy[] =>
  policies.filter((policy) => {
    if (filters.provider.length > 0 && policy.provider !== filters.provider) return false
    if (filters.currency.length > 0 && policy.currency !== filters.currency) return false

    return true
  })

/**
 * Applies currency-code search to currency rates.
 */
export const filterCurrencyRates = (rates: readonly CurrencyRate[], search: string): CurrencyRate[] => {
  const query = search.trim().toLowerCase()
  if (query.length === 0) return [...rates]

  return rates.filter((rate) => rate.currencyCode.toLowerCase().includes(query))
}

/**
 * Returns active-state badge metadata used by transaction-rule tables.
 */
export const getTransactionRuleActiveBadge = (active: boolean): TransactionRuleBadgeModel =>
  active ? { variant: 'success', label: 'Active' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Returns transaction-limit type badge metadata.
 */
export const getLimitTypeBadge = (type: string): TransactionRuleBadgeModel =>
  LIMIT_TYPE_BADGES[type] ?? { variant: 'secondary', label: type }

/**
 * Returns transaction-type badge metadata.
 */
export const getTransactionTypeBadge = (type: string): TransactionRuleBadgeModel =>
  TRANSACTION_TYPE_BADGES[type] ?? { variant: 'info', label: type }

/**
 * Builds display-ready transaction-limit rows.
 */
export const getTransactionLimitRows = (limits: readonly TransactionLimit[]): TransactionLimitRow[] =>
  limits.map((limit) => ({
    id: limit.id.toString(),
    limitType: getLimitTypeBadge(limit.limitType),
    transactionType: getTransactionTypeBadge(limit.transactionType),
    currency: limit.currency,
    minAmount: limit.minAmount !== null ? limit.minAmount.toLocaleString() : '-',
    maxAmount: limit.maxAmount !== null ? limit.maxAmount.toLocaleString() : '-',
    vipLevel: limit.vipLevel?.toString() || 'All',
    countries: limit.countries?.join(', ') || 'All',
    active: getTransactionRuleActiveBadge(limit.active),
  }))

/**
 * Builds display-ready redeem-policy rows.
 */
export const getRedeemPolicyRows = (policies: readonly RedeemPolicy[]): RedeemPolicyRow[] =>
  policies.map((policy) => ({
    id: policy.id.toString(),
    provider: policy.provider,
    currency: policy.currency,
    maxAmount: `$${policy.maxAmount.toLocaleString()}`,
  }))

/**
 * Builds display-ready currency-rate rows.
 */
export const getCurrencyRateRows = (rates: readonly CurrencyRate[]): CurrencyRateRow[] =>
  rates.map((rate) => ({
    id: rate.id.toString(),
    currencyCode: rate.currencyCode,
    rate: rate.rate.toFixed(4),
    equivalent: rate.rate !== 0 ? `${rate.currencyCode} ${(1 / rate.rate).toFixed(2)}` : '-',
  }))
