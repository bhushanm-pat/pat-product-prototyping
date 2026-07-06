import type { RedemptionRequest } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type RedemptionBadgeVariant = BadgeVariant

export type RedemptionBadgeModel = BadgeModel

export interface RedemptionFilters {
  status: string
  riskStatus: string
  provider: string
  currency: string
  country: string
  accountId: string
  dateRange: { from: string; to: string } | null
}

export const DEFAULT_REDEMPTION_FILTERS: RedemptionFilters = {
  status: '',
  riskStatus: '',
  provider: '',
  currency: '',
  country: '',
  accountId: '',
  dateRange: null,
}

export interface RedemptionRequestRow {
  id: string
  accountId: string
  fullName: string
  amount: string
  currency: string
  provider: string
  status: RedemptionBadgeModel
  riskStatus: RedemptionBadgeModel
  fraudScore: RedemptionBadgeModel | null
  agentName: string
  createdAt: string
  manualIntervention: RedemptionBadgeModel
  comments: string
}

const REDEMPTION_STATUS_BADGES: Record<string, RedemptionBadgeModel> = {
  new: { variant: 'info', label: 'New' },
  pre_authorized: { variant: 'info', label: 'Pre-authorized' },
  locked: { variant: 'warning', label: 'Locked' },
  approved: { variant: 'success', label: 'Approved' },
  rejected: { variant: 'destructive', label: 'Rejected' },
  completed: { variant: 'success', label: 'Completed' },
  failed: { variant: 'destructive', label: 'Failed' },
  cancelled: { variant: 'secondary', label: 'Cancelled' },
}

const RISK_STATUS_BADGES: Record<string, RedemptionBadgeModel> = {
  pending: { variant: 'warning', label: 'Pending' },
  approved: { variant: 'success', label: 'Approved' },
  bi_approved: { variant: 'success', label: 'BI Approved' },
  rejected: { variant: 'destructive', label: 'Rejected' },
  payment_hold: { variant: 'warning', label: 'Payment Hold' },
  manual_review: { variant: 'warning', label: 'Manual Review' },
}

/**
 * Applies shared filters used by redemption queue tabs.
 */
export const filterRedemptionRequests = (
  requests: readonly RedemptionRequest[],
  filters: RedemptionFilters,
): RedemptionRequest[] => {
  const accountQuery = filters.accountId.trim()

  return requests.filter(
    (request) =>
      matchesFilter(request.status, filters.status) &&
      matchesFilter(request.riskStatus, filters.riskStatus) &&
      matchesFilter(request.provider, filters.provider) &&
      matchesFilter(request.currency, filters.currency) &&
      matchesFilter(request.country, filters.country) &&
      matchesSearch(request.accountId, accountQuery),
  )
}

const matchesFilter = (value: string | null, filter: string): boolean => filter.length === 0 || value === filter

const matchesSearch = (value: string, query: string): boolean => query.length === 0 || value.includes(query)

/**
 * Counts requests still needing risk action.
 */
export const countRiskReviewRequests = (requests: readonly RedemptionRequest[]): number =>
  requests.filter((request) => request.riskStatus === 'pending' || request.riskStatus === 'manual_review').length

/**
 * Counts locked requests with approved risk status.
 */
export const countReadyForPaymentRequests = (requests: readonly RedemptionRequest[]): number =>
  requests.filter(
    (request) =>
      request.status === 'locked' && (request.riskStatus === 'approved' || request.riskStatus === 'bi_approved'),
  ).length

/**
 * Counts requests requiring manual confirmation.
 */
export const countManualInterventionRequests = (requests: readonly RedemptionRequest[]): number =>
  requests.filter((request) => request.manualInterventionNeeded).length

/**
 * Returns redemption status badge metadata.
 */
export const getRedemptionStatusBadge = (status: string): RedemptionBadgeModel =>
  REDEMPTION_STATUS_BADGES[status] ?? { variant: 'secondary', label: status }

/**
 * Returns risk status badge metadata.
 */
export const getRiskStatusBadge = (status: string | null): RedemptionBadgeModel =>
  status === null
    ? { variant: 'secondary', label: 'N/A' }
    : (RISK_STATUS_BADGES[status] ?? { variant: 'secondary', label: status })

/**
 * Returns fraud score badge metadata.
 */
export const getFraudScoreBadge = (score: number | null): RedemptionBadgeModel | null => {
  if (score === null) return null

  if (score >= 70) return { variant: 'destructive', label: String(score) }
  if (score >= 40) return { variant: 'warning', label: String(score) }

  return { variant: 'success', label: String(score) }
}

/**
 * Builds display-ready redemption table rows.
 */
export const getRedemptionRows = (requests: readonly RedemptionRequest[]): RedemptionRequestRow[] =>
  requests.map((request) => ({
    id: String(request.id),
    accountId: request.accountId,
    fullName: request.fullName,
    amount: `${request.baseAmount.toLocaleString()} ${request.currency}`,
    currency: request.currency,
    provider: request.provider,
    status: getRedemptionStatusBadge(request.status),
    riskStatus: getRiskStatusBadge(request.riskStatus),
    fraudScore: getFraudScoreBadge(request.fraudScore),
    agentName: request.agentName || '-',
    createdAt: new Date(request.createdAt).toLocaleDateString(),
    manualIntervention: request.manualInterventionNeeded
      ? { variant: 'warning', label: 'Yes' }
      : { variant: 'secondary', label: 'No' },
    comments:
      request.comments != null && request.comments.length > 0
        ? request.comments.length > 30
          ? `${request.comments.substring(0, 30)}...`
          : request.comments
        : '-',
  }))
