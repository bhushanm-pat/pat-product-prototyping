/**
 * Transaction, Security, Deposit Bonus & Events Mock Data
 * Mock data for transaction limits, redeem policies, currency rates,
 * 3DS checks, blacklist entries, deposit bonuses, and backoffice events.
 */

import type {
  TransactionLimit,
  RedeemPolicy,
  CurrencyRate,
  Dynamic3dsCheck,
  BlacklistEntry,
  DepositBonusReward,
  BackofficeEvent,
} from '../account/paymentTypes'

// ============================================================================
// Transaction Rules
// ============================================================================

export const MOCK_TRANSACTION_LIMITS: TransactionLimit[] = [
  {
    id: 1,
    brandId: 1,
    limitType: 'per_transaction',
    currency: 'USD',
    minAmount: 0.99,
    maxAmount: 500,
    transactionType: 'purchase',
    vipLevel: null,
    countries: null,
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    brandId: 1,
    limitType: 'daily',
    currency: 'USD',
    minAmount: null,
    maxAmount: 2000,
    transactionType: 'purchase',
    vipLevel: null,
    countries: null,
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 3,
    brandId: 1,
    limitType: 'per_transaction',
    currency: 'SC',
    minAmount: 50,
    maxAmount: 5000,
    transactionType: 'redemption',
    vipLevel: null,
    countries: ['US'],
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 4,
    brandId: 1,
    limitType: 'weekly',
    currency: 'SC',
    minAmount: null,
    maxAmount: 10000,
    transactionType: 'redemption',
    vipLevel: null,
    countries: null,
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
  },
]

export const MOCK_REDEEM_POLICIES: RedeemPolicy[] = [
  { id: 1, brandId: 1, provider: 'trustly', currency: 'USD', maxAmount: 5000 },
  { id: 2, brandId: 1, provider: 'paypal', currency: 'USD', maxAmount: 10000 },
  { id: 3, brandId: 1, provider: 'skrill', currency: 'GBP', maxAmount: 4000 },
  { id: 4, brandId: 1, provider: 'ach', currency: 'USD', maxAmount: 2500 },
]

export const MOCK_CURRENCY_RATES: CurrencyRate[] = [
  { id: 1, brandId: 1, currencyCode: 'USD', rate: 1.0 },
  { id: 2, brandId: 1, currencyCode: 'CAD', rate: 0.74 },
  { id: 3, brandId: 1, currencyCode: 'GBP', rate: 1.27 },
  { id: 4, brandId: 1, currencyCode: 'EUR', rate: 1.08 },
  { id: 5, brandId: 1, currencyCode: 'AUD', rate: 0.65 },
]

// ============================================================================
// Security
// ============================================================================

export const MOCK_DYNAMIC_3DS_CHECKS: Dynamic3dsCheck[] = [
  {
    id: 1,
    brandId: 1,
    condition: '{"amount_gte": 100}',
    secure3dAction: 'enabled',
    countries: ['US', 'CA'],
    allowHighFraudScore: false,
  },
  {
    id: 2,
    brandId: 1,
    condition: '{"fraud_score_gte": 50}',
    secure3dAction: 'challenge',
    countries: null,
    allowHighFraudScore: true,
  },
  {
    id: 3,
    brandId: null,
    condition: null,
    secure3dAction: 'disabled',
    countries: ['GB'],
    allowHighFraudScore: false,
  },
]

export const MOCK_BLACKLIST_ENTRIES: BlacklistEntry[] = [
  {
    id: 1,
    brandId: 1,
    type: 'email',
    value: 'fraud@example.com',
    reason: 'Confirmed fraud attempt',
    active: true,
    createdAt: '2024-01-15T10:00:00Z',
    modifiedAt: '2024-01-15T10:00:00Z',
    createdBy: 'risk@playfame.com',
  },
  {
    id: 2,
    brandId: null,
    type: 'ip',
    value: '192.168.1.100',
    reason: 'Suspicious activity from this IP',
    active: true,
    createdAt: '2024-01-20T14:00:00Z',
    modifiedAt: '2024-01-20T14:00:00Z',
    createdBy: 'security@playfame.com',
  },
  {
    id: 3,
    brandId: 1,
    type: 'card',
    value: '************1234',
    reason: 'Chargeback history',
    active: true,
    createdAt: '2024-02-01T09:00:00Z',
    modifiedAt: '2024-02-01T09:00:00Z',
    createdBy: 'payment@playfame.com',
  },
  {
    id: 4,
    brandId: 1,
    type: 'device',
    value: 'device_fingerprint_abc123',
    reason: 'Multi-account abuse',
    active: false,
    createdAt: '2024-01-10T11:00:00Z',
    modifiedAt: '2024-02-10T15:00:00Z',
    createdBy: 'fraud@playfame.com',
  },
]

