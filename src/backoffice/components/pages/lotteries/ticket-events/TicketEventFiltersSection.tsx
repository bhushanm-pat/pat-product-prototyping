import { Button, Divider } from '@/backoffice/components/ui'
import { SectionHeader } from '@/backoffice/components/pages/lotteries/templateFormComponents'
import { MultiSelectModal } from '@/backoffice/components/pages/lotteries/components/MultiSelectModal'
import { mockGames, mockGameTypes, mockSuppliers } from '@/backoffice/data'
import {
  getTicketEventLookupName,
  removeTicketEventFilterCode,
} from '@/backoffice/components/pages/lotteries/ticketEventsHelpers'
import type {
  TicketEvent,
  TicketEventSelectorModal,
  TicketEventSelectorModalSetter,
  TicketEventUpdateHandler,
} from '@/backoffice/components/pages/lotteries/ticket-events/ticketEventPanelModel'

interface TicketEventFiltersSectionProps {
  selectedEvent: TicketEvent
  updateEvent: TicketEventUpdateHandler
  isLocked: boolean
  selectorModal: TicketEventSelectorModal
  setSelectorModal: TicketEventSelectorModalSetter
}

/** Renders wager-trigger game filters and their multi-select selector modals. */
export function TicketEventFiltersSection({
  selectedEvent,
  updateEvent,
  isLocked,
  selectorModal,
  setSelectorModal,
}: TicketEventFiltersSectionProps) {
  return (
    <>
      <Divider variant='info' />
      <SectionHeader title='Game Filters' hint={isLocked ? '🔒 Locked' : 'Leave empty to match all games'} />

      <FilterChipSelector
        label='Game Codes'
        items={selectedEvent.gameCodes}
        lookupList={mockGames}
        chipColor='bg-bo-primary/10 text-bo-primary'
        hoverColor='hover:text-bo-primary/70'
        isLocked={isLocked}
        onRemove={(code) => {
          updateEvent('gameCodes', removeTicketEventFilterCode(selectedEvent.gameCodes, code))
        }}
        onOpenModal={() => {
          setSelectorModal('gameCodes')
        }}
        emptyLabel='All games (no filter)'
      />

      <FilterChipSelector
        label='Suppliers'
        items={selectedEvent.gameSuppliers}
        lookupList={mockSuppliers}
        chipColor='bg-bo-success/10 text-bo-success'
        hoverColor='hover:text-bo-success/70'
        isLocked={isLocked}
        onRemove={(code) => {
          updateEvent('gameSuppliers', removeTicketEventFilterCode(selectedEvent.gameSuppliers, code))
        }}
        onOpenModal={() => {
          setSelectorModal('gameSuppliers')
        }}
        emptyLabel='All suppliers (no filter)'
      />

      <FilterChipSelector
        label='Game Types'
        items={selectedEvent.gameTypes}
        lookupList={mockGameTypes}
        chipColor='bg-bo-primary/10 text-bo-primary'
        hoverColor='hover:text-bo-primary/70'
        isLocked={isLocked}
        onRemove={(code) => {
          updateEvent('gameTypes', removeTicketEventFilterCode(selectedEvent.gameTypes, code))
        }}
        onOpenModal={() => {
          setSelectorModal('gameTypes')
        }}
        emptyLabel='All game types (no filter)'
      />

      <MultiSelectModal
        isOpen={selectorModal === 'gameCodes'}
        onClose={() => {
          setSelectorModal(null)
        }}
        onSave={(selected) => {
          updateEvent('gameCodes', selected)
        }}
        title='Select Games'
        options={mockGames.map((game) => ({ code: game.code, name: game.name }))}
        selected={selectedEvent.gameCodes}
        searchPlaceholder='Search games...'
      />
      <MultiSelectModal
        isOpen={selectorModal === 'gameSuppliers'}
        onClose={() => {
          setSelectorModal(null)
        }}
        onSave={(selected) => {
          updateEvent('gameSuppliers', selected)
        }}
        title='Select Suppliers'
        options={mockSuppliers}
        selected={selectedEvent.gameSuppliers}
        searchPlaceholder='Search suppliers...'
      />
      <MultiSelectModal
        isOpen={selectorModal === 'gameTypes'}
        onClose={() => {
          setSelectorModal(null)
        }}
        onSave={(selected) => {
          updateEvent('gameTypes', selected)
        }}
        title='Select Game Types'
        options={mockGameTypes}
        selected={selectedEvent.gameTypes}
        searchPlaceholder='Search game types...'
      />
    </>
  )
}

interface FilterChipSelectorProps {
  label: string
  items: string[]
  lookupList: { code: string; name: string }[]
  chipColor: string
  hoverColor: string
  isLocked: boolean
  onRemove: (code: string) => void
  onOpenModal: () => void
  emptyLabel: string
}

function FilterChipSelector({
  label,
  items,
  lookupList,
  chipColor,
  hoverColor,
  isLocked,
  onRemove,
  onOpenModal,
  emptyLabel,
}: FilterChipSelectorProps) {
  return (
    <div className='flex flex-col gap-2'>
      <label className='text-sm font-medium text-bo-text-secondary'>{label}</label>
      <div className='flex items-start gap-2'>
        <div className='flex-1 min-h-[38px] p-2 bg-bo-surface-secondary border border-bo-border rounded-md'>
          {items.length ? (
            <div className='flex flex-wrap gap-1'>
              {items.map((code) => {
                return (
                  <span
                    key={code}
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium ${chipColor}`}
                  >
                    {getTicketEventLookupName(lookupList, code)}
                    {!isLocked && (
                      <Button
                        data-testid='ticket-events-tab-panel-remove'
                        variant='ghost'
                        size='icon'
                        onClick={() => {
                          onRemove(code)
                        }}
                        className={`${hoverColor} h-auto w-auto p-0`}
                      >
                        ×
                      </Button>
                    )}
                  </span>
                )
              })}
            </div>
          ) : (
            <span className='text-sm text-bo-text-muted'>{emptyLabel}</span>
          )}
        </div>
        <Button
          data-testid='ticket-events-tab-panel-open-modal'
          variant='secondary'
          size='sm'
          onClick={onOpenModal}
          disabled={isLocked}
        >
          Select...
        </Button>
      </div>
    </div>
  )
}
