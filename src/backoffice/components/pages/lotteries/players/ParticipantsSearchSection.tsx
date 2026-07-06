import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'

import { ButtonGroup, DateRangePicker, Input, Table, Button, type DateRange } from '@/backoffice/components/ui'
import { lotteryPlayers, participantLotteryAssignments } from '@/backoffice/data'
import {
  filterParticipantSummaries,
  getParticipantSearchModel,
  getParticipantSummaryRows,
  type ParticipantSearchFilters,
} from '@/backoffice/components/pages/lotteries/lotteryParticipantViewModels'

export type SearchFilters = ParticipantSearchFilters & { dateRange: DateRange }

interface ParticipantsSearchSectionProps {
  filters: SearchFilters
  setFilters: Dispatch<SetStateAction<SearchFilters>>
  hasSearched: boolean
  setHasSearched: Dispatch<SetStateAction<boolean>>
  onViewParticipant: (accountId: string) => void
}

/**
 * Renders participant search controls, validation, and participant result rows.
 *
 * @returns JSX for the backoffice participant search section.
 */
export function ParticipantsSearchSection({
  filters,
  setFilters,
  hasSearched,
  setHasSearched,
  onViewParticipant,
}: ParticipantsSearchSectionProps) {
  const [validationError, setValidationError] = useState<string | null>(null)

  const handleClear = () => {
    setFilters({
      accountId: '',
      lotteryId: '',
      lotteryCode: '',
      dateRange: { start: '', end: '' },
    })
    setHasSearched(false)
    setValidationError(null)
  }

  const handleSearch = () => {
    const hasFilter =
      filters.accountId.trim() !== '' ||
      filters.lotteryId.trim() !== '' ||
      filters.lotteryCode.trim() !== '' ||
      filters.dateRange.start !== '' ||
      filters.dateRange.end !== ''

    if (!hasFilter) {
      setValidationError('Please enter at least one search criterion')
      return
    }

    setValidationError(null)
    setHasSearched(true)
  }

  const participantSearchModel = useMemo(
    () => getParticipantSearchModel(lotteryPlayers, participantLotteryAssignments),
    [],
  )

  const filteredParticipants = useMemo(() => {
    if (!hasSearched) return []

    return filterParticipantSummaries(participantSearchModel, filters)
  }, [hasSearched, filters, participantSearchModel])

  const columns = [
    { key: 'accountId', label: 'Account ID', sortable: true },
    { key: 'drawsParticipated', label: 'Draws Participated', sortable: true, alignment: 'right' as const },
    { key: 'lotteriesAssigned', label: 'Lotteries Assigned', sortable: true, alignment: 'right' as const },
    { key: 'drawsWon', label: 'Draws Won', sortable: true, alignment: 'right' as const },
    { key: 'lastTicketEarned', label: 'Last Ticket Earned', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' as const },
  ]

  const tableData = getParticipantSummaryRows(filteredParticipants).map((participant) => ({
    accountId: participant.accountId,
    drawsParticipated: participant.drawsParticipated,
    lotteriesAssigned: participant.lotteriesAssigned,
    drawsWon: participant.drawsWon,
    lastTicketEarned: participant.lastTicketEarned,
    actions: (
      <Button
        data-testid='players-view-view-participant'
        key={`action-${participant.accountId}`}
        variant='secondary'
        size='sm'
        onClick={() => {
          onViewParticipant(participant.accountId)
        }}
      >
        View
      </Button>
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      {/* Search Controls */}
      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <Input
          label='Account ID'
          value={filters.accountId}
          onChange={(e) => {
            setFilters({ ...filters, accountId: e.target.value })
          }}
          placeholder='Enter account ID'
          className='w-40'
        />
        <Input
          label='Lottery ID'
          value={filters.lotteryId}
          onChange={(e) => {
            setFilters({ ...filters, lotteryId: e.target.value })
          }}
          placeholder='Enter lottery ID'
          className='w-32'
        />
        <Input
          label='Lottery Code'
          value={filters.lotteryCode}
          onChange={(e) => {
            setFilters({ ...filters, lotteryCode: e.target.value })
          }}
          placeholder='Enter lottery code'
          className='w-48'
        />
        <DateRangePicker
          label='Time Period'
          value={filters.dateRange}
          onChange={(v) => {
            setFilters({ ...filters, dateRange: v })
          }}
          className='w-64'
        />
        <ButtonGroup
          alignment='right'
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'primary', onClick: handleSearch },
          ]}
        />
      </div>

      {/* Validation Error */}
      {validationError && (
        <div className='p-3 bg-bo-error/10 border border-bo-error/20 rounded-md text-bo-error text-sm'>
          {validationError}
        </div>
      )}

      {/* Results or Empty State */}
      {!hasSearched ? (
        <div className='flex flex-col items-center justify-center py-16 text-bo-text-muted bg-bo-gray-50/50 rounded-lg border border-dashed border-bo-border-default'>
          <p className='text-lg font-medium'>Enter search criteria to find participants</p>
          <p className='mt-2 text-sm'>Search by Account ID, Lottery ID, Lottery Code, or Time Period</p>
        </div>
      ) : filteredParticipants.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-16 text-bo-text-muted bg-bo-gray-50/50 rounded-lg border border-dashed border-bo-border-default'>
          <p className='text-lg font-medium'>No participants found matching your criteria</p>
        </div>
      ) : (
        <Table columns={columns} data={tableData} pageSize={10} onRefresh={() => {}} />
      )}
    </div>
  )
}
