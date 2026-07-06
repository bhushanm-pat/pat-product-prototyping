import React, { useState, useMemo } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_BLACKLIST_ENTRIES } from '@/backoffice/data'
import {
  DEFAULT_BLACKLIST_FILTERS,
  filterBlacklistEntries,
  getBlacklistRows,
  getBlacklistSummary,
} from './view-models/blacklistViewModel'

interface BlacklistPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Blacklist Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BlacklistPage: React.FC<BlacklistPageProps> = () => {
  return <BlacklistListView />
}

const BlacklistListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_BLACKLIST_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_BLACKLIST_FILTERS)
  }

  const typeOptions = [
    { value: 'email', label: 'Email' },
    { value: 'ip', label: 'IP Address' },
    { value: 'card', label: 'Card' },
    { value: 'device', label: 'Device' },
    { value: 'account', label: 'Account' },
  ]

  const activeOptions = [
    { value: 'true', label: 'Blocked' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'type', label: 'Type', sortable: true, alignment: 'center' as const },
    { key: 'value', label: 'Value', sortable: true },
    { key: 'reason', label: 'Reason', sortable: true },
    { key: 'active', label: 'Status', sortable: true, alignment: 'center' as const },
    { key: 'brandId', label: 'Brand', sortable: true, alignment: 'center' as const },
    { key: 'createdBy', label: 'Created By', sortable: true },
    { key: 'createdAt', label: 'Created', sortable: true },
  ]

  const filteredData = useMemo(() => filterBlacklistEntries(MOCK_BLACKLIST_ENTRIES, filters), [filters])

  const data = getBlacklistRows(filteredData).map((entry) => ({
    id: entry.id,
    type: <ModelBadge key={`type-${entry.id}`} badge={entry.type} />,
    value: entry.value,
    reason: entry.reason,
    active: <ModelBadge key={`active-${entry.id}`} badge={entry.active} />,
    brandId: entry.brandId,
    createdBy: entry.createdBy,
    createdAt: entry.createdAt,
  }))

  const summary = getBlacklistSummary(MOCK_BLACKLIST_ENTRIES)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Blacklist</h2>
        <p className='text-sm text-bo-text-secondary'>Manage blocked emails, IPs, cards, devices, and accounts</p>
      </div>

      <div className='grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4'>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-danger'>{summary.totalActive}</div>
          <div className='text-sm text-bo-text-secondary'>Active Blocks</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.byType.email ?? 0}</div>
          <div className='text-sm text-bo-text-secondary'>Emails</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.byType.ip ?? 0}</div>
          <div className='text-sm text-bo-text-secondary'>IPs</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.byType.card ?? 0}</div>
          <div className='text-sm text-bo-text-secondary'>Cards</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.byType.device ?? 0}</div>
          <div className='text-sm text-bo-text-secondary'>Devices</div>
        </div>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Type'
          value={filters.type}
          onChange={(v) => {
            setFilters({ ...filters, type: v })
          }}
          options={typeOptions}
          placeholder='All Types'
          className='w-40'
        />
        <FilterSelect
          label='Status'
          value={filters.active}
          onChange={(v) => {
            setFilters({ ...filters, active: v })
          }}
          options={activeOptions}
          placeholder='All Statuses'
          className='w-40'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Search value or reason...'
          label='Search'
          className='w-64'
        />

        <div className='ml-auto'>
          <ButtonGroup
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
              { text: 'Add Entry', icon: 'plus', variant: 'secondary' },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
