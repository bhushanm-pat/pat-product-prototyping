/**
 * Payment Provider Mock Data
 * Mock providers, volume allocations, routing rules, rescue settings,
 * error mappings, and provider secrets for the Payment Backoffice.
 */

import type {
  PaymentProvider,
  VolumeAllocation,
  RoutingError,
  RoutingRule,
  RescueProviderSettings,
  ErrorMapping,
  ProviderSecret,
} from '../account/paymentTypes'

export const MOCK_PROVIDERS: PaymentProvider[] = [
  {
    id: 101,
    brand: 'PlayFame',
    code: 'spreedly_stripe',
    type: 'purchase',
    integrationType: 'spreedly',
    paymentMode: 'live',
    displayName: 'Stripe via Spreedly',
    description: 'Primary card processor via Spreedly gateway',
    billingDescriptor: 'PLAYFAME*PURCHASE',
    countries: ['US', 'CA', 'GB', 'AU'],
    active: true,
    skipFirstOrder: false,
  },
  {
    id: 102,
    brand: 'PlayFame',
    code: 'spreedly_nuvei',
    type: 'purchase',
    integrationType: 'nuvei',
    paymentMode: 'live',
    displayName: 'Nuvei via Spreedly',
    description: 'Secondary card processor for high-risk regions',
    billingDescriptor: 'PLAYFAME*PURCHASE',
    countries: ['US', 'CA'],
    active: true,
    skipFirstOrder: true,
  },
  {
    id: 103,
    brand: 'PlayFame',
    code: 'paypal_direct',
    type: 'both',
    integrationType: 'paypal',
    paymentMode: 'live',
    displayName: 'PayPal',
    description: 'PayPal direct integration',
    billingDescriptor: null,
    countries: ['US', 'CA', 'GB', 'AU', 'DE', 'FR'],
    active: true,
    skipFirstOrder: false,
  },
  {
    id: 104,
    brand: 'PlayFame',
    code: 'venmo_direct',
    type: 'purchase',
    integrationType: 'venmo',
    paymentMode: 'live',
    displayName: 'Venmo',
    description: 'Venmo mobile payments',
    billingDescriptor: null,
    countries: ['US'],
    active: true,
    skipFirstOrder: false,
  },
  {
    id: 105,
    brand: 'PlayFame',
    code: 'trustly_ach',
    type: 'redemption',
    integrationType: 'trustly',
    paymentMode: 'live',
    displayName: 'Trustly ACH',
    description: 'ACH bank transfers via Trustly',
    billingDescriptor: null,
    countries: ['US'],
    active: true,
    skipFirstOrder: false,
  },
  {
    id: 106,
    brand: 'PlayFame',
    code: 'skrill_wallet',
    type: 'both',
    integrationType: 'skrill',
    paymentMode: 'live',
    displayName: 'Skrill',
    description: 'Skrill e-wallet',
    billingDescriptor: null,
    countries: ['GB', 'DE', 'FR', 'AU'],
    active: false,
    skipFirstOrder: false,
  },
]

export const MOCK_VOLUME_ALLOCATIONS: VolumeAllocation[] = [
  {
    id: 1,
    provider: 'spreedly_stripe',
    country: 'US',
    currency: 'USD',
    integrationType: 'spreedly',
    allocation: 70,
    paymentMode: 'live',
  },
  {
    id: 2,
    provider: 'spreedly_nuvei',
    country: 'US',
    currency: 'USD',
    integrationType: 'nuvei',
    allocation: 30,
    paymentMode: 'live',
  },
  {
    id: 3,
    provider: 'spreedly_stripe',
    country: 'CA',
    currency: 'CAD',
    integrationType: 'spreedly',
    allocation: 100,
    paymentMode: 'live',
  },
  {
    id: 4,
    provider: 'spreedly_stripe',
    country: 'GB',
    currency: 'GBP',
    integrationType: 'spreedly',
    allocation: 100,
    paymentMode: 'live',
  },
]

export const MOCK_ROUTING_ERRORS: RoutingError[] = [
  {
    id: 1,
    brandSpecific: false,
    provider: 'spreedly_stripe',
    integrationType: 'spreedly',
    errorCode: 'card_declined',
    errorType: 'declined',
    providerType: 'purchase',
    countries: null,
    failPolicy: 'fallback',
    retryCondition: null,
    description: 'Card declined by issuer',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 2,
    brandSpecific: true,
    provider: 'spreedly_stripe',
    integrationType: 'spreedly',
    errorCode: 'insufficient_funds',
    errorType: 'insufficient_funds',
    providerType: 'purchase',
    countries: ['US'],
    failPolicy: 'fail',
    retryCondition: null,
    description: 'Insufficient funds',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-15T10:00:00Z',
  },
  {
    id: 3,
    brandSpecific: false,
    provider: null,
    integrationType: null,
    errorCode: 'timeout',
    errorType: 'timeout',
    providerType: null,
    countries: null,
    failPolicy: 'retry',
    retryCondition: '{"max_retries": 3, "delay_ms": 1000}',
    description: 'Gateway timeout - retry',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-15T10:00:00Z',
  },
]

