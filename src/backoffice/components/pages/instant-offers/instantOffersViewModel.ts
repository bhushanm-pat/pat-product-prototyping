import type { BOInstantOfferCampaign } from '@/backoffice/data/offers/instantOfferTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type InstantOfferBadgeVariant = BadgeVariant

export type InstantOfferBadgeModel = BadgeModel

export interface InstantOfferCampaignFilters {
  search: string
  status: string
}

export interface InstantOfferCampaignRow {
  editId: number
  name: string
  code: string
  startDate: string
  endDate: string
  status: InstantOfferBadgeModel
  tiers: string
  createdAt: string
  modifiedAt: string
}

export const DEFAULT_INSTANT_OFFER_CAMPAIGN_FILTERS: InstantOfferCampaignFilters = {
  search: '',
  status: '',
}

/**
 * Applies instant-offer campaign list filters and default sort order.
 */
export const filterAndSortInstantOfferCampaigns = (
  campaigns: readonly BOInstantOfferCampaign[],
  filters: InstantOfferCampaignFilters,
): BOInstantOfferCampaign[] => {
  const term = filters.search.trim().toLowerCase()

  const filtered = campaigns.filter((campaign) => {
    const matchesSearch =
      term.length === 0 || campaign.name.toLowerCase().includes(term) || campaign.code.toLowerCase().includes(term)
    const matchesStatus =
      filters.status.length === 0 ||
      (filters.status === 'active' && campaign.isActive) ||
      (filters.status === 'inactive' && !campaign.isActive)

    return matchesSearch && matchesStatus
  })

  return [...filtered].sort((a, b) => {
    if (a.isActive !== b.isActive) return a.isActive ? -1 : 1

    return new Date(b.modifiedAt).getTime() - new Date(a.modifiedAt).getTime()
  })
}

/**
 * Returns active-state badge metadata.
 */
export const getInstantOfferStatusBadge = (isActive: boolean): InstantOfferBadgeModel =>
  isActive ? { variant: 'success', label: 'Active' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Builds display-ready instant-offer campaign rows.
 */
export const getInstantOfferCampaignRows = (campaigns: readonly BOInstantOfferCampaign[]): InstantOfferCampaignRow[] =>
  campaigns.map((campaign) => ({
    editId: campaign.id,
    name: campaign.name,
    code: campaign.code,
    startDate: new Date(campaign.startDate).toLocaleDateString(),
    endDate: campaign.endDate ? new Date(campaign.endDate).toLocaleDateString() : '-',
    status: getInstantOfferStatusBadge(campaign.isActive),
    tiers: String(campaign.tierConfigs.length),
    createdAt: new Date(campaign.createdAt).toLocaleDateString(),
    modifiedAt: new Date(campaign.modifiedAt).toLocaleDateString(),
  }))
