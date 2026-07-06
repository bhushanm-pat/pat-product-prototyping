/**
 * Redemption Mock Data
 * Mock redemption requests, log entries, and filtering helpers
 * for the Payment Backoffice redemption queue views.
 */

import type { RedemptionRequest, RedemptionLogEntry } from '../account/paymentTypes'

export const MOCK_REDEMPTION_REQUESTS: RedemptionRequest[] = [
  {
    id: 2001,
    createdAt: '2024-02-15T10:30:00Z',
    modifiedAt: '2024-02-15T14:00:00Z',
    preConfirmedAt: null,
    accountId: 'acc_12345',
    fullName: 'John Smith',
    baseAmount: 100,
    currency: 'SC',
    amount: 100,
    localCurrency: 'USD',
    provider: 'trustly_ach',
    method: 'bank_transfer',
    status: 'locked',
    state: 'CA',
    country: 'US',
    fraudScore: 15,
    agentName: 'risk_agent@playfame.com',
    lockedByAgent: 'risk_agent@playfame.com',
    modifiedBy: 'risk_agent@playfame.com',
    riskStatus: 'approved',
    comments: 'Verified identity documents',
    vipLevel: 'Gold',
    transactionId: 'wmr_2001',
    code: 'RED-2024-002001',
    manualInterventionNeeded: false,
    restrictions: null,
    kyc: 'verified',
    locked: false,
    internal: false,
    test: false,
  },
  {
    id: 2002,
    createdAt: '2024-02-15T11:00:00Z',
    modifiedAt: '2024-02-15T11:00:00Z',
    preConfirmedAt: null,
    accountId: 'acc_12346',
    fullName: 'Jane Doe',
    baseAmount: 500,
    currency: 'SC',
    amount: 500,
    localCurrency: 'USD',
    provider: 'paypal_direct',
    method: 'paypal',
    status: 'new',
    state: 'NY',
    country: 'US',
    fraudScore: 65,
    agentName: null,
    lockedByAgent: null,
    modifiedBy: null,
    riskStatus: 'pending',
    comments: null,
    vipLevel: 'Platinum',
    transactionId: 'wmr_2002',
    code: 'RED-2024-002002',
    manualInterventionNeeded: true,
    restrictions: null,
    kyc: 'verified',
    locked: false,
    internal: false,
    test: false,
  },
  {
    id: 2003,
    createdAt: '2024-02-14T09:00:00Z',
    modifiedAt: '2024-02-15T16:00:00Z',
    preConfirmedAt: '2024-02-15T15:00:00Z',
    accountId: 'acc_12347',
    fullName: 'Bob Johnson',
    baseAmount: 250,
    currency: 'SC',
    amount: 250,
    localCurrency: 'USD',
    provider: 'trustly_ach',
    method: 'bank_transfer',
    status: 'completed',
    state: 'TX',
    country: 'US',
    fraudScore: 5,
    agentName: 'payment_agent@playfame.com',
    lockedByAgent: 'payment_agent@playfame.com',
    modifiedBy: 'payment_agent@playfame.com',
    riskStatus: 'bi_approved',
    comments: 'Auto-approved by BI rules',
    vipLevel: 'Silver',
    transactionId: 'wmr_2003',
    code: 'RED-2024-002003',
    manualInterventionNeeded: false,
    restrictions: null,
    kyc: 'verified',
    locked: false,
    internal: false,
    test: false,
  },
  {
    id: 2004,
    createdAt: '2024-02-15T08:00:00Z',
    modifiedAt: '2024-02-15T12:00:00Z',
    preConfirmedAt: null,
    accountId: 'acc_12348',
    fullName: 'Alice Williams',
    baseAmount: 1000,
    currency: 'SC',
    amount: 1000,
    localCurrency: 'USD',
    provider: 'trustly_ach',
    method: 'bank_transfer',
    status: 'locked',
    state: 'FL',
    country: 'US',
    fraudScore: 85,
    agentName: 'risk_agent@playfame.com',
    lockedByAgent: 'risk_agent@playfame.com',
    modifiedBy: null,
    riskStatus: 'manual_review',
    comments: 'High fraud score - requires manual review',
    vipLevel: 'Diamond',
    transactionId: 'wmr_2004',
    code: 'RED-2024-002004',
    manualInterventionNeeded: true,
    restrictions: 'high_value_review',
    kyc: 'verified',
    locked: true,
    internal: false,
    test: false,
  },
]

export const MOCK_REDEMPTION_LOG: RedemptionLogEntry[] = [
  {
    createdAt: '2024-02-15T10:30:00Z',
    modifiedAt: '2024-02-15T10:30:00Z',
    amount: 100,
    localCurrency: 'USD',
    status: 'new',
    agentName: null,
    riskStatus: 'pending',
    comments: null,
    provider: 'trustly_ach',
    error: null,
  },
  {
    createdAt: '2024-02-15T10:30:00Z',
    modifiedAt: '2024-02-15T12:00:00Z',
    amount: 100,
    localCurrency: 'USD',
    status: 'locked',
    agentName: 'risk_agent@playfame.com',
    riskStatus: 'pending',
    comments: 'Under review',
    provider: 'trustly_ach',
    error: null,
  },
  {
    createdAt: '2024-02-15T10:30:00Z',
    modifiedAt: '2024-02-15T14:00:00Z',
    amount: 100,
    localCurrency: 'USD',
    status: 'locked',
    agentName: 'risk_agent@playfame.com',
    riskStatus: 'approved',
    comments: 'Verified identity documents',
    provider: 'trustly_ach',
    error: null,
  },
]

/**
 * Get redemption requests with optional filtering
 */
export function getRedemptionRequests(filters?: {
  status?: string
  riskStatus?: string
  provider?: string
}): RedemptionRequest[] {
  let results = [...MOCK_REDEMPTION_REQUESTS]

  if (filters?.status) {
    results = results.filter((r) => r.status === filters.status)
  }
  if (filters?.riskStatus) {
    results = results.filter((r) => r.riskStatus === filters.riskStatus)
  }
  if (filters?.provider) {
    results = results.filter((r) => r.provider === filters.provider)
  }

  return results
}