export const MOCK_ROUTING_RULES: RoutingRule[] = [
  {
    id: 1,
    priority: 100,
    brandSpecific: true,
    ruleType: 'include',
    routingType: 'weighted',
    countries: ['US'],
    currency: 'USD',
    integrationTypes: ['spreedly'],
    ruleId: 'US_CARD_ROUTING',
    provider: ['spreedly_stripe', 'spreedly_nuvei'],
    condition: null,
    description: 'US card routing - weighted between Stripe and Nuvei',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-02-01T12:00:00Z',
  },
  {
    id: 2,
    priority: 90,
    brandSpecific: true,
    ruleType: 'include',
    routingType: 'primary',
    countries: ['CA'],
    currency: 'CAD',
    integrationTypes: ['spreedly'],
    ruleId: 'CA_CARD_ROUTING',
    provider: ['spreedly_stripe'],
    condition: null,
    description: 'Canada card routing - Stripe only',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-02-01T12:00:00Z',
  },
  {
    id: 3,
    priority: 50,
    brandSpecific: false,
    ruleType: 'exclude',
    routingType: 'fallback',
    countries: null,
    currency: null,
    integrationTypes: null,
    ruleId: 'GLOBAL_FALLBACK',
    provider: ['spreedly_stripe'],
    condition: '{"fraud_score_lt": 50}',
    description: 'Global fallback rule',
    inactive: false,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-02-01T12:00:00Z',
  },
]

export const MOCK_RESCUE_PROVIDERS: RescueProviderSettings[] = [
  {
    id: 1,
    brandId: 1,
    paymentMethodType: 'card',
    excludeErrorCodes: ['fraud_detected', 'stolen_card'],
    excludeInternalErrorCodes: ['FRAUD_001', 'FRAUD_002'],
    countries: ['US', 'CA'],
    rescueProviders: ['spreedly_nuvei'],
    currentBrandOnly: true,
  },
]

export const MOCK_ERROR_MAPPINGS: ErrorMapping[] = [
  {
    id: 1,
    errorCode: 'card_declined',
    type: 'declined',
    description: 'Generic card decline',
    mappedErrorCode: 'PAYMENT_DECLINED',
  },
  {
    id: 2,
    errorCode: 'insufficient_funds',
    type: 'insufficient_funds',
    description: 'Not enough funds',
    mappedErrorCode: 'INSUFFICIENT_FUNDS',
  },
  {
    id: 3,
    errorCode: 'expired_card',
    type: 'validation',
    description: 'Card has expired',
    mappedErrorCode: 'CARD_EXPIRED',
  },
  {
    id: 4,
    errorCode: 'invalid_cvc',
    type: 'validation',
    description: 'CVC check failed',
    mappedErrorCode: 'INVALID_CVC',
  },
  {
    id: 5,
    errorCode: 'processing_error',
    type: 'network',
    description: 'Processing error',
    mappedErrorCode: 'PROCESSING_ERROR',
  },
]

export const MOCK_PROVIDER_SECRETS: ProviderSecret[] = [
  {
    id: 1,
    providerId: 101,
    providerCode: 'spreedly_stripe',
    secretKey: 'SPREEDLY_ENVIRONMENT_KEY',
    secretValue: '********',
    environment: 'live',
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin@playfame.com',
  },
  {
    id: 2,
    providerId: 101,
    providerCode: 'spreedly_stripe',
    secretKey: 'SPREEDLY_ACCESS_SECRET',
    secretValue: '********',
    environment: 'live',
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-01T00:00:00Z',
    createdBy: 'admin@playfame.com',
  },
]

/**
 * Get providers with optional filtering
 */
export function getProviders(filters?: { type?: string; active?: boolean }): PaymentProvider[] {
  let results = [...MOCK_PROVIDERS]

  if (filters?.type) {
    results = results.filter((p) => p.type === filters.type)
  }
  if (filters?.active !== undefined) {
    results = results.filter((p) => p.active === filters.active)
  }

  return results
}
