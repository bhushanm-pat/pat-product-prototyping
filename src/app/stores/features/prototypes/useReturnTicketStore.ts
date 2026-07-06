import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

import type { BrandId } from '@/app/brands'
import {
  getNextReturnTicketDueAt,
  isReturnTicketSupportedBrand,
  type ReturnTicketType,
} from '@/app/data/prototypes/returnTicket'

export interface ReturnTicket {
  type: ReturnTicketType
  label: string
  createdAt: number
  dueAt: number
  fulfilledAt: number | null
}

interface ReturnTicketState {
  ticketsByBrand: Partial<Record<BrandId, ReturnTicket>>
}

interface ReturnTicketActions {
  planTicket: (brandId: BrandId, type: ReturnTicketType, label: string, nowMs?: number) => void
  fulfillTicket: (brandId: BrandId, nowMs?: number) => void
  clearTicket: (brandId: BrandId) => void
  setTicketDueAt: (brandId: BrandId, dueAt: number) => void
  reset: () => void
}

type ReturnTicketStore = ReturnTicketState & ReturnTicketActions

const EMPTY_TICKETS: Partial<Record<BrandId, ReturnTicket>> = {}

/** Returns whether a saved ticket is ready at a given timestamp. */
export function isReturnTicketReady(ticket: ReturnTicket, nowMs = Date.now()): boolean {
  return ticket.fulfilledAt === null && nowMs >= ticket.dueAt
}

/** Stores per-brand Return Ticket plans for target-brand lobby prototypes. */
export const useReturnTicketStore = create<ReturnTicketStore>()(
  persist(
    (set, get) => ({
      ticketsByBrand: EMPTY_TICKETS,

      planTicket: (brandId, type, label, nowMs = Date.now()) => {
        if (!isReturnTicketSupportedBrand(brandId)) return

        set((state) => ({
          ticketsByBrand: {
            ...state.ticketsByBrand,
            [brandId]: {
              type,
              label,
              createdAt: nowMs,
              dueAt: getNextReturnTicketDueAt(nowMs),
              fulfilledAt: null,
            },
          },
        }))
      },

      fulfillTicket: (brandId, nowMs = Date.now()) => {
        const current = get().ticketsByBrand[brandId]
        if (!current || !isReturnTicketSupportedBrand(brandId)) return

        set((state) => ({
          ticketsByBrand: {
            ...state.ticketsByBrand,
            [brandId]: {
              ...current,
              fulfilledAt: nowMs,
            },
          },
        }))
      },

      clearTicket: (brandId) => {
        const remaining = Object.fromEntries(
          Object.entries(get().ticketsByBrand).filter(([currentBrandId]) => currentBrandId !== brandId),
        ) as Partial<Record<BrandId, ReturnTicket>>

        set({ ticketsByBrand: remaining })
      },

      setTicketDueAt: (brandId, dueAt) => {
        const current = get().ticketsByBrand[brandId]
        if (!current || !isReturnTicketSupportedBrand(brandId)) return

        set((state) => ({
          ticketsByBrand: {
            ...state.ticketsByBrand,
            [brandId]: {
              ...current,
              dueAt,
              fulfilledAt: null,
            },
          },
        }))
      },

      reset: () => {
        set({ ticketsByBrand: EMPTY_TICKETS })
      },
    }),
    {
      name: 'return-ticket-state',
      partialize: (state) => ({ ticketsByBrand: state.ticketsByBrand }),
    },
  ),
)

/** Returns saved Return Ticket for a brand. */
export function useReturnTicketForBrand(brandId: BrandId): ReturnTicket | null {
  return useReturnTicketStore(
    useShallow((state) => {
      const ticket = state.ticketsByBrand[brandId] ?? null
      return ticket?.fulfilledAt === null ? ticket : null
    }),
  )
}

/** Returns stable Return Ticket action set. */
export function useReturnTicketActions() {
  return useReturnTicketStore(
    useShallow((state) => ({
      planTicket: state.planTicket,
      fulfillTicket: state.fulfillTicket,
      clearTicket: state.clearTicket,
      setTicketDueAt: state.setTicketDueAt,
      reset: state.reset,
    })),
  )
}
