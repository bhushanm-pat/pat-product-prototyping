import { afterEach, beforeEach, describe, expect, it } from 'vitest'

import { isReturnTicketReady, useReturnTicketStore } from '@/app/stores/features/prototypes/useReturnTicketStore'

const T0 = new Date('2026-06-06T21:30:00').getTime()

function requireTicket(brandId: 'megabonanza' | 'jackpota' | 'spindoo' | 'ace') {
  const ticket = useReturnTicketStore.getState().ticketsByBrand[brandId]
  if (!ticket) throw new Error(`Missing ${brandId} return ticket`)
  return ticket
}

describe('useReturnTicketStore', () => {
  beforeEach(() => {
    useReturnTicketStore.getState().reset()
  })

  afterEach(() => {
    useReturnTicketStore.getState().reset()
  })

  it('plans a ticket with next local-day readiness', () => {
    useReturnTicketStore.getState().planTicket('megabonanza', 'daily-bonus', 'Claim daily bonus', T0)

    const ticket = requireTicket('megabonanza')
    expect(ticket).toMatchObject({
      type: 'daily-bonus',
      label: 'Claim daily bonus',
      createdAt: T0,
      fulfilledAt: null,
    })
    expect(new Date(ticket.dueAt).getDate()).toBe(7)
    expect(isReturnTicketReady(ticket, ticket.dueAt - 1)).toBe(false)
    expect(isReturnTicketReady(ticket, ticket.dueAt)).toBe(true)
  })

  it('ignores unsupported brands', () => {
    useReturnTicketStore.getState().planTicket('playfame', 'daily-bonus', 'Claim daily bonus', T0)
    useReturnTicketStore.getState().planTicket('megabonanza', 'daily-bonus', 'Claim daily bonus', T0)

    expect(Object.keys(useReturnTicketStore.getState().ticketsByBrand)).toEqual(['megabonanza'])
    expect(requireTicket('megabonanza').type).toBe('daily-bonus')
  })

  it('isolates brands and clears one brand without touching another', () => {
    useReturnTicketStore.getState().planTicket('megabonanza', 'daily-bonus', 'Claim daily bonus', T0)
    useReturnTicketStore.getState().planTicket('jackpota', 'favorites', 'Saved games', T0)
    useReturnTicketStore.getState().clearTicket('megabonanza')

    expect(Object.keys(useReturnTicketStore.getState().ticketsByBrand)).toEqual(['jackpota'])
    expect(requireTicket('jackpota').type).toBe('favorites')
  })

  it('fulfills ready tickets without deleting history', () => {
    useReturnTicketStore.getState().planTicket('ace', 'last-game', 'Resume last game', T0)
    useReturnTicketStore.getState().setTicketDueAt('ace', T0 - 1)
    useReturnTicketStore.getState().fulfillTicket('ace', T0)

    const ticket = requireTicket('ace')
    expect(ticket.fulfilledAt).toBe(T0)
    expect(isReturnTicketReady(ticket, T0 + 1)).toBe(false)
  })

  it('demo due reset makes a fulfilled ticket ready again', () => {
    useReturnTicketStore.getState().planTicket('spindoo', 'style-series', 'Style Series', T0)
    useReturnTicketStore.getState().fulfillTicket('spindoo', T0 + 1)
    useReturnTicketStore.getState().setTicketDueAt('spindoo', T0 - 1)

    const ticket = requireTicket('spindoo')
    expect(ticket.fulfilledAt).toBeNull()
    expect(isReturnTicketReady(ticket, T0)).toBe(true)
  })
})