// ============================================================================
// Deposit Bonus
// ============================================================================

export const MOCK_DEPOSIT_BONUSES: DepositBonusReward[] = [
  {
    id: 1,
    brandId: 1,
    type: 'bonus_deposit',
    name: 'First Deposit 100% Match',
    description: 'Get 100% bonus on your first deposit up to $100',
    minDeposit: 10,
    maxDeposit: 100,
    bonusPercent: 100,
    bonusAmount: null,
    gcAmount: null,
    scAmount: null,
    active: true,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
  },
  {
    id: 2,
    brandId: 1,
    type: 'bonus_deposit',
    name: 'Weekend Bonus',
    description: '50% bonus on weekend deposits',
    minDeposit: 20,
    maxDeposit: 200,
    bonusPercent: 50,
    bonusAmount: null,
    gcAmount: 10000,
    scAmount: 5,
    active: true,
    createdAt: '2024-01-15T00:00:00Z',
    modifiedAt: '2024-01-15T00:00:00Z',
  },
]

// ============================================================================
// Events
// ============================================================================

export const MOCK_BACKOFFICE_EVENTS: BackofficeEvent[] = [
  {
    id: 1,
    brandId: 1,
    entityType: 'offer_template',
    entityId: '1001',
    reference: 'WELCOME_FIRST_100',
    action: 'create',
    payload: '{"title": "Welcome Bonus - $9.99 for 100K GC + 10 SC"}',
    createdBy: 'admin@playfame.com',
    createdAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 2,
    brandId: 1,
    entityType: 'offer_template',
    entityId: '1001',
    reference: 'WELCOME_FIRST_100',
    action: 'approve',
    payload: '{"approver": "manager@playfame.com", "comment": "Approved for Q1 campaign"}',
    createdBy: 'manager@playfame.com',
    createdAt: '2024-01-01T11:00:00Z',
  },
  {
    id: 3,
    brandId: 1,
    entityType: 'provider',
    entityId: '101',
    reference: 'spreedly_stripe',
    action: 'update',
    payload: '{"countries": ["US", "CA", "GB", "AU"]}',
    createdBy: 'payment@playfame.com',
    createdAt: '2024-01-15T14:00:00Z',
  },
  {
    id: 4,
    brandId: 1,
    entityType: 'blacklist',
    entityId: '1',
    reference: 'fraud@example.com',
    action: 'create',
    payload: '{"type": "email", "reason": "Confirmed fraud attempt"}',
    createdBy: 'risk@playfame.com',
    createdAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 5,
    brandId: 1,
    entityType: 'redemption',
    entityId: '2001',
    reference: 'RED-2024-002001',
    action: 'approve',
    payload: '{"risk_status": "approved", "comments": "Verified identity documents"}',
    createdBy: 'risk_agent@playfame.com',
    createdAt: '2024-02-15T14:00:00Z',
  },
]

/**
 * Get blacklist entries with optional filtering
 */
export function getBlacklistEntries(filters?: { type?: string; active?: boolean }): BlacklistEntry[] {
  let results = [...MOCK_BLACKLIST_ENTRIES]

  if (filters?.type) {
    results = results.filter((b) => b.type === filters.type)
  }
  if (filters?.active !== undefined) {
    results = results.filter((b) => b.active === filters.active)
  }

  return results
}

/**
 * Get backoffice events with optional filtering
 */
export function getBackofficeEvents(filters?: { entityType?: string; createdBy?: string }): BackofficeEvent[] {
  let results = [...MOCK_BACKOFFICE_EVENTS]

  if (filters?.entityType) {
    results = results.filter((e) => e.entityType === filters.entityType)
  }
  if (filters?.createdBy) {
    results = results.filter((e) => e.createdBy === filters.createdBy)
  }

  return results.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}
