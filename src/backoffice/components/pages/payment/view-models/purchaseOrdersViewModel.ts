import type { PurchaseOrder } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type PurchaseOrderBadgeVariant = BadgeVariant

export interface PurchaseOrderFilters {
  status: string
  provider: string
  search: string
}

export interface PurchaseOrderSummary {
  totalOrders: number
  completedOrders: number
  failedOrders: number
  totalAmount: number
}

export type PurchaseOrderBadgeModel = BadgeModel

export interface PurchaseOrderRow {
  transactionId: string
  code: string
  accountId: string
  provider: string
  amount: string
  currency: string
  status: PurchaseOrderBadgeModel
  offerId: string
  errorCode: string
}

export const DEFAULT_PURCHASE_ORDER_FILTERS: PurchaseOrderFilters = {
  status: '',
  provider: '',
  search: '',
}

const PURCHASE_ORDER_STATUS_BADGES: Record<string, PurchaseOrderBadgeModel> = {
  completed: { variant: 'success', label: 'Completed' },
  pending: { variant: 'warning', label: 'Pending' },
  processing: { variant: 'info', label: 'Processing' },
  failed: { variant: 'destructive', label: 'Failed' },
  refunded: { variant: 'secondary', label: 'Refunded' },
  cancelled: { variant: 'secondary', label: 'Cancelled' },
}

/**
 * Applies purchase-order list filters.
 */
export const filterPurchaseOrders = (
  orders: readonly PurchaseOrder[],
  filters: PurchaseOrderFilters,
): PurchaseOrder[] => {
  const search = filters.search.trim().toLowerCase()

  return orders.filter((order) => {
    if (filters.status.length > 0 && order.status !== filters.status) return false
    if (filters.provider.length > 0 && order.provider !== filters.provider) return false
    if (search.length > 0 && !matchesOrderSearch(order, search)) return false

    return true
  })
}

/**
 * Computes purchase-order summary cards.
 */
export const getPurchaseOrderSummary = (orders: readonly PurchaseOrder[]): PurchaseOrderSummary => {
  let completedOrders = 0
  let failedOrders = 0
  let totalAmount = 0

  for (const order of orders) {
    if (order.status === 'completed') {
      completedOrders += 1
      totalAmount += order.amount
    }
    if (order.status === 'failed') {
      failedOrders += 1
    }
  }

  return {
    totalOrders: orders.length,
    completedOrders,
    failedOrders,
    totalAmount,
  }
}

const matchesOrderSearch = (order: PurchaseOrder, search: string): boolean =>
  order.transactionId.toLowerCase().includes(search) ||
  order.code.toLowerCase().includes(search) ||
  order.accountId.toLowerCase().includes(search)

/**
 * Returns purchase-order status badge metadata.
 */
export const getPurchaseOrderStatusBadge = (status: string): PurchaseOrderBadgeModel =>
  PURCHASE_ORDER_STATUS_BADGES[status] ?? { variant: 'secondary', label: status }

/**
 * Builds display-ready purchase-order table rows.
 */
export const getPurchaseOrderRows = (orders: readonly PurchaseOrder[]): PurchaseOrderRow[] =>
  orders.map((order) => ({
    transactionId: order.transactionId,
    code: order.code,
    accountId: order.accountId,
    provider: order.provider,
    amount: `$${order.amount.toFixed(2)}`,
    currency: order.currency,
    status: getPurchaseOrderStatusBadge(order.status),
    offerId: order.offerId?.toString() || '-',
    errorCode: order.errorCode || '-',
  }))
