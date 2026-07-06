import type { RedemptionRequest } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type AchProviderBadgeVariant = BadgeVariant

export interface AchProviderFilters {
  status: string
  provider: string
  search: string
}

export interface AchProviderSummary {
  failedCount: number
  rejectedCount: number
}

export type AchProviderBadgeModel = BadgeModel

export interface AchProviderRequestRow {
  id: number
  idLabel: string
  accountId: string
  fullName: string
  amount: string
  provider: string
  status: AchProviderBadgeModel
  createdAt: string
}

export const DEFAULT_ACH_PROVIDER_FILTERS: AchProviderFilters = {
  status: 'failed',
  provider: '',
  search: '',
}

const ACH_PROVIDER_STATUS_BADGES: Record<string, AchProviderBadgeModel> = {
  new: { variant: 'info', label: 'New' },
  pre_authorized: { variant: 'info', label: 'Pre-authorized' },
  locked: { variant: 'warning', label: 'Locked' },
  approved: { variant: 'success', label: 'Approved' },
  rejected: { variant: 'destructive', label: 'Rejected' },
  completed: { variant: 'success', label: 'Completed' },
  failed: { variant: 'destructive', label: 'Failed' },
  cancelled: { variant: 'secondary', label: 'Cancelled' },
}

/**
 * Applies Update ACH Provider filters.
 */
export const filterAchProviderRequests = (
  requests: readonly RedemptionRequest[],
  filters: AchProviderFilters,
): RedemptionRequest[] => {
  const targetStatuses = filters.status.length > 0 ? [filters.status] : ['failed', 'rejected']
  const search = filters.search.trim().toLowerCase()

  return requests.filter((request) => {
    if (!targetStatuses.includes(request.status)) return false
    if (filters.provider.length > 0 && request.provider !== filters.provider) return false
    if (search.length > 0 && !matchesRequestSearch(request, search)) return false

    return true
  })
}

/**
 * Counts requests in reprocessable status buckets.
 */
export const getAchProviderSummary = (requests: readonly RedemptionRequest[]): AchProviderSummary => {
  let failedCount = 0
  let rejectedCount = 0

  for (const request of requests) {
    if (request.status === 'failed') failedCount += 1
    if (request.status === 'rejected') rejectedCount += 1
  }

  return { failedCount, rejectedCount }
}

const matchesRequestSearch = (request: RedemptionRequest, search: string): boolean =>
  request.accountId.toLowerCase().includes(search) || request.fullName.toLowerCase().includes(search)

/**
 * Returns Update ACH Provider status badge metadata.
 */
export const getAchProviderStatusBadge = (status: string): AchProviderBadgeModel =>
  ACH_PROVIDER_STATUS_BADGES[status] ?? { variant: 'secondary', label: status }

/**
 * Builds display-ready Update ACH Provider table rows.
 */
export const getAchProviderRequestRows = (requests: readonly RedemptionRequest[]): AchProviderRequestRow[] =>
  requests.map((request) => ({
    id: request.id,
    idLabel: request.id.toString(),
    accountId: request.accountId,
    fullName: request.fullName,
    amount: `${request.baseAmount.toLocaleString()} ${request.currency}`,
    provider: request.provider,
    status: getAchProviderStatusBadge(request.status),
    createdAt: new Date(request.createdAt).toLocaleDateString(),
  }))
