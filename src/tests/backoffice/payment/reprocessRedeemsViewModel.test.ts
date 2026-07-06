import { describe, expect, it } from 'vitest'
import { MOCK_REDEMPTION_REQUESTS } from '@/backoffice/data'
import type { RedemptionRequest } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_ACH_PROVIDER_FILTERS,
  filterAchProviderRequests,
  getAchProviderRequestRows,
  getAchProviderSummary,
  getAchProviderStatusBadge,
} from '@/backoffice/components/pages/payment/view-models/reprocessRedeemsViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseRequest = first(MOCK_REDEMPTION_REQUESTS, 'redemptionRequest')

const makeRequest = (overrides: Partial<RedemptionRequest>): RedemptionRequest => ({
  ...baseRequest,
  id: overrides.id ?? baseRequest.id,
  accountId: overrides.accountId ?? baseRequest.accountId,
  fullName: overrides.fullName ?? baseRequest.fullName,
  provider: overrides.provider ?? baseRequest.provider,
  status: overrides.status ?? baseRequest.status,
  baseAmount: overrides.baseAmount ?? baseRequest.baseAmount,
  currency: overrides.currency ?? baseRequest.currency,
  createdAt: overrides.createdAt ?? baseRequest.createdAt,
})

describe('reprocessRedeemsViewModel', () => {
  it('filters ACH provider requests by status, provider, and trimmed search', () => {
    const requests = [
      makeRequest({ id: 1, status: 'failed', provider: 'trustly_ach', accountId: 'acc-alpha', fullName: 'Alice A' }),
      makeRequest({ id: 2, status: 'rejected', provider: 'paypal_direct', accountId: 'acc-beta', fullName: 'Bob B' }),
      makeRequest({ id: 3, status: 'completed', provider: 'trustly_ach', accountId: 'acc-alpha', fullName: 'Alice A' }),
    ]

    expect(
      filterAchProviderRequests(requests, {
        ...DEFAULT_ACH_PROVIDER_FILTERS,
        provider: 'trustly_ach',
        search: 'alice',
      }).map((request) => request.id),
    ).toEqual([1])
    expect(
      filterAchProviderRequests(requests, { ...DEFAULT_ACH_PROVIDER_FILTERS, status: '' }).map((request) => request.id),
    ).toEqual([1, 2])
  })

  it('summarizes failed and rejected requests', () => {
    const requests = [
      makeRequest({ id: 1, status: 'failed' }),
      makeRequest({ id: 2, status: 'failed' }),
      makeRequest({ id: 3, status: 'rejected' }),
      makeRequest({ id: 4, status: 'completed' }),
    ]

    expect(getAchProviderSummary(requests)).toEqual({
      failedCount: 2,
      rejectedCount: 1,
    })
  })

  it('builds ACH provider row display values', () => {
    const [row] = getAchProviderRequestRows([
      makeRequest({
        id: 77,
        baseAmount: 1250,
        currency: 'SC',
        status: 'rejected',
        createdAt: '2024-01-01T00:00:00Z',
      }),
    ])

    expect(getAchProviderStatusBadge('pre_authorized')).toEqual({ variant: 'info', label: 'Pre-authorized' })
    expect(row).toMatchObject({
      id: 77,
      idLabel: '77',
      amount: '1,250 SC',
      status: { variant: 'destructive', label: 'Rejected' },
    })
    expect(row?.createdAt).toContain('2024')
  })
})
