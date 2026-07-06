import React, { useMemo, useState } from 'react'
import {
  DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS,
  filterAndSortInstantOfferCampaigns,
  getInstantOfferCampaignRows,
} from '@/backoffice/components/pages/instant-offers/instantOffersViewModel'
import { Button, EditAction, FilterSelect, ModelBadge, SearchForm, Table } from '@/backoffice/components/ui'
import type { ColumnConfig } from '@/backoffice/components/ui'
import { instantOfferCampaigns } from '@/backoffice/data/offers/instantOfferMockData'

export interface InstantOfferCampaignsListViewProps {
  onAdd: () => void
  onEdit: (id: number) => void
}

const INSTANT_OFFER_CAMPAIGN_COLUMNS: ColumnConfig[] = [
  { key: 'name', label: 'Name', sortable: true },
  { key: 'code', label: 'Campaign Code', sortable: true },
  { key: 'startDate', label: 'Start Date', sortable: true },
  { key: 'endDate', label: 'End Date', sortable: true },
  { key: 'status', label: 'Status', sortable: true },
  { key: 'tiers', label: 'Tier count', sortable: true, alignment: 'right' },
  { key: 'createdAt', label: 'Created At', sortable: true },
  { key: 'modifiedAt', label: 'Last Modified', sortable: true },
  { key: 'actions', label: 'Actions', sortable: false, alignment: 'center' },
]

const STATUS_FILTER_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' },
]

/**
 * Renders instant-offer campaign filters and the campaign table.
 *
 * @param props - List view callbacks.
 * @param props.onAdd - Opens the create-campaign editor.
 * @param props.onEdit - Opens the editor for a selected campaign ID.
 * @returns JSX for the instant-offer campaign list view.
 */
export const InstantOfferCampaignsListView: React.FC<InstantOfferCampaignsListViewProps> = ({ onAdd, onEdit }) => {
  const [filters, setFilters] = useState(DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS)

  const sortedCampaigns = useMemo(() => filterAndSortInstantOfferCampaigns(instantOfferCampaigns, filters), [filters])

  const data = getInstantOfferCampaignRows(sortedCampaigns).map((campaign) => ({
    name: <span className='text-bo-primary font-medium'>{campaign.name}</span>,
    code: <span className='font-mono text-xs text-bo-text-secondary'>{campaign.code}</span>,
    startDate: campaign.startDate,
    endDate: campaign.endDate,
    status: <ModelBadge key={campaign.editId} badge={campaign.status} />,
    tiers: campaign.tiers,
    createdAt: campaign.createdAt,
    modifiedAt: campaign.modifiedAt,
    actions: (
      <EditAction
        data-testid='instant-offers-page-edit'
        onClick={() => {
          onEdit(campaign.editId)
        }}
      />
    ),
  }))

  return (
    <div className='flex flex-col gap-6'>
      <div className='flex items-center justify-between gap-3 p-4 bg-white rounded-lg border border-bo-border-default shadow-sm'>
        <SearchForm
          value={filters.search}
          onChange={(value) => {
            setFilters({ ...filters, search: value })
          }}
          placeholder='Search by name or campaign code'
          className='max-w-sm flex-1'
        />
        <FilterSelect
          value={filters.status}
          onChange={(value) => {
            setFilters({ ...filters, status: value })
          }}
          placeholder='All statuses'
          options={STATUS_FILTER_OPTIONS}
          className='max-w-[180px]'
        />
        <Button data-testid='instant-offers-page-add' variant='primary' onClick={onAdd}>
          Add Campaign
        </Button>
      </div>

      {instantOfferCampaigns.length === 0 ? (
        <div className='flex flex-col items-center gap-3 rounded-lg border border-bo-border-default bg-white p-8 text-center shadow-sm'>
          <p className='text-sm text-bo-text-muted'>No instant offer campaigns yet.</p>
          <Button data-testid='instant-offers-page-empty-add' variant='primary' onClick={onAdd}>
            Create Campaign
          </Button>
        </div>
      ) : (
        <Table columns={INSTANT_OFFER_CAMPAIGN_COLUMNS} data={data} pageSize={10} />
      )}
    </div>
  )
}
