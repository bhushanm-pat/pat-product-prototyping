import type { Dispatch, SetStateAction } from 'react'
import type { TemplateFormData } from '@/backoffice/components/pages/lotteries/templateFormHelpers'

/** Ticket earning event shape edited by the ticket events tab panel. */
export type TicketEvent = TemplateFormData['ticketEarningEvents'][number]

/** Active ticket-event selector modal identifier, or null when all selectors are closed. */
export type TicketEventSelectorModal = 'gameCodes' | 'gameSuppliers' | 'gameTypes' | null

/** Field update callback owned by the ticket events tab panel shell. */
export type TicketEventUpdateHandler = <K extends keyof TicketEvent>(field: K, value: TicketEvent[K]) => void

/** React state setter for the active ticket-event selector modal. */
export type TicketEventSelectorModalSetter = Dispatch<SetStateAction<TicketEventSelectorModal>>
