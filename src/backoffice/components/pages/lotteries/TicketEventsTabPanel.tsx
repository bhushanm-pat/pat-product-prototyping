import React, { useState } from 'react'
import { TabPanel } from '@/backoffice/components/pages/shared/TabPanel'
import { createEmptyTicketEarningEvent } from '@/backoffice/data/games/lotteryTypes'
import type { TemplateFormData, FormTab } from './templateFormHelpers'
import { TicketEventCalculatorSection } from './ticket-events/TicketEventCalculatorSection'
import { TicketEventFormSection } from './ticket-events/TicketEventFormSection'
import { TicketEventListSection } from './ticket-events/TicketEventListSection'
import type { TicketEventSelectorModal } from './ticket-events/ticketEventPanelModel'
import {
  getActiveTicketEventRows,
  getSelectedTicketEvent,
  removeTicketEventAt,
  updateTicketEventAt,
} from './ticketEventsHelpers'

interface TicketEventsTabPanelProps {
  activeTab: FormTab
  formData: TemplateFormData
  setFormData: React.Dispatch<React.SetStateAction<TemplateFormData>>
  isLocked: boolean
}

/**
 * Tab panel for managing ticket earning events (Story 5).
 *
 * Includes the event list, event detail form, game filter selectors,
 * multi-select modals, and the test calculator.
 */
export const TicketEventsTabPanel: React.FC<TicketEventsTabPanelProps> = ({
  activeTab,
  formData,
  setFormData,
  isLocked,
}) => {
  const [selectedEventIndex, setSelectedEventIndex] = useState<number | null>(null)
  const [selectorModal, setSelectorModal] = useState<TicketEventSelectorModal>(null)

  const selectedEvent = getSelectedTicketEvent(formData.ticketEarningEvents, selectedEventIndex)
  const activeEventRows = getActiveTicketEventRows(formData.ticketEarningEvents)

  const handleAddEvent = () => {
    const newEvent = createEmptyTicketEarningEvent()
    setFormData((prev) => ({
      ...prev,
      ticketEarningEvents: [...prev.ticketEarningEvents, newEvent],
    }))
    setSelectedEventIndex(formData.ticketEarningEvents.length)
  }

  const handleRemoveEvent = () => {
    if (selectedEventIndex === null) return
    setFormData((prev) => ({
      ...prev,
      ticketEarningEvents: removeTicketEventAt(prev.ticketEarningEvents, selectedEventIndex),
    }))
    setSelectedEventIndex(null)
  }

  const updateEvent = <K extends keyof TemplateFormData['ticketEarningEvents'][number]>(
    field: K,
    value: TemplateFormData['ticketEarningEvents'][number][K],
  ) => {
    if (selectedEventIndex === null) return
    setFormData((prev) => ({
      ...prev,
      ticketEarningEvents: updateTicketEventAt(prev.ticketEarningEvents, selectedEventIndex, field, value),
    }))
  }

  return (
    <TabPanel id='events' activeId={activeTab}>
      <div className='p-6 flex flex-col gap-6'>
        <TicketEventListSection
          isLocked={isLocked}
          events={formData.ticketEarningEvents}
          selectedEventIndex={selectedEventIndex}
          onAddEvent={handleAddEvent}
          onRemoveEvent={handleRemoveEvent}
          onSelectEvent={setSelectedEventIndex}
        >
          <TicketEventFormSection
            selectedEvent={selectedEvent}
            updateEvent={updateEvent}
            isLocked={isLocked}
            selectorModal={selectorModal}
            setSelectorModal={setSelectorModal}
          />
        </TicketEventListSection>

        <TicketEventCalculatorSection activeEventRows={activeEventRows} />
      </div>
    </TabPanel>
  )
}
