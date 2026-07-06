import React, { useMemo, useState } from 'react'
import { Button, ButtonGroup, FilterSelect, ModelBadge, SearchForm, Table } from '@/backoffice/components/ui'
import { MOCK_OFFER_TEMPLATES, MOCK_OFFER_TRIGGERS } from '@/backoffice/data'
import {
  DEFAULT_OFFER_TEMPLATE_FILTERS,
  DEFAULT_OFFER_TRIGGER_FILTERS,
  filterOfferTemplates,
  filterOfferTriggers,
  getOfferRewardTriggerRows,
  getOfferTemplateRows,
  getPendingOfferTemplates,
} from '@/backoffice/components/pages/payment/view-models/offerTemplatesViewModel'

/**
 * Renders the searchable offer-template list view.
 *
 * @returns JSX for the offer-template list subview.
 */
export const OfferTemplatesListView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_OFFER_TEMPLATE_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_OFFER_TEMPLATE_FILTERS)
  }

  const typeOptions = [
    { value: 'welcome', label: 'Welcome' },
    { value: 'standard', label: 'Standard' },
    { value: 'vip', label: 'VIP' },
    { value: 'reward', label: 'Reward' },
    { value: 'promo', label: 'Promo' },
    { value: 'special', label: 'Special' },
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
  ]

  const statusOptions = [
    { value: 'approved', label: 'Approved' },
    { value: 'sent_for_approval', label: 'Pending Approval' },
    { value: 'draft', label: 'Draft' },
    { value: 'rejected', label: 'Rejected' },
  ]

  const activeOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'type', label: 'Type', sortable: true, alignment: 'center' as const },
    { key: 'price', label: 'Price', sortable: true, alignment: 'right' as const },
    { key: 'goldAmount', label: 'GC', sortable: true, alignment: 'right' as const },
    { key: 'scAmount', label: 'SC', sortable: true, alignment: 'right' as const },
    { key: 'active', label: 'Active', sortable: true, alignment: 'center' as const },
    { key: 'status', label: 'Status', sortable: true, alignment: 'center' as const },
    { key: 'priority', label: 'Priority', sortable: true, alignment: 'right' as const },
  ]

  const filteredData = useMemo(() => filterOfferTemplates(MOCK_OFFER_TEMPLATES, filters), [filters])

  const data = getOfferTemplateRows(filteredData).map((template) => ({
    id: template.id,
    code: template.code,
    title: template.title,
    type: <ModelBadge key={`type-${template.id}`} badge={template.type} />,
    price: template.price,
    goldAmount: template.goldAmount,
    scAmount: template.scAmount,
    active: <ModelBadge key={`active-${template.id}`} badge={template.active} />,
    status: <ModelBadge key={`status-${template.id}`} badge={template.status} />,
    priority: template.priority,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Offer Templates</h2>
        <p className='text-sm text-bo-text-secondary'>Manage offer templates for purchases</p>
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
          value={filters.status}
          onChange={(v) => {
            setFilters({ ...filters, status: v })
          }}
          options={statusOptions}
          placeholder='All Statuses'
          className='w-40'
        />
        <FilterSelect
          label='Active'
          value={filters.active}
          onChange={(v) => {
            setFilters({ ...filters, active: v })
          }}
          options={activeOptions}
          placeholder='All'
          className='w-32'
        />
        <SearchForm
          value={filters.search}
          onChange={(v) => {
            setFilters({ ...filters, search: v })
          }}
          placeholder='Search code or title...'
          label='Search'
          className='w-64'
        />

        <div className='ml-auto'>
          <ButtonGroup
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
              { text: 'Add Template', icon: 'plus', variant: 'secondary' },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}

/**
 * Renders the bulk offer-template upload view.
 *
 * @returns JSX for the bulk upload subview.
 */
export const UploadOfferTemplatesView: React.FC = () => {
  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Bulk Upload Offer Templates</h2>
        <p className='text-sm text-bo-text-secondary'>Upload multiple offer templates via CSV/JSON</p>
      </div>

      <div className='bg-white rounded-lg border border-bo-border-default shadow-sm overflow-hidden'>
        <div className='flex items-center justify-between px-6 py-4 border-b border-bo-border-default bg-bo-gray-50/50'>
          <h3 className='text-sm font-medium text-bo-text-primary'>Upload File</h3>
        </div>
        <div className='p-6 flex flex-col gap-6'>
          <div className='flex flex-col items-center justify-center p-8 border-2 border-dashed border-bo-border-default rounded-lg bg-bo-gray-50/50 text-center'>
            <div className='text-4xl mb-2'>📤</div>
            <p className='text-sm font-medium text-bo-text-primary'>Drag and drop a CSV or JSON file here</p>
            <p className='text-xs text-bo-text-muted mt-1 mb-4'>or click to browse</p>
            <Button variant='secondary'>Select File</Button>
          </div>

          <div>
            <h4 className='text-sm font-medium text-bo-text-primary mb-2'>File Requirements:</h4>
            <ul className='list-disc list-inside text-sm text-bo-text-secondary space-y-1'>
              <li>CSV or JSON format</li>
              <li>Required columns: code, title, type, price, gold_amount, sweepstake_amount</li>
              <li>Optional columns: countries, vip_levels, segment_tags, priority</li>
              <li>Maximum file size: 10MB</li>
            </ul>
          </div>

          <div>
            <ButtonGroup
              buttons={[
                { text: 'Download Template', icon: 'download', variant: 'secondary' },
                { text: 'Upload & Validate', icon: 'upload', variant: 'primary', disabled: true },
              ]}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

/**
 * Renders the offer-template approval queue view.
 *
 * @returns JSX for the approval subview.
 */
export const ApproveOfferTemplatesView: React.FC = () => {
  const pendingTemplates = getPendingOfferTemplates(MOCK_OFFER_TEMPLATES)

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'code', label: 'Code', sortable: true },
    { key: 'title', label: 'Title', sortable: true },
    { key: 'type', label: 'Type', sortable: true, alignment: 'center' as const },
    { key: 'price', label: 'Price', sortable: true, alignment: 'right' as const },
    { key: 'goldAmount', label: 'GC', sortable: true, alignment: 'right' as const },
    { key: 'scAmount', label: 'SC', sortable: true, alignment: 'right' as const },
    { key: 'creator', label: 'Created By', sortable: true },
    { key: 'actions', label: 'Actions', alignment: 'center' as const },
  ]

  const data = getOfferTemplateRows(pendingTemplates, 35).map((template) => ({
    id: template.id,
    code: template.code,
    title: template.title,
    type: <ModelBadge key={`type-${template.id}`} badge={template.type} />,
    price: template.price,
    goldAmount: template.goldAmount,
    scAmount: template.scAmount,
    creator: template.creator,
    actions: (
      <ButtonGroup
        key={`actions-${template.id}`}
        buttons={[
          { text: 'Approve', variant: 'success' },
          { text: 'Reject', variant: 'danger' },
        ]}
      />
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Approve Offer Templates</h2>
        <p className='text-sm text-bo-text-secondary'>
          {pendingTemplates.length} template{pendingTemplates.length !== 1 ? 's' : ''} pending approval
        </p>
      </div>

      {pendingTemplates.length === 0 ? (
        <div className='flex flex-col items-center justify-center py-12 text-center bg-white rounded-lg border border-bo-border-default shadow-sm'>
          <div className='text-4xl mb-4'>✅</div>
          <h3 className='text-lg font-medium text-bo-text-primary'>No Pending Approvals</h3>
          <p className='text-sm text-bo-text-secondary mt-1'>All offer templates have been reviewed</p>
        </div>
      ) : (
        <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
      )}
    </div>
  )
}

/**
 * Renders the offer reward trigger management view.
 *
 * @returns JSX for the reward trigger subview.
 */
export const OfferRewardTriggersView: React.FC = () => {
  const [filters, setFilters] = useState(DEFAULT_OFFER_TRIGGER_FILTERS)

  const handleClear = () => {
    setFilters(DEFAULT_OFFER_TRIGGER_FILTERS)
  }

  const triggerTypeOptions = [
    { value: 'first_purchase', label: 'First Purchase' },
    { value: 'nth_purchase', label: 'Nth Purchase' },
    { value: 'vip_level_up', label: 'VIP Level Up' },
    { value: 'referral', label: 'Referral' },
    { value: 'birthday', label: 'Birthday' },
    { value: 'anniversary', label: 'Anniversary' },
  ]

  const activeOptions = [
    { value: 'true', label: 'Active' },
    { value: 'false', label: 'Inactive' },
  ]

  const columns = [
    { key: 'id', label: 'ID', sortable: true, alignment: 'right' as const },
    { key: 'offerId', label: 'Offer ID', sortable: true, alignment: 'right' as const },
    { key: 'code', label: 'Offer Code', sortable: true },
    { key: 'triggerType', label: 'Trigger Type', sortable: true },
    { key: 'duration', label: 'Duration (min)', sortable: true, alignment: 'right' as const },
    { key: 'purchaseCount', label: 'Purchase #', sortable: true, alignment: 'right' as const },
    { key: 'active', label: 'Active', sortable: true, alignment: 'center' as const },
  ]

  const filteredData = useMemo(() => filterOfferTriggers(MOCK_OFFER_TRIGGERS, filters), [filters])

  const data = getOfferRewardTriggerRows(filteredData).map((trigger) => ({
    id: trigger.id,
    offerId: trigger.offerId,
    code: trigger.code,
    triggerType: trigger.triggerType,
    duration: trigger.duration,
    purchaseCount: trigger.purchaseCount,
    active: <ModelBadge key={`active-${trigger.id}`} badge={trigger.active} />,
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex flex-col gap-1'>
        <h2 className='text-xl font-semibold text-bo-text-primary'>Offer Reward Triggers</h2>
        <p className='text-sm text-bo-text-secondary'>Configure automatic offer rewards based on player actions</p>
      </div>

      <div className='flex flex-wrap items-end gap-4 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <FilterSelect
          label='Trigger Type'
          value={filters.triggerType}
          onChange={(v) => {
            setFilters({ ...filters, triggerType: v })
          }}
          options={triggerTypeOptions}
          placeholder='All Types'
          className='w-48'
        />
        <FilterSelect
          label='Active'
          value={filters.active}
          onChange={(v) => {
            setFilters({ ...filters, active: v })
          }}
          options={activeOptions}
          placeholder='All'
          className='w-32'
        />

        <div className='ml-auto'>
          <ButtonGroup
            buttons={[
              { text: 'Clear', icon: 'refresh', variant: 'secondary', onClick: handleClear },
              { text: 'Search', icon: 'search', variant: 'primary' },
              { text: 'Add Trigger', icon: 'plus', variant: 'secondary' },
            ]}
          />
        </div>
      </div>

      <Table columns={columns} data={data} pageSize={10} onRefresh={() => {}} />
    </div>
  )
}
