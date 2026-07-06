/**
 * Purchase Order Mock Data
 * Mock purchase order transactions for the Payment Backoffice.
 */

import type { PurchaseOrder } from '../account/paymentTypes'

export const MOCK_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    transactionId: 'txn_1001',
    code: 'PO-2024-001001',
    provider: 'spreedly_stripe',
    accountId: 'acc_12345',
    currency: 'USD',
    amount: 9.99,
    status: 'completed',
    offerId: 1001,
    cardNetworkError: null,
    errorCode: null,
    httpCode: 200,
    apiError: null,
    appliedRoutingRules: 'US_CARD_ROUTING',
  },
  {
    transactionId: 'txn_1002',
    code: 'PO-2024-001002',
    provider: 'spreedly_stripe',
    accountId: 'acc_12346',
    currency: 'USD',
    amount: 49.99,
    status: 'completed',
    offerId: 1003,
    cardNetworkError: null,
    errorCode: null,
    httpCode: 200,
    apiError: null,
    appliedRoutingRules: 'US_CARD_ROUTING',
  },
  {
    transactionId: 'txn_1003',
    code: 'PO-2024-001003',
    provider: 'spreedly_nuvei',
    accountId: 'acc_12347',
    currency: 'USD',
    amount: 4.99,
    status: 'failed',
    offerId: 1002,
    cardNetworkError: 'card_declined',
    errorCode: 'PAYMENT_DECLINED',
    httpCode: 402,
    apiError: 'Transaction declined by issuer',
    appliedRoutingRules: 'US_CARD_ROUTING',
  },
  {
    transactionId: 'txn_1004',
    code: 'PO-2024-001004',
    provider: 'paypal_direct',
    accountId: 'acc_12348',
    currency: 'USD',
    amount: 14.99,
    status: 'pending',
    offerId: 1005,
    cardNetworkError: null,
    errorCode: null,
    httpCode: null,
    apiError: null,
    appliedRoutingRules: null,
  },
]
