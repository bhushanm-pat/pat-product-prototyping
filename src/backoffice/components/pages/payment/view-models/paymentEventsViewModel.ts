import type { BackofficeEvent } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type PaymentEventBadgeVariant = BadgeVariant

export interface PaymentEventFilters {
  entityType: string
  action: string
  createdBy: string
  dateRange: { from: string; to: string } | null
}

export interface PaymentEventBadgeModel extends BadgeModel {
  icon?: string
}

export interface PaymentEventRow {
  id: string
  createdAt: string
  entityType: PaymentEventBadgeModel
  action: PaymentEventBadgeModel
  entityId: string
  reference: string
  createdBy: string
  payload: {
    title: string
    preview: string
  } | null
}

export const DEFAULT_PAYMENT_EVENT_FILTERS: PaymentEventFilters = {
  entityType: '',
  action: '',
  createdBy: '',
  dateRange: null,
}

const PAYMENT_EVENT_ACTION_BADGES: Record<string, PaymentEventBadgeModel> = {
  create: { variant: 'success', label: 'Create', icon: '+' },
  update: { variant: 'info', label: 'Update', icon: '~' },
  delete: { variant: 'destructive', label: 'Delete', icon: '-' },
  approve: { variant: 'success', label: 'Approve', icon: '✓' },
  reject: { variant: 'destructive', label: 'Reject', icon: '✗' },
  activate: { variant: 'success', label: 'Activate', icon: '▶' },
  deactivate: { variant: 'warning', label: 'Deactivate', icon: '◼' },
}

const PAYMENT_EVENT_ENTITY_BADGES: Record<string, PaymentEventBadgeModel> = {
  offer_template: { variant: 'info', label: 'Offer Template' },
  provider: { variant: 'warning', label: 'Provider' },
  routing_rule: { variant: 'secondary', label: 'Routing Rule' },
  blacklist: { variant: 'destructive', label: 'Blacklist' },
  redemption: { variant: 'success', label: 'Redemption' },
  transaction_limit: { variant: 'warning', label: 'Transaction Limit' },
}

/**
 * Applies payment event filters and sorts newest first.
 */
export const filterPaymentEvents = (
  events: readonly BackofficeEvent[],
  filters: PaymentEventFilters,
): BackofficeEvent[] => {
  const createdBy = filters.createdBy.trim().toLowerCase()

  return events
    .filter((event) => {
      if (filters.entityType.length > 0 && event.entityType !== filters.entityType) return false
      if (filters.action.length > 0 && event.action !== filters.action) return false
      if (createdBy.length > 0 && !event.createdBy.toLowerCase().includes(createdBy)) return false

      return true
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
}

/**
 * Counts payment backoffice events by entity type.
 */
export const getPaymentEventStatsByType = (events: readonly BackofficeEvent[]): Record<string, number> =>
  events.reduce<Record<string, number>>((acc, event) => {
    acc[event.entityType] = (acc[event.entityType] ?? 0) + 1
    return acc
  }, {})

/**
 * Returns display metadata for a payment event action badge.
 */
export const getPaymentEventActionBadge = (action: string): PaymentEventBadgeModel =>
  PAYMENT_EVENT_ACTION_BADGES[action] ?? { variant: 'secondary', label: action, icon: '?' }

/**
 * Returns display metadata for a payment event entity-type badge.
 */
export const getPaymentEventEntityBadge = (entityType: string): PaymentEventBadgeModel =>
  PAYMENT_EVENT_ENTITY_BADGES[entityType] ?? { variant: 'secondary', label: entityType }

const getPayloadPreview = (payload: string | null): PaymentEventRow['payload'] => {
  if (!payload) return null

  return {
    title: payload,
    preview: payload.length > 40 ? `${payload.substring(0, 40)}...` : payload,
  }
}

/**
 * Builds display-ready payment event table rows.
 */
export const getPaymentEventRows = (events: readonly BackofficeEvent[]): PaymentEventRow[] =>
  events.map((event) => ({
    id: event.id.toString(),
    createdAt: new Date(event.createdAt).toLocaleString(),
    entityType: getPaymentEventEntityBadge(event.entityType),
    action: getPaymentEventActionBadge(event.action),
    entityId: event.entityId,
    reference: event.reference || '-',
    createdBy: event.createdBy,
    payload: getPayloadPreview(event.payload),
  }))
