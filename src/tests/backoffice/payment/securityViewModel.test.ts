import { describe, expect, it } from 'vitest'
import { MOCK_DYNAMIC_3DS_CHECKS } from '@/backoffice/data'
import type { Dynamic3dsCheck } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_THREE_DS_FILTERS,
  countMassUpdateAccountIds,
  filterThreeDsChecks,
  formatMassUpdate3dsMessage,
  getThreeDsRows,
  getThreeDsSummary,
} from '@/backoffice/components/pages/payment/view-models/securityViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseCheck = first(MOCK_DYNAMIC_3DS_CHECKS, 'dynamic3dsCheck')

const makeCheck = (overrides: Partial<Dynamic3dsCheck>): Dynamic3dsCheck => ({
  ...baseCheck,
  id: overrides.id ?? baseCheck.id,
  secure3dAction: overrides.secure3dAction ?? baseCheck.secure3dAction,
  countries: 'countries' in overrides ? (overrides.countries ?? null) : baseCheck.countries,
  brandId: 'brandId' in overrides ? (overrides.brandId ?? null) : baseCheck.brandId,
  condition: 'condition' in overrides ? (overrides.condition ?? null) : baseCheck.condition,
  allowHighFraudScore: overrides.allowHighFraudScore ?? baseCheck.allowHighFraudScore,
})

describe('securityViewModel', () => {
  it('filters 3DS checks by action and country, keeping global country rules eligible', () => {
    const checks = [
      makeCheck({ id: 1, secure3dAction: 'enabled', countries: ['US', 'CA'] }),
      makeCheck({ id: 2, secure3dAction: 'enabled', countries: null }),
      makeCheck({ id: 3, secure3dAction: 'challenge', countries: ['GB'] }),
    ]

    expect(
      filterThreeDsChecks(checks, { ...DEFAULT_THREE_DS_FILTERS, action: 'enabled', country: 'US' }).map(
        (check) => check.id,
      ),
    ).toEqual([1, 2])
  })

  it('summarizes 3DS rules by action', () => {
    const checks = [
      makeCheck({ id: 1, secure3dAction: 'enabled' }),
      makeCheck({ id: 2, secure3dAction: 'challenge' }),
      makeCheck({ id: 3, secure3dAction: 'disabled' }),
      makeCheck({ id: 4, secure3dAction: 'enabled' }),
    ]

    expect(getThreeDsSummary(checks)).toEqual({
      totalRules: 4,
      enabledCount: 2,
      challengeCount: 1,
      disabledCount: 1,
    })
  })

  it('builds 3DS row display values and mass-update messages', () => {
    const [row] = getThreeDsRows([
      makeCheck({
        id: 9,
        brandId: null,
        secure3dAction: 'challenge',
        condition: null,
        countries: null,
        allowHighFraudScore: true,
      }),
    ])

    expect(row).toMatchObject({
      id: '9',
      brandId: 'Global',
      secure3dAction: { variant: 'warning', label: 'Challenge' },
      condition: null,
      countries: 'All',
      allowHighFraudScore: { variant: 'warning', label: 'Allowed' },
    })
    expect(countMassUpdateAccountIds('A1\n\nA2')).toBe(2)
    expect(formatMassUpdate3dsMessage('disable', 'A1\nA2')).toBe('3DS disabled for 2 accounts')
  })
})
