import React, { useState, useMemo, useCallback } from 'react'
import { Table, DateRangePicker, FilterSelect, ButtonGroup, Divider, Button, Input } from '@/backoffice/components/ui'
import type { DateRange } from '@/backoffice/components/ui'
import { useBoNavigationStore } from '@/backoffice/stores/boNavigationStore'
import { lotteryDraws, getPrizeBucketsForDraw } from '@/backoffice/data'
import { DrawStatusBadge } from './components/Badges'
import { DrawDetailView } from './DrawDetailView'
import {
  filterLotteryDrawOptions,
  filterLotteryDraws,
  getLotteryDrawOptions,
  getLotteryDrawRows,
  hasLotteryDrawFilters,
  sortLotteryDrawsNewestFirst,
  type LotteryDrawFilters,
} from './lotteryListViewModels'

type DrawsViewMode = 'list' | 'detail'

type DrawsFilters = LotteryDrawFilters & { dateRange: DateRange }

/**
 * Renders the Draws View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const DrawsView: React.FC = () => {
  const setActiveView = useBoNavigationStore((state) => state.setActiveView)
  const [viewMode, setViewMode] = useState<DrawsViewMode>('list')
  const [selectedDrawId, setSelectedDrawId] = useState<number | null>(null)
  const [filters, setFilters] = useState<DrawsFilters>({
    templateName: '',
    status: '',
    dateRange: { start: '', end: '' },
  })

  const handleViewDraw = useCallback((drawId: number) => {
    setSelectedDrawId(drawId)
    setViewMode('detail')
  }, [])

  const handleBack = useCallback(() => {
    setViewMode('list')
    setSelectedDrawId(null)
  }, [])

  const handleViewTemplate = useCallback(() => {
    setActiveView('LotteriesView')
  }, [setActiveView])

  const handleViewPlayer = useCallback(() => {
    setActiveView('LotteryPlayersView')
  }, [setActiveView])

  if (viewMode === 'detail' && selectedDrawId != null) {
    const draw = lotteryDraws.find((d) => d.id === selectedDrawId)
    if (draw) {
      const prizeBuckets = getPrizeBucketsForDraw(selectedDrawId)
      return (
        <DrawDetailView
          draw={draw}
          prizeBuckets={prizeBuckets}
          onBack={handleBack}
          onViewTemplate={handleViewTemplate}
          onViewPlayer={handleViewPlayer}
        />
      )
    }
  }

  return <DrawsListView filters={filters} setFilters={setFilters} onViewDraw={handleViewDraw} />
}

// ============================================================================
// Draws List View (PRD Story 1)
// ============================================================================

interface DrawsListViewProps {
  filters: DrawsFilters
  setFilters: React.Dispatch<React.SetStateAction<DrawsFilters>>
  onViewDraw: (drawId: number) => void
}

const DrawsListView: React.FC<DrawsListViewProps> = ({ filters, setFilters, onViewDraw }) => {
  const [searchInput, setSearchInput] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)

  const handleClear = () => {
    setFilters({
      templateName: '',
      status: '',
      dateRange: { start: '', end: '' },
    })
    setSearchInput('')
  }

  const hasFilters = useMemo(() => {
    return hasLotteryDrawFilters(filters)
  }, [filters])

  const lotteryOptions = useMemo(() => {
    return getLotteryDrawOptions(lotteryDraws)
  }, [])

  const filteredSuggestions = useMemo(() => {
    return filterLotteryDrawOptions(lotteryOptions, searchInput)
  }, [searchInput, lotteryOptions])

  // PRD AC#5: Status filter options - All, Completed, Upcoming
  const statusOptions: { value: string; label: string }[] = [
    { value: 'completed', label: 'Completed' },
    { value: 'upcoming', label: 'Upcoming' },
  ]

  // PRD AC#7: Required columns
  const columns = [
    { key: 'drawNumber', label: 'Draw #', sortable: true, alignment: 'right' as const },
    { key: 'lotteryId', label: 'Lottery ID', sortable: true, alignment: 'right' as const },
    { key: 'lotteryName', label: 'Lottery Name', sortable: true },
    { key: 'drawAt', label: 'Draw Date/Time', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'totalParticipants', label: 'Total Participants', sortable: true, alignment: 'right' as const },
    { key: 'totalWinners', label: 'Total Winners', sortable: true, alignment: 'right' as const },
    { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => {
    return filterLotteryDraws(lotteryDraws, filters)
  }, [filters])

  const sortedData = useMemo(() => {
    return sortLotteryDrawsNewestFirst(filteredData)
  }, [filteredData])

  const data = getLotteryDrawRows(sortedData).map((draw) => ({
    drawNumber: <span className={draw.drawNumberClassName}>{draw.drawNumber}</span>,
    lotteryId: <span className={draw.mutedClassName}>{draw.lotteryId}</span>,
    lotteryName: <span className={draw.mutedClassName}>{draw.lotteryName}</span>,
    drawAt: <span className={draw.mutedClassName}>{draw.drawAt}</span>,
    status: <DrawStatusBadge key={`status-${String(draw.drawId)}`} status={draw.status} />,
    totalParticipants: <span className={draw.mutedClassName}>{draw.totalParticipants}</span>,
    totalWinners: <span className={draw.totalWinnersClassName}>{draw.totalWinners}</span>,
    actions: (
      <Button
        data-testid='draws-view-view-draw'
        key={`action-${String(draw.drawId)}`}
        variant='secondary'
        size='sm'
        onClick={() => {
          onViewDraw(draw.drawId)
        }}
      >
        View
      </Button>
    ),
    _rowClassName: draw.rowClassName,
  }))

  const handleSelectLottery = (name: string) => {
    setFilters({ ...filters, templateName: name })
    setSearchInput(name)
    setShowSuggestions(false)
  }

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        {/* PRD AC#4: Lottery search with autocomplete */}
        <div className='relative w-56'>
          <Input
            label='Lottery'
            value={searchInput}
            onChange={(e) => {
              setSearchInput(e.target.value)
              setShowSuggestions(true)
              if (!e.target.value) {
                setFilters({ ...filters, templateName: '' })
              }
            }}
            onFocus={() => {
              setShowSuggestions(true)
            }}
            onBlur={() =>
              setTimeout(() => {
                setShowSuggestions(false)
              }, 200)
            }
            placeholder='Search by ID, code or name'
          />
          {showSuggestions && filteredSuggestions.length > 0 && (
            <div className='absolute z-50 w-full mt-1 bg-white border border-bo-border-default rounded-md shadow-lg max-h-48 overflow-y-auto'>
              {filteredSuggestions.map((lottery) => (
                <Button
                  key={lottery.id}
                  variant='ghost'
                  className='w-full justify-start text-left text-sm h-auto py-2 px-3 rounded-none'
                  onMouseDown={() => {
                    handleSelectLottery(lottery.name)
                  }}
                >
                  <div className='flex flex-col items-start'>
                    <div className='font-medium text-bo-text-primary'>{lottery.name}</div>
                    <div className='text-xs text-bo-text-muted'>
                      ID: {lottery.id} &bull; {lottery.code}
                    </div>
                  </div>
                </Button>
              ))}
            </div>
          )}
        </div>

        {/* PRD AC#5: Status filter */}
        <FilterSelect
          label='Status'
          value={filters.status}
          onChange={(v) => {
            setFilters({ ...filters, status: v })
          }}
          options={statusOptions}
          placeholder='All'
          className='w-36'
        />

        <Divider orientation='vertical' className='h-10 mx-2' />

        {/* PRD AC#3: Date range filter */}
        <DateRangePicker
          label='Draw Date'
          value={filters.dateRange}
          onChange={(v) => {
            setFilters({ ...filters, dateRange: v })
          }}
          className='w-64'
        />

        <Divider orientation='vertical' className='h-10 mx-2' />

        <ButtonGroup
          alignment='right'
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'primary' },
          ]}
        />
      </div>

      {/* PRD AC#2: Empty state when no filters set */}
      {!hasFilters ? (
        <div className='flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-bo-border-default'>
          <div className='text-bo-text-muted text-center'>
            <p className='text-lg font-medium mb-2'>Use the filters above to search for draws</p>
            <p className='text-sm'>Search by date range, lottery, or status to view draw results</p>
          </div>
        </div>
      ) : data.length === 0 ? (
        /* PRD Test Scenario 6: No results found */
        <div className='flex flex-col items-center justify-center py-16 bg-white rounded-lg border border-bo-border-default'>
          <div className='text-bo-text-muted text-center'>
            <p className='text-lg font-medium'>No draws found matching your criteria</p>
          </div>
        </div>
      ) : (
        /* PRD AC#11: Pagination */
        <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
      )}
    </div>
  )
}
