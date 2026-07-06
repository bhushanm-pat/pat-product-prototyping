import { describe, expect, it } from 'vitest'
import type { TicketEarningEvent } from '@/backoffice/data/games/lotteryTypes'
import {
  getActiveTicketEventRows,
  getSelectedTicketEvent,
  getTicketEventListRow,
  getTicketEventLookupName,
  removeTicketEventAt,
  removeTicketEventFilterCode,
  TICKET_EVENT_TYPE_OPTIONS,
  updateTicketEventAt,
} from '@/backoffice/components/pages/lotteries/ticketEventsHelpers'

const makeEvent = (overrides: Partial<TicketEarningEvent> = {}): TicketEarningEvent => ({
  id: 1,
  name: 'Slot wager',
  type: 'wager_trigger',
  ticketsPerUnit: 0.5,
  active: true,
  gameCodes: ['slot-1'],
  gameSuppliers: ['pragmatic'],
  gameTypes: ['slot'],
  ...overrides,
})

describe('ticketEventsHelpers', () => {
  it('exports stable event type select options', () => {
    expect(TICKET_EVENT_TYPE_OPTIONS).toEqual([
      { value: 'wager_trigger', label: 'Wager Trigger' },
      { value: 'purchase_trigger', label: 'Purchase Trigger' },
    ])
  })

  it('returns null for unset or stale selected indexes', () => {
    const events = [makeEvent({ id: 10 })]

    expect({
      selected: getSelectedTicketEvent(events, 0),
      unset: getSelectedTicketEvent(events, null),
      stale: getSelectedTicketEvent(events, 5),
    }).toEqual({
      selected: makeEvent({ id: 10 }),
      unset: null,
      stale: null,
    })
  })

  it('removes and updates ticket events by index', () => {
    const events = [makeEvent({ id: 1, name: 'First' }), makeEvent({ id: 2, name: 'Second' })]

    expect({
      removed: removeTicketEventAt(events, 0),
      updated: updateTicketEventAt(events, 1, 'ticketsPerUnit', 2),
    }).toEqual({
      removed: [makeEvent({ id: 2, name: 'Second' })],
      updated: [makeEvent({ id: 1, name: 'First' }), makeEvent({ id: 2, name: 'Second', ticketsPerUnit: 2 })],
    })
  })

  it('builds ticket event list labels', () => {
    expect(
      getTicketEventListRow(
        makeEvent({
          name: '',
          type: 'purchase_trigger',
          ticketsPerUnit: 3,
          active: false,
        }),
      ),
    ).toEqual({
      name: 'New Event',
      inactiveLabel: '(Inactive)',
      typeLabel: 'Purchase',
      unitLabel: '3/unit',
      isInactive: true,
    })
  })

  it('builds active calculator rows with wager filter summaries', () => {
    const rows = getActiveTicketEventRows([
      makeEvent({ id: 1, name: '', ticketsPerUnit: 0.25 }),
      makeEvent({ id: 2, name: 'Inactive', active: false }),
      makeEvent({
        id: 3,
        name: 'Purchase',
        type: 'purchase_trigger',
        ticketsPerUnit: 5,
        gameCodes: ['ignored'],
        gameSuppliers: ['ignored'],
        gameTypes: ['ignored'],
      }),
    ])

    expect(rows).toEqual([
      {
        id: 1,
        label: 'Unnamed: 0.25 tickets/unit',
        filterSummary: ' (Games: slot-1) (Suppliers: pragmatic) (Types: slot)',
      },
      {
        id: 3,
        label: 'Purchase: 5 tickets/unit',
        filterSummary: '',
      },
    ])
  })

  it('removes filter codes and resolves lookup labels with code fallback', () => {
    expect({
      filters: removeTicketEventFilterCode(['a', 'b', 'a'], 'a'),
      knownName: getTicketEventLookupName([{ code: 'slot-1', name: 'Slot One' }], 'slot-1'),
      fallbackName: getTicketEventLookupName([{ code: 'slot-1', name: 'Slot One' }], 'missing'),
    }).toEqual({
      filters: ['b'],
      knownName: 'Slot One',
      fallbackName: 'missing',
    })
  })
})
