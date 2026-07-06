import { Checkbox, Input, NumberInput, Select } from '@/backoffice/components/ui'
import type { TicketEventType } from '@/backoffice/data/games/lotteryTypes'
import { TICKET_EVENT_TYPE_OPTIONS } from '@/backoffice/components/pages/lotteries/ticketEventsHelpers'
import { TicketEventFiltersSection } from '@/backoffice/components/pages/lotteries/ticket-events/TicketEventFiltersSection'
import type {
  TicketEvent,
  TicketEventSelectorModal,
  TicketEventSelectorModalSetter,
  TicketEventUpdateHandler,
} from '@/backoffice/components/pages/lotteries/ticket-events/ticketEventPanelModel'

interface TicketEventFormSectionProps {
  selectedEvent: TicketEvent | null
  updateEvent: TicketEventUpdateHandler
  isLocked: boolean
  selectorModal: TicketEventSelectorModal
  setSelectorModal: TicketEventSelectorModalSetter
}

/** Renders the selected ticket event details form and wager-trigger filters. */
export function TicketEventFormSection({
  selectedEvent,
  updateEvent,
  isLocked,
  selectorModal,
  setSelectorModal,
}: TicketEventFormSectionProps) {
  if (!selectedEvent) {
    return (
      <div className='flex items-center justify-center h-48 text-bo-text-secondary'>
        Select an event from the list or add a new one
      </div>
    )
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <Input
          label='Event Name *'
          value={selectedEvent.name}
          onChange={(event) => {
            updateEvent('name', event.target.value)
          }}
          placeholder='e.g., Slots Wager Bonus'
          disabled={isLocked}
        />
        <Select
          label='Event Type *'
          value={selectedEvent.type}
          onChange={(value) => {
            updateEvent('type', value as TicketEventType)
          }}
          options={TICKET_EVENT_TYPE_OPTIONS}
          disabled={isLocked}
        />
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
        <NumberInput
          label='Tickets Per Unit *'
          value={selectedEvent.ticketsPerUnit}
          onChange={(value) => {
            updateEvent('ticketsPerUnit', typeof value === 'number' ? value : 0)
          }}
          min={0.0000000001}
          step={0.001}
          hint='Tickets earned per unit wagered/purchased'
          disabled={isLocked}
        />
        <div className='flex items-center'>
          <Checkbox
            label='Active'
            checked={selectedEvent.active}
            onChange={(checked) => {
              updateEvent('active', checked)
            }}
            id='event-active'
            disabled={isLocked}
          />
        </div>
      </div>

      {selectedEvent.type === 'wager_trigger' && (
        <TicketEventFiltersSection
          selectedEvent={selectedEvent}
          updateEvent={updateEvent}
          isLocked={isLocked}
          selectorModal={selectorModal}
          setSelectorModal={setSelectorModal}
        />
      )}
    </div>
  )
}
