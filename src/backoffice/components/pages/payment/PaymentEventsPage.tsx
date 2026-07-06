/**
 * Payment Events Page
 * Displays backoffice events/audit log for Payment category.
 */

import React, { useState, useMemo } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_BACKOFFICE_EVENTS } from '@/backoffice/data'
import {
  DEFAULT_PAYMENT_EVENT_FILTERS,
  filterPaymentEvents,
  getPaymentEventRows,
  getPaymentEventStatsByType,
} from './view-models/paymentEventsViewModel'

interface PaymentEventsPageProps {
  view: PaymentFeatureView
}

/**
 * Payment Events feature page
 */
export const PaymentEventsPage: React.FC<PaymentEventsPageProps> = () => {
  return <PaymentEventsListView />
}

// ============================================================================
// Payment Events List View
// ============================================================================

const PaymentEventsListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_PAYMENT_EVENT_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_PAYMENT_EVENT_FILTERS)
  }

  const entityTypeOptions = [
    { value: 'offer_template', label: 'Offer Template' },
    { value: 'provider', label: 'Provider' },
    { value: 'routing_rule', label: 'Routing Rule' },
    { value: 'blacklist', label: 'Blacklist' },
    { value: 'redemption', label: 'Redemption' },
    { value: 'transaction_limit', label: 'Transaction Limit' },
  ]

  const actionOptions = [
    { value: 'create', label: 'Create' },
    { value: 'update', label: 'Update' },
    { value: 'delete', label: 'Delete' },
    { value: 'approve', label: 'Approve' },
    { value: 'reject', label: 'Reject' },
    { value: 'activate', label: 'Activate' },
    { value: 'deactivate', label: 'Deactivate' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'createdAt', label: 'Timestamp', sortable: true },
    { key: 'entityType', label: 'Entity Type', sortable: true, alignment: 'center' as const },
    { key: 'action', label: 'Action', sortable: true, alignment: 'center' as const },
    { key: 'entityId', label: 'Entity ID', sortable: true },
    { key: 'reference', label: 'Reference', sortable: true },
    { key: 'createdBy', label: 'User', sortable: true },
    { key: 'payload', label: 'Payload', sortable: false },
  ]

  const filteredData = useMemo(() => filterPaymentEvents(MOCK_BACKOFFICE_EVENTS, filters), [filters])

  const data = getPaymentEventRows(filteredData).map((event) => ({
    id: event.id,
    createdAt: event.createdAt,
    entityType: <ModelBadge key={`entity-${event.id}`} badge={event.entityType} />,
    action: <ModelBadge key={`action-${event.id}`} badge={event.action} />,
    entityId: event.entityId,
    reference: event.reference,
    createdBy: event.createdBy,
    payload: event.payload ? (
      <span className='text-bo-text-secondary text-sm' title={event.payload.title}>
        {event.payload.preview}
      </span>
    ) : (
      '-'
    ),
  }))

  const statsByType = getPaymentEventStatsByType(MOCK_BACKOFFICE_EVENTS)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Payment Events</h2>
        <p className='text-sm text-bo-text-secondary'>Audit log of all backoffice payment actions</p>
      </div>

      {/* Stats */}
      <div className='grid grid-cols-2 md:grid-cols-5 gap-4'>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{MOCK_BACKOFFICE_EVENTS.length}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Total Events</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{statsByType.offer_template ?? 0}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Offer Templates</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{statsByType.provider ?? 0}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Providers</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{statsByType.redemption ?? 0}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Redemptions</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{statsByType.blacklist ?? 0}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Blacklist</div>
        </div>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Entity Type'
          value={filters.entityType}
          onChange={(v) => {
            setFilters({ ...filters, entityType: v })
          }}
          options={entityTypeOptions}
          placeholder='All Types'
        />
        <FilterSelect
          label='Action'
          value={filters.action}
          onChange={(v) => {
            setFilters({ ...filters, action: v })
          }}
          options={actionOptions}
          placeholder='All Actions'
        />
        <SearchForm
          value={filters.createdBy}
          onChange={(v) => {
            setFilters({ ...filters, createdBy: v })
          }}
          placeholder='Search user...'
          label='User'
        />

        <ButtonGroup
          buttons={[
            { text: 'Clear', icon: 'refresh', variant: 'warning', onClick: handleClear },
            { text: 'Search', icon: 'search', variant: 'solid' },
            { text: 'Export', icon: 'download', variant: 'outline' },
          ]}
        />
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
