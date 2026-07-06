import type { OfferRewardTrigger, OfferTemplate } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type OfferBadgeVariant = BadgeVariant

export type OfferBadgeModel = BadgeModel

export interface OfferTemplatesFilters {
  type: string
  status: string
  active: string
  search: string
}

export interface OfferTriggerFilters {
  triggerType: string
  active: string
}

export interface OfferTemplateRow {
  id: string
  code: string
  title: string
  type: OfferBadgeModel
  price: string
  goldAmount: string
  scAmount: string
  active: OfferBadgeModel
  status: OfferBadgeModel
  priority: string
  creator: string
}

export interface OfferRewardTriggerRow {
  id: string
  offerId: string
  code: string
  triggerType: string
  duration: string
  purchaseCount: string
  active: OfferBadgeModel
}

export const DEFAULT_OFFER_TEMPLATE_FILTERS: OfferTemplatesFilters = {
  type: '',
  status: '',
  active: '',
  search: '',
}

export const DEFAULT_OFFER_TRIGGER_FILTERS: OfferTriggerFilters = {
  triggerType: '',
  active: '',
}

const APPROVAL_STATUS_BADGES: Record<string, OfferBadgeModel> = {
  approved: { variant: 'success', label: 'Approved' },
  sent_for_approval: { variant: 'warning', label: 'Pending' },
  draft: { variant: 'secondary', label: 'Draft' },
  rejected: { variant: 'destructive', label: 'Rejected' },
}

const OFFER_TYPE_BADGES: Record<string, OfferBadgeModel> = {
  welcome: { variant: 'info', label: 'Welcome' },
  standard: { variant: 'secondary', label: 'Standard' },
  vip: { variant: 'warning', label: 'VIP' },
  reward: { variant: 'success', label: 'Reward' },
  promo: { variant: 'info', label: 'Promo' },
  special: { variant: 'warning', label: 'Special' },
  daily: { variant: 'secondary', label: 'Daily' },
  weekly: { variant: 'secondary', label: 'Weekly' },
}

/**
 * Applies offer-template list filters.
 */
export const filterOfferTemplates = (
  templates: readonly OfferTemplate[],
  filters: OfferTemplatesFilters,
): OfferTemplate[] => {
  const search = filters.search.trim().toLowerCase()

  return templates.filter((template) => {
    if (filters.type.length > 0 && template.type !== filters.type) return false
    if (filters.status.length > 0 && template.approvalStatus !== filters.status) return false
    if (filters.active === 'true' && !template.active) return false
    if (filters.active === 'false' && template.active) return false
    if (search.length > 0 && !matchesTemplateSearch(template, search)) return false

    return true
  })
}

/**
 * Returns templates waiting for approval.
 */
export const getPendingOfferTemplates = (templates: readonly OfferTemplate[]): OfferTemplate[] =>
  templates.filter((template) => template.approvalStatus === 'sent_for_approval')

/**
 * Applies offer reward trigger filters.
 */
export const filterOfferTriggers = (
  triggers: readonly OfferRewardTrigger[],
  filters: OfferTriggerFilters,
): OfferRewardTrigger[] =>
  triggers.filter((trigger) => {
    if (filters.triggerType.length > 0 && trigger.triggerType !== filters.triggerType) return false
    if (filters.active === 'true' && !trigger.active) return false
    if (filters.active === 'false' && trigger.active) return false

    return true
  })

const matchesTemplateSearch = (template: OfferTemplate, search: string): boolean =>
  template.code.toLowerCase().includes(search) || template.title.toLowerCase().includes(search)

/**
 * Returns active-state badge metadata.
 */
export const getOfferActiveBadge = (active: boolean): OfferBadgeModel =>
  active ? { variant: 'success', label: 'Active' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Returns approval badge metadata.
 */
export const getOfferApprovalBadge = (status: string): OfferBadgeModel =>
  APPROVAL_STATUS_BADGES[status] ?? { variant: 'secondary', label: status }

/**
 * Returns offer type badge metadata.
 */
export const getOfferTypeBadge = (type: string): OfferBadgeModel =>
  OFFER_TYPE_BADGES[type] ?? { variant: 'secondary', label: type }

/**
 * Builds display-ready offer template rows.
 */
export const getOfferTemplateRows = (templates: readonly OfferTemplate[], titleLimit = 40): OfferTemplateRow[] =>
  templates.map((template) => ({
    id: String(template.id),
    code: template.code,
    title: truncate(template.title, titleLimit),
    type: getOfferTypeBadge(template.type),
    price: `$${template.price.toFixed(2)}`,
    goldAmount: template.goldAmount.toLocaleString(),
    scAmount: String(template.sweepstakeAmount),
    active: getOfferActiveBadge(template.active),
    status: getOfferApprovalBadge(template.approvalStatus),
    priority: String(template.priority),
    creator: template.creator || 'Unknown',
  }))

/**
 * Builds display-ready offer reward trigger rows.
 */
export const getOfferRewardTriggerRows = (triggers: readonly OfferRewardTrigger[]): OfferRewardTriggerRow[] =>
  triggers.map((trigger) => ({
    id: String(trigger.id),
    offerId: String(trigger.offerId),
    code: trigger.code,
    triggerType: humanizeTriggerType(trigger.triggerType),
    duration: trigger.durationMinutes?.toString() || '-',
    purchaseCount: trigger.purchaseCount?.toString() || '-',
    active: getOfferActiveBadge(trigger.active),
  }))

const truncate = (value: string, limit: number): string =>
  value.length > limit ? `${value.substring(0, limit)}...` : value

const humanizeTriggerType = (triggerType: string): string =>
  triggerType.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())
