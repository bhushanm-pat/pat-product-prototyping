import { describe, expect, it } from 'vitest'
import { MOCK_BACKOFFICE_EVENTS } from '@/backoffice/data'
import type { BackofficeEvent } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_PAYMENT_EVENT_FILTERS,
  filterPaymentEvents,
  getPaymentEventActionBadge,
  getPaymentEventEntityBadge,
  getPaymentEventRows,
  getPaymentEventStatsByType,
} from '@/backoffice/components/pages/payment/view-models/paymentEventsViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseEvent = first(MOCK_BACKOFFICE_EVENTS, 'backofficeEvent')

const makeEvent = (overrides: Partial<BackofficeEvent>): BackofficeEvent => ({
  ...baseEvent,
  id: overrides.id ?? baseEvent.id,
  entityType: overrides.entityType ?? baseEvent.entityType,
  action: overrides.action ?? baseEvent.action,
  createdBy: overrides.createdBy ?? baseEvent.createdBy,
  createdAt: overrides.createdAt ?? baseEvent.createdAt,
  entityId: overrides.entityId ?? baseEvent.entityId,
  reference: overrides.reference === undefined ? baseEvent.reference : overrides.reference,
  payload: overrides.payload === undefined ? baseEvent.payload : overrides.payload,
})

describe('paymentEventsViewModel', () => {
  it('filters events and sorts newest first', () => {
    const events = [
      makeEvent({
        id: 1,
        entityType: 'provider',
        action: 'update',
        createdBy: 'admin@example.com',
        createdAt: '2024-01-01T00:00:00Z',
      }),
      makeEvent({
        id: 2,
        entityType: 'provider',
        action: 'update',
        createdBy: 'risk-admin@example.com',
        createdAt: '2024-02-01T00:00:00Z',
      }),
      makeEvent({
        id: 3,
        entityType: 'blacklist',
        action: 'create',
        createdBy: 'admin@example.com',
        createdAt: '2024-03-01T00:00:00Z',
      }),
    ]

    expect(
      filterPaymentEvents(events, {
        ...DEFAULT_PAYMENT_EVENT_FILTERS,
        entityType: 'provider',
        action: 'update',
        createdBy: ' admin ',
      }).map((event) => event.id),
    ).toEqual([2, 1])
  })

  it('counts events by entity type', () => {
    const events = [
      makeEvent({ id: 1, entityType: 'provider' }),
      makeEvent({ id: 2, entityType: 'provider' }),
      makeEvent({ id: 3, entityType: 'redemption' }),
    ]

    expect(getPaymentEventStatsByType(events)).toEqual({
      provider: 2,
      redemption: 1,
    })
  })

  it('builds payment event badge and table row display metadata', () => {
    const [row] = getPaymentEventRows([
      makeEvent({
        id: 42,
        entityType: 'provider',
        action: 'deactivate',
        entityId: 'provider-a',
        reference: null,
        payload: 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJK',
      }),
    ])

    expect(getPaymentEventActionBadge('unknown_action')).toEqual({
      variant: 'secondary',
      label: 'unknown_action',
      icon: '?',
    })
    expect(getPaymentEventEntityBadge('provider')).toEqual({ variant: 'warning', label: 'Provider' })
    expect(row).toMatchObject({
      id: '42',
      entityType: { variant: 'warning', label: 'Provider' },
      action: { variant: 'warning', label: 'Deactivate', icon: '◼' },
      reference: '-',
      payload: {
        title: 'abcdefghijklmnopqrstuvwxyz0123456789ABCDEFGHIJK',
        preview: 'abcdefghijklmnopqrstuvwxyz0123456789ABCD...',
      },
    })
  })
})
