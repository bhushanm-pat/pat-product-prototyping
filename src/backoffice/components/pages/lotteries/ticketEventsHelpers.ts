import type { TicketEarningEvent } from '@/backoffice/data/games/lotteryTypes'
import type { SelectOption } from './templateFormHelpers'

export interface TicketEventListRow {
  name: string
  inactiveLabel: string | null
  typeLabel: string
  unitLabel: string
  isInactive: boolean
}

export interface ActiveTicketEventRow {
  id: number
  label: string
  filterSummary: string
}

export interface TicketEventLookupOption {
  code: string
  name: string
}

/**
 * Select options for lottery ticket earning event type.
 */
export const TICKET_EVENT_TYPE_OPTIONS: SelectOption[] = [
  { value: 'wager_trigger', label: 'Wager Trigger' },
  { value: 'purchase_trigger', label: 'Purchase Trigger' },
]

/**
 * Returns the selected ticket event or null when the index is unset/stale.
 */
export function getSelectedTicketEvent(
  events: readonly TicketEarningEvent[],
  selectedIndex: number | null,
): TicketEarningEvent | null {
  if (selectedIndex === null) return null
  return events[selectedIndex] ?? null
}

/**
 * Removes a ticket event by list index.
 */
export function removeTicketEventAt(events: readonly TicketEarningEvent[], index: number): TicketEarningEvent[] {
  return events.filter((_, eventIndex) => eventIndex !== index)
}

/**
 * Updates a ticket event field by list index.
 */
export function updateTicketEventAt<K extends keyof TicketEarningEvent>(
  events: readonly TicketEarningEvent[],
  index: number,
  field: K,
  value: TicketEarningEvent[K],
): TicketEarningEvent[] {
  return events.map((event, eventIndex) => (eventIndex === index ? { ...event, [field]: value } : event))
}

/**
 * Builds display labels for the ticket event selector list.
 */
export function getTicketEventListRow(event: TicketEarningEvent): TicketEventListRow {
  return {
    name: event.name || 'New Event',
    inactiveLabel: event.active ? null : '(Inactive)',
    typeLabel: event.type === 'wager_trigger' ? 'Wager' : 'Purchase',
    unitLabel: `${String(event.ticketsPerUnit)}/unit`,
    isInactive: !event.active,
  }
}

function getWagerFilterSummary(event: TicketEarningEvent): string {
  if (event.type !== 'wager_trigger') return ''

  const parts: string[] = []
  if (event.gameCodes.length) parts.push(` (Games: ${event.gameCodes.join(', ')})`)
  if (event.gameSuppliers.length) parts.push(` (Suppliers: ${event.gameSuppliers.join(', ')})`)
  if (event.gameTypes.length) parts.push(` (Types: ${event.gameTypes.join(', ')})`)
  return parts.join('')
}

/**
 * Builds calculator rows for active ticket events.
 */
export function getActiveTicketEventRows(events: readonly TicketEarningEvent[]): ActiveTicketEventRow[] {
  return events
    .filter((event) => event.active)
    .map((event) => ({
      id: event.id,
      label: `${event.name || 'Unnamed'}: ${String(event.ticketsPerUnit)} tickets/unit`,
      filterSummary: getWagerFilterSummary(event),
    }))
}

/**
 * Removes one selected filter code from a ticket event filter field.
 */
export function removeTicketEventFilterCode(items: readonly string[], code: string): string[] {
  return items.filter((item) => item !== code)
}

/**
 * Resolves a stored code to its lookup display name.
 */
export function getTicketEventLookupName(lookupList: readonly TicketEventLookupOption[], code: string): string {
  return lookupList.find((item) => item.code === code)?.name ?? code
}
