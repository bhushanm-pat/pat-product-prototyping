/**
 * Purchase Orders Page
 * Displays purchase order/payment order data from the Payment category.
 */

import React, { useState, useMemo } from 'react'
import { Table, FilterSelect, ButtonGroup, SearchForm, ModelBadge } from '@/backoffice/components/ui'
import type { PaymentFeatureView } from '@/backoffice/stores/boPaymentNavigationStore'
import { MOCK_PURCHASE_ORDERS } from '@/backoffice/data'
import {
  DEFAULT_PURCHASE_ORDER_FILTERS,
  filterPurchaseOrders,
  getPurchaseOrderRows,
  getPurchaseOrderSummary,
} from './view-models/purchaseOrdersViewModel'

interface PurchaseOrdersPageProps {
  view: PaymentFeatureView
}

/**
 * Purchase Orders feature page
 */
export const PurchaseOrdersPage: React.FC<PurchaseOrdersPageProps> = () => {
  return <PurchaseOrdersListView />
}

// ============================================================================
// Purchase Orders List View
// ============================================================================

const PurchaseOrdersListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_PURCHASE_ORDER_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_PURCHASE_ORDER_FILTERS)
  }

  const statusOptions = [
    { value: 'completed', label: 'Completed' },
    { value: 'pending', label: 'Pending' },
    { value: 'processing', label: 'Processing' },
    { value: 'failed', label: 'Failed' },
    { value: 'refunded', label: 'Refunded' },
    { value: 'cancelled', label: 'Cancelled' },
  ]

  const providerOptions = [
    { value: 'spreedly_stripe', label: 'Spreedly Stripe' },
    { value: 'spreedly_nuvei', label: 'Spreedly Nuvei' },
    { value: 'paypal_direct', label: 'PayPal' },
    { value: 'venmo_direct', label: 'Venmo' },
  ]

  const columns = [
    { key: 'transactionId', label: 'Transaction ID', sortable: true },
    { key: 'code', label: 'Order Code', sortable: true },
    { key: 'accountId', label: 'Account ID', sortable: true },
    { key: 'provider', label: 'Provider', sortable: true },
    { key: 'amount', label: 'Amount', sortable: true, alignment: 'right' as const },
    { key: 'currency', label: 'Currency', sortable: true },
    { key: 'status', label: 'Status', sortable: true, alignment: 'center' as const },
    { key: 'offerId', label: 'Offer ID', sortable: true, alignment: 'right' as const },
    { key: 'errorCode', label: 'Error', sortable: true },
  ]

  const filteredData = useMemo(() => filterPurchaseOrders(MOCK_PURCHASE_ORDERS, filters), [filters])

  const data = getPurchaseOrderRows(filteredData).map((order) => ({
    transactionId: order.transactionId,
    code: order.code,
    accountId: order.accountId,
    provider: order.provider,
    amount: order.amount,
    currency: order.currency,
    status: <ModelBadge key={`status-${order.transactionId}`} badge={order.status} />,
    offerId: order.offerId,
    errorCode: order.errorCode,
  }))

  const summary = getPurchaseOrderSummary(MOCK_PURCHASE_ORDERS)

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Purchase Orders</h2>
        <p className='text-sm text-bo-text-secondary'>View and manage payment transactions</p>
      </div>

      {/* Summary Stats */}
      <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>{summary.totalOrders}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Total Orders</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-success'>{summary.completedOrders}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Completed</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-danger'>{summary.failedOrders}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Failed</div>
        </div>
        <div className='bg-white rounded-lg border border-bo-border-default p-4 text-center'>
          <div className='text-2xl font-bold text-bo-text-primary'>${summary.totalAmount.toFixed(2)}</div>
          <div className='text-xs text-bo-text-secondary uppercase tracking-wide'>Total Revenue</div>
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
        />
        <FilterSelect
          label='Provider'
          value={filters.provider}
          onChange={(v) => {
            setFilters({ ...filters, provider: v })
          }}
          options={providerOptions}
          placeholder='All Providers'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Search transaction, code, or account...'
          label='Search'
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
