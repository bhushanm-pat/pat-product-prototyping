import React, { useState, useMemo } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge, Checkbox, Button } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_REDEMPTION_REQUESTS } from '@/backoffice/data'
import {
  DEFAULT_ACH_PROVIDER_FILTERS,
  filterAchProviderRequests,
  getAchProviderRequestRows,
  getAchProviderSummary,
} from './view-models/reprocessRedeemsViewModel'

interface ReprocessRedeemsPageProps {
  view: PaymentFeatureView
}

/**
 * Renders the Reprocess Redeems Page mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ReprocessRedeemsPage: React.FC<ReprocessRedeemsPageProps> = ({ view }) => {
  switch (view) {
    case 'UpdateACHProviderView':
      return <UpdateACHProviderView />
    default:
      return <UpdateACHProviderView />
  }
}

const UpdateACHProviderView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_ACH_PROVIDER_FILTERS)
  const [selectedIds, setSelectedIds] = useState<Set<number>>(() => new Set())
  const [newProvider, setNewProvider] = useState('')

  const handleClear = () => {
    setFilters(DEFAULT_ACH_PROVIDER_FILTERS)
  }

  const statusOptions = [
    { value: 'failed', label: 'Failed' },
    { value: 'rejected', label: 'Rejected' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const providerOptions = [
    { value: 'trustly_ach', label: 'Trustly ACH' },
    { value: 'paypal_direct', label: 'PayPal' },
    { value: 'skrill_wallet', label: 'Skrill' },
  ]

  const newProviderOptions = [
    { value: 'trustly_ach', label: 'Trustly ACH' },
    { value: 'paypal_direct', label: 'PayPal Direct' },
    { value: 'skrill_wallet', label: 'Skrill Wallet' },
    { value: 'ach_direct', label: 'ACH Direct' },
  ]

  const columns = [
    { key: 'select', label: '', sortable: false, alignment: 'center' as const },
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'accountId', label: 'Account', sortable: true },
    { key: 'fullName', label: 'Name', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, alignment: 'right' as const },
    { key: 'provider', label: 'Current Provider', sortable: true },
    { key: 'status', label: 'Status', sortable: true, alignment: 'center' as const },
    { key: 'createdAt', label: 'Created', sortable: true },
  ]

  const filteredData = useMemo(() => filterAchProviderRequests(MOCK_REDEMPTION_REQUESTS, filters), [filters])

  const toggleSelect = (id: number) => {
    const newSelected = new Set(selectedIds)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedIds(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedIds.size === filteredData.length) {
      setSelectedIds(new Set())
    } else {
      setSelectedIds(new Set(filteredData.map((r) => r.id)))
    }
  }

  const handleReprocess = () => {
    if (selectedIds.size === 0) {
      alert('Please select at least one redemption to reprocess')
      return
    }
    if (!newProvider) {
      alert('Please select a new provider')
      return
    }
    alert(`Reprocessing ${String(selectedIds.size)} redemption(s) with ${newProvider}`)
  }

  const data = getAchProviderRequestRows(filteredData).map((req) => ({
    select: (
      <Checkbox
        checked={selectedIds.has(req.id)}
        onChange={() => {
          toggleSelect(req.id)
        }}
      />
    ),
    id: req.idLabel,
    accountId: req.accountId,
    fullName: req.fullName,
    amount: req.amount,
    provider: req.provider,
    status: <ModelBadge key={`status-${String(req.id)}`} badge={req.status} />,
    createdAt: req.createdAt,
  }))

  const summary = getAchProviderSummary(MOCK_REDEMPTION_REQUESTS)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Update ACH Provider</h2>
        <p className='text-sm text-bo-text-secondary'>
          Reprocess failed or rejected redemptions with a different ACH provider
        </p>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-danger'>{summary.failedCount}</div>
          <div className='text-sm text-bo-text-secondary'>Failed</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-warning'>{summary.rejectedCount}</div>
          <div className='text-sm text-bo-text-secondary'>Rejected</div>
        </div>
        <div className='flex flex-col p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-2xl font-bold text-bo-blue-600'>{selectedIds.size}</div>
          <div className='text-sm text-bo-text-secondary'>Selected</div>
        </div>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Status'
          value={filters.status}
          onChange={(v) => {
            setFilters({ ...filters, status: v })
          }}
          options={statusOptions}
          placeholder='All Statuses'
          className='w-40'
        />
        <FilterSelect
          label='Current Provider'
          value={filters.provider}
          onChange={(v) => {
            setFilters({ ...filters, provider: v })
          }}
          options={providerOptions}
          placeholder='All Providers'
          className='w-48'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Search account or name...'
          label='Search'
          className='w-64'
        />

        <div className='ml-auto'>
          <ButtonGroup
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
            ]}
          />
        </div>
      </div>

      <div className='flex flex-wrap items-center justify-between gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <div className='flex items-center gap-4'>
          <Button data-testid='reprocess-redeems-page-toggle-select-all' variant='secondary' onClick={toggleSelectAll}>
            {selectedIds.size === filteredData.length ? 'Deselect All' : 'Select All'}
          </Button>
          <span className='text-sm text-bo-text-secondary'>
            {selectedIds.size} of {filteredData.length} selected
          </span>
        </div>
        <div className='flex items-center gap-4'>
          <FilterSelect
            label='New Provider'
            value={newProvider}
            onChange={setNewProvider}
            options={newProviderOptions}
            placeholder='Select new provider...'
            className='w-64'
          />
          <Button
            data-testid='reprocess-redeems-page-reprocess'
            variant='success'
            onClick={handleReprocess}
            disabled={selectedIds.size === 0 || !newProvider}
          >
            Reprocess Selected ({selectedIds.size})
          </Button>
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
