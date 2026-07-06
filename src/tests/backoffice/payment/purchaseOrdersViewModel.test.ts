import { describe, expect, it } from 'vitest'
import { MOCK_PURCHASE_ORDERS } from '@/backoffice/data'
import type { PurchaseOrder } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_PURCHASE_ORDER_FILTERS,
  filterPurchaseOrders,
  getPurchaseOrderRows,
  getPurchaseOrderSummary,
  getPurchaseOrderStatusBadge,
} from '@/backoffice/components/pages/payment/view-models/purchaseOrdersViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseOrder = first(MOCK_PURCHASE_ORDERS, 'purchaseOrder')

const makeOrder = (overrides: Partial<PurchaseOrder>): PurchaseOrder => ({
  ...baseOrder,
  transactionId: overrides.transactionId ?? baseOrder.transactionId,
  code: overrides.code ?? baseOrder.code,
  accountId: overrides.accountId ?? baseOrder.accountId,
  provider: overrides.provider ?? baseOrder.provider,
  amount: overrides.amount ?? baseOrder.amount,
  status: overrides.status ?? baseOrder.status,
  currency: overrides.currency ?? baseOrder.currency,
  offerId: 'offerId' in overrides ? (overrides.offerId ?? null) : baseOrder.offerId,
  errorCode: 'errorCode' in overrides ? (overrides.errorCode ?? null) : baseOrder.errorCode,
})

describe('purchaseOrdersViewModel', () => {
  it('filters purchase orders by status, provider, and trimmed search', () => {
    const orders = [
      makeOrder({
        transactionId: 'txn-alpha',
        code: 'PO-ALPHA',
        accountId: 'acc-1',
        provider: 'stripe',
        status: 'completed',
      }),
      makeOrder({
        transactionId: 'txn-beta',
        code: 'PO-BETA',
        accountId: 'acc-2',
        provider: 'paypal',
        status: 'failed',
      }),
    ]

    expect(
      filterPurchaseOrders(orders, {
        ...DEFAULT_PURCHASE_ORDER_FILTERS,
        status: 'completed',
        provider: 'stripe',
        search: ' alpha ',
      }).map((order) => order.transactionId),
    ).toEqual(['txn-alpha'])
    expect(filterPurchaseOrders(orders, { ...DEFAULT_PURCHASE_ORDER_FILTERS, search: 'ACC-2' })).toEqual([orders[1]])
  })

  it('summarizes total, completed, failed, and completed revenue', () => {
    const orders = [
      makeOrder({ transactionId: 'txn-1', amount: 10, status: 'completed' }),
      makeOrder({ transactionId: 'txn-2', amount: 25, status: 'completed' }),
      makeOrder({ transactionId: 'txn-3', amount: 99, status: 'failed' }),
      makeOrder({ transactionId: 'txn-4', amount: 5, status: 'pending' }),
    ]

    expect(getPurchaseOrderSummary(orders)).toEqual({
      totalOrders: 4,
      completedOrders: 2,
      failedOrders: 1,
      totalAmount: 35,
    })
  })

  it('builds purchase-order row display values', () => {
    const [row] = getPurchaseOrderRows([
      makeOrder({
        transactionId: 'txn-row',
        amount: 12.5,
        status: 'failed',
        offerId: null,
        errorCode: null,
      }),
    ])

    expect(getPurchaseOrderStatusBadge('processing')).toEqual({ variant: 'info', label: 'Processing' })
    expect(row).toMatchObject({
      transactionId: 'txn-row',
      amount: '$12.50',
      status: { variant: 'destructive', label: 'Failed' },
      offerId: '-',
      errorCode: '-',
    })
  })
})
