import React, { useMemo } from 'react'
import { Table, SearchForm, FilterSelect, ButtonGroup, Divider, Button } from '@/backoffice/components/ui'
import { lotteries } from '@/backoffice/data'
import { LotteryStatusBadge, TypeBadge, TestModeBadge } from './components/Badges'
import type { TemplatesFilters, LotteryTemplate } from './templateFormHelpers'
import { filterLotteryTemplates, getLotteryTemplateRows } from './lotteryListViewModels'

// ============================================================================
// Templates List View Component (Story 1)
// ============================================================================

export interface TemplatesListViewProps {
  filters: TemplatesFilters
  setFilters: React.Dispatch<React.SetStateAction<TemplatesFilters>>
  onViewTemplate: (templateId: number) => void
  onEditTemplate: (template: LotteryTemplate) => void
  onDuplicateTemplate: (template: LotteryTemplate) => void
  onAddTemplate: () => void
}

/**
 * Renders the Templates List View mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const TemplatesListView: React.FC<TemplatesListViewProps> = ({
  filters,
  setFilters,
  onEditTemplate,
  onDuplicateTemplate,
  onAddTemplate,
}) => {
  const handleClear = () => {
    setFilters({
      searchTerm: '',
      type: '',
      status: '',
    })
  }

  const typeOptions = [
    { value: 'one_time', label: 'One-time' },
    { value: 'repeating', label: 'Repeating' },
  ]

  // Status options per PRD Story 1 (AC#5)
  const statusOptions = [
    { value: 'draft', label: 'Draft' },
    { value: 'active', label: 'Active' },
    { value: 'ended', label: 'Ended' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  // Columns per PRD Story 1 (AC#2)
  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'name', label: 'Name', sortable: true },
    { key: 'type', label: 'Type', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'testMode', label: 'Test Mode', sortable: true, alignment: 'center' as const },
    { key: 'startAt', label: 'Start', sortable: true },
    { key: 'endAt', label: 'End', sortable: true },
    { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => {
    return filterLotteryTemplates(lotteries, filters)
  }, [filters])

  const data = getLotteryTemplateRows(filteredData).map((lottery) => ({
    id: <span className='font-mono text-bo-text-secondary'>{lottery.id}</span>,
    code: <span className='font-mono text-xs text-bo-text-muted'>{lottery.code}</span>,
    name: (
      <div className='flex flex-col gap-0.5'>
        <span className='font-medium text-bo-text-primary'>
          {lottery.displayName}
          {lottery.isLocked && (
            <span className='ml-2 text-bo-amber-500' title='Lottery is locked (active with participants)'>
              🔒
            </span>
          )}
        </span>
      </div>
    ),
    type: <TypeBadge key={`type-${lottery.id}`} type={lottery.type} />,
    // Per PRD AC#6: Status badges with testMode indicator
    status: <LotteryStatusBadge key={`status-${lottery.id}`} status={lottery.status} testMode={lottery.testMode} />,
    // Per PRD AC#2: Test Mode column (Yes/No)
    testMode: <TestModeBadge key={`testmode-${lottery.id}`} testMode={lottery.testMode} />,
    startAt: lottery.startAt,
    endAt: lottery.endAt,
    // Per PRD AC#7: Quick actions - Duplicate (always), Edit (if not terminal)
    actions: (
      <div key={`actions-${lottery.id}`} className='flex items-center justify-center gap-1'>
        <Button
          data-testid='templates-list-view-duplicate-template'
          variant='secondary'
          size='sm'
          onClick={() => {
            const selectedLottery = filteredData.find((candidate) => candidate.id === lottery.templateId)
            if (selectedLottery) onDuplicateTemplate(selectedLottery)
          }}
        >
          Duplicate
        </Button>
        <Button
          data-testid='templates-list-view-edit-template'
          variant='primary'
          size='sm'
          onClick={() => {
            const selectedLottery = filteredData.find((candidate) => candidate.id === lottery.templateId)
            if (selectedLottery) onEditTemplate(selectedLottery)
          }}
          disabled={lottery.isTerminalState}
          title={lottery.isTerminalState ? 'Cannot edit terminated lottery' : undefined}
        >
          Edit
        </Button>
      </div>
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <SearchForm
          value={filters.searchTerm}
          onChange={(v) => {
            setFilters({ ...filters, searchTerm: v })
          }}
          placeholder='Search by name or code'
          label='Search'
          className='w-64'
        />
        <FilterSelect
          label='Type'
          value={filters.type}
          onChange={(v) => {
            setFilters({ ...filters, type: v })
          }}
          options={typeOptions}
          placeholder='Select type'
          className='w-40'
        />
        <FilterSelect
          label='Status'
          value={filters.status}
          onChange={(v) => {
            setFilters({ ...filters, status: v })
          }}
          options={statusOptions}
          placeholder='Select status'
          className='w-40'
        />

        <Divider orientation='vertical' className='h-10 mx-2' />

        <ButtonGroup
          alignment='right'
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'primary' },
          ]}
        />

        {/* Per PRD AC#8: "Create Lottery" button */}
        <div className='ml-auto'>
          <Button data-testid='templates-list-view-add-template' variant='success' onClick={onAddTemplate}>
            + Create Lottery
          </Button>
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
