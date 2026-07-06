import { describe, expect, it } from 'vitest'
import { MOCK_CURRENCY_RATES, MOCK_REDEEM_POLICIES, MOCK_TRANSACTION_LIMITS } from '@/backoffice/data'
import type { CurrencyRate, RedeemPolicy, TransactionLimit } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_LIMIT_FILTERS,
  DEFAULT_POLICY_FILTERS,
  filterCurrencyRates,
  filterRedeemPolicies,
  filterTransactionLimits,
  getCurrencyRateRows,
  getLimitTypeBadge,
  getRedeemPolicyRows,
  getTransactionLimitRows,
  getTransactionRuleActiveBadge,
  getTransactionTypeBadge,
} from '@/backoffice/components/pages/payment/view-models/transactionRulesViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseLimit = first(MOCK_TRANSACTION_LIMITS, 'transactionLimit')
const basePolicy = first(MOCK_REDEEM_POLICIES, 'redeemPolicy')
const baseRate = first(MOCK_CURRENCY_RATES, 'currencyRate')

const makeLimit = (overrides: Partial<TransactionLimit>): TransactionLimit => ({
  ...baseLimit,
  id: overrides.id ?? baseLimit.id,
  limitType: overrides.limitType ?? baseLimit.limitType,
  transactionType: overrides.transactionType ?? baseLimit.transactionType,
  currency: overrides.currency ?? baseLimit.currency,
  active: overrides.active ?? baseLimit.active,
  minAmount: 'minAmount' in overrides ? (overrides.minAmount ?? null) : baseLimit.minAmount,
  maxAmount: 'maxAmount' in overrides ? (overrides.maxAmount ?? null) : baseLimit.maxAmount,
  vipLevel: 'vipLevel' in overrides ? (overrides.vipLevel ?? null) : baseLimit.vipLevel,
  countries: 'countries' in overrides ? (overrides.countries ?? null) : baseLimit.countries,
})

const makePolicy = (overrides: Partial<RedeemPolicy>): RedeemPolicy => ({
  ...basePolicy,
  id: overrides.id ?? basePolicy.id,
  provider: overrides.provider ?? basePolicy.provider,
  currency: overrides.currency ?? basePolicy.currency,
  maxAmount: overrides.maxAmount ?? basePolicy.maxAmount,
})

const makeRate = (overrides: Partial<CurrencyRate>): CurrencyRate => ({
  ...baseRate,
  id: overrides.id ?? baseRate.id,
  currencyCode: overrides.currencyCode ?? baseRate.currencyCode,
  rate: overrides.rate ?? baseRate.rate,
})

describe('transactionRulesViewModel', () => {
  it('filters transaction limits by all controls', () => {
    const limits = [
      makeLimit({
        id: 1,
        limitType: 'daily',
        transactionType: 'purchase',
        currency: 'USD',
        active: true,
      }),
      makeLimit({
        id: 2,
        limitType: 'monthly',
        transactionType: 'redemption',
        currency: 'SC',
        active: false,
      }),
    ]

    expect(
      filterTransactionLimits(limits, {
        ...DEFAULT_LIMIT_FILTERS,
        limitType: 'daily',
        transactionType: 'purchase',
        currency: 'USD',
        active: 'true',
      }).map((limit) => limit.id),
    ).toEqual([1])
  })

  it('filters redeem policies by provider and currency', () => {
    const policies = [
      makePolicy({ id: 1, provider: 'trustly', currency: 'USD' }),
      makePolicy({ id: 2, provider: 'paypal', currency: 'GBP' }),
      makePolicy({ id: 3, provider: 'trustly', currency: 'EUR' }),
    ]

    expect(
      filterRedeemPolicies(policies, { ...DEFAULT_POLICY_FILTERS, provider: 'trustly', currency: 'EUR' }).map(
        (policy) => policy.id,
      ),
    ).toEqual([3])
  })

  it('filters currency rates by trimmed case-insensitive code search', () => {
    const rates = [
      makeRate({ id: 1, currencyCode: 'USD' }),
      makeRate({ id: 2, currencyCode: 'EUR' }),
      makeRate({ id: 3, currencyCode: 'USDC' }),
    ]

    expect(filterCurrencyRates(rates, ' us ').map((rate) => rate.currencyCode)).toEqual(['USD', 'USDC'])
    expect(filterCurrencyRates(rates, '').map((rate) => rate.currencyCode)).toEqual(['USD', 'EUR', 'USDC'])
  })

  it('builds transaction-rule row display values', () => {
    const [limitRow] = getTransactionLimitRows([
      makeLimit({
        id: 9,
        limitType: 'lifetime',
        transactionType: 'both',
        minAmount: null,
        maxAmount: 5000,
        vipLevel: null,
        countries: null,
        active: false,
      }),
    ])
    const [policyRow] = getRedeemPolicyRows([makePolicy({ id: 8, maxAmount: 12345 })])
    const rows = getCurrencyRateRows([
      makeRate({ id: 1, currencyCode: 'EUR', rate: 0.5 }),
      makeRate({ id: 2, currencyCode: 'ZERO', rate: 0 }),
    ])

    expect(getLimitTypeBadge('daily')).toEqual({ variant: 'warning', label: 'Daily' })
    expect(getTransactionTypeBadge('both')).toEqual({ variant: 'success', label: 'Both' })
    expect(getTransactionRuleActiveBadge(false)).toEqual({ variant: 'secondary', label: 'Inactive' })
    expect(limitRow).toMatchObject({
      id: '9',
      limitType: { variant: 'destructive', label: 'Lifetime' },
      transactionType: { variant: 'success', label: 'Both' },
      minAmount: '-',
      maxAmount: '5,000',
      vipLevel: 'All',
      countries: 'All',
    })
    expect(policyRow?.maxAmount).toBe('$12,345')
    expect(rows.map((rate) => rate.equivalent)).toEqual(['EUR 2.00', '-'])
  })
})
