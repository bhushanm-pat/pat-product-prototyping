import type { ReactNode } from 'react'
import { Button } from '@/backoffice/components/ui'
import { SectionHeader } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import { getTicketEventListRow } from '@/backoffice/components/pages/lotteries/ticketEventsHelpers'
import type { TicketEvent } from '@/backoffice/components/pages/lotteries/ticket-events/ticketEventPanelModel'

interface TicketEventListSectionProps {
  isLocked: boolean
  events: TicketEvent[]
  selectedEventIndex: number | null
  onAddEvent: () => void
  onRemoveEvent: () => void
  onSelectEvent: (index: number) => void
  children: ReactNode
}

/** Renders the ticket event header, list controls, selectable rows, and empty state. */
export function TicketEventListSection({
  isLocked,
  events,
  selectedEventIndex,
  onAddEvent,
  onRemoveEvent,
  onSelectEvent,
  children,
}: TicketEventListSectionProps) {
  return (
    <>
      {isLocked && (
        <div className='bg-bo-amber-500/10 border border-bo-amber-500/20 rounded-lg p-3'>
          <div className='flex items-center gap-2 text-bo-amber-500'>
            <span>🔒</span>
            <span className='text-sm font-medium'>Ticket events are locked and cannot be modified.</span>
          </div>
        </div>
      )}
      <SectionHeader
        title='Ticket Earning Events'
        hint={
          isLocked
            ? '🔒 Events are locked'
            : 'Events define how users earn lottery tickets. Multiple events can stack (additive).'
        }
      />

      <div className='flex gap-6'>
        <div className='w-64 flex-shrink-0 border-r border-bo-border-default pr-4'>
          <div className='flex items-center justify-between mb-4'>
            <Button
              data-testid='ticket-events-tab-panel-add-event'
              variant='success'
              size='sm'
              onClick={onAddEvent}
              disabled={isLocked}
            >
              + Add
            </Button>
            <Button
              data-testid='ticket-events-tab-panel-remove-event'
              variant='secondary'
              size='sm'
              onClick={onRemoveEvent}
              disabled={isLocked || events.length === 0 || selectedEventIndex === null}
            >
              Remove
            </Button>
          </div>

          <div className='flex flex-col gap-1 max-h-64 overflow-y-auto'>
            {events.map((event, index) => {
              const row = getTicketEventListRow(event)

              return (
                <Button
                  data-testid='ticket-events-tab-panel-selected-event-index'
                  key={event.id}
                  variant='ghost'
                  onClick={() => {
                    onSelectEvent(index)
                  }}
                  className={`text-left px-3 py-2 text-sm rounded transition-colors ${
                    selectedEventIndex === index
                      ? 'bg-bo-blue-100 text-bo-blue-700 font-medium'
                      : 'hover:bg-bo-gray-100 text-bo-text-primary'
                  } ${row.isInactive ? 'opacity-50' : ''}`}
                >
                  <div className='flex items-center gap-2'>
                    <span>{row.name}</span>
                    {row.inactiveLabel && <span className='text-xs text-bo-text-muted'>{row.inactiveLabel}</span>}
                  </div>
                  <div className='text-xs text-bo-text-secondary'>
                    {row.typeLabel} · {row.unitLabel}
                  </div>
                </Button>
              )
            })}
          </div>

          {events.length === 0 && <p className='text-bo-text-secondary text-sm'>No events. Click Add to create one.</p>}
        </div>

        <div className='flex-1'>{children}</div>
      </div>
    </>
  )
}
