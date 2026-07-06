import { describe, expect, it } from 'vitest'
import { MOCK_REDEMPTION_REQUESTS } from '@/backoffice/data'
import type { RedemptionRequest } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_REDEMPTION_FILTERS,
  countManualInterventionRequests,
  countReadyForPaymentRequests,
  countRiskReviewRequests,
  filterRedemptionRequests,
  getRedemptionRows,
} from '@/backoffice/components/pages/payment/view-models/redemptionQueuesViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseRequest = first(MOCK_REDEMPTION_REQUESTS, 'redemptionRequest')

const makeRequest = (overrides: Partial<RedemptionRequest>): RedemptionRequest => ({
  ...baseRequest,
  ...overrides,
})

describe('redemptionQueuesViewModel', () => {
  it('filters redemption requests by queue controls', () => {
    const requests = [
      makeRequest({
        id: 1,
        accountId: 'acc-alpha',
        status: 'locked',
        riskStatus: 'approved',
        provider: 'trustly_ach',
        currency: 'SC',
        country: 'US',
      }),
      makeRequest({
        id: 2,
        accountId: 'acc-beta',
        status: 'new',
        riskStatus: 'pending',
        provider: 'paypal_direct',
        currency: 'GC',
        country: 'CA',
      }),
    ]

    expect(
      filterRedemptionRequests(requests, {
        ...DEFAULT_REDEMPTION_FILTERS,
        status: 'locked',
        riskStatus: 'approved',
        provider: 'trustly_ach',
        currency: 'SC',
        country: 'US',
        accountId: ' alpha ',
      }).map((request) => request.id),
    ).toEqual([1])
  })

  it('counts risk, payment-ready, and manual queues', () => {
    const requests = [
      makeRequest({ id: 1, status: 'locked', riskStatus: 'approved', manualInterventionNeeded: false }),
      makeRequest({ id: 2, status: 'locked', riskStatus: 'bi_approved', manualInterventionNeeded: true }),
      makeRequest({ id: 3, status: 'new', riskStatus: 'pending', manualInterventionNeeded: true }),
      makeRequest({ id: 4, status: 'locked', riskStatus: 'manual_review', manualInterventionNeeded: false }),
    ]

    expect(countReadyForPaymentRequests(requests)).toBe(2)
    expect(countRiskReviewRequests(requests)).toBe(2)
    expect(countManualInterventionRequests(requests)).toBe(2)
  })

  it('builds display rows for redemption tables', () => {
    const rows = getRedemptionRows([
      makeRequest({
        id: 42,
        accountId: 'acc-row',
        fullName: 'Riley Row',
        baseAmount: 1234,
        currency: 'SC',
        provider: 'trustly_ach',
        status: 'locked',
        riskStatus: 'manual_review',
        fraudScore: 71,
        agentName: '',
        createdAt: '2026-01-15T12:00:00.000Z',
        manualInterventionNeeded: true,
        comments: 'Needs identity confirmation before payout release',
      }),
      makeRequest({
        id: 43,
        accountId: 'acc-empty',
        fullName: 'Morgan Empty',
        baseAmount: 50,
        currency: 'GC',
        provider: 'paypal_direct',
        status: 'new',
        riskStatus: null,
        fraudScore: null,
        agentName: null,
        createdAt: '2026-02-16T12:00:00.000Z',
        manualInterventionNeeded: false,
        comments: null,
      }),
    ])

    expect(rows).toEqual([
      {
        id: '42',
        accountId: 'acc-row',
        fullName: 'Riley Row',
        amount: '1,234 SC',
        currency: 'SC',
        provider: 'trustly_ach',
        status: { variant: 'warning', label: 'Locked' },
        riskStatus: { variant: 'warning', label: 'Manual Review' },
        fraudScore: { variant: 'destructive', label: '71' },
        agentName: '-',
        createdAt: '1/15/2026',
        manualIntervention: { variant: 'warning', label: 'Yes' },
        comments: 'Needs identity confirmation be...',
      },
      {
        id: '43',
        accountId: 'acc-empty',
        fullName: 'Morgan Empty',
        amount: '50 GC',
        currency: 'GC',
        provider: 'paypal_direct',
        status: { variant: 'info', label: 'New' },
        riskStatus: { variant: 'secondary', label: 'N/A' },
        fraudScore: null,
        agentName: '-',
        createdAt: '2/16/2026',
        manualIntervention: { variant: 'secondary', label: 'No' },
        comments: '-',
      },
    ])
  })
})
