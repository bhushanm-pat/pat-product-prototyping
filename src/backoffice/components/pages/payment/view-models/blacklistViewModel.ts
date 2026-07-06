import type { BlacklistEntry, BlacklistType } from '@/backoffice/data/account/paymentTypes'
import type { BadgeModel, BadgeVariant } from '@/backoffice/components/ui/Badge'

export type BlacklistBadgeVariant = BadgeVariant

export interface BlacklistFilters {
  type: string
  active: string
  search: string
}

export interface BlacklistSummary {
  totalActive: number
  byType: Partial<Record<BlacklistType, number>>
}

export interface BlacklistBadgeModel extends BadgeModel {
  icon?: string
}

export interface BlacklistRow {
  id: string
  type: BlacklistBadgeModel
  value: string
  reason: string
  active: BlacklistBadgeModel
  brandId: string
  createdBy: string
  createdAt: string
}

export const DEFAULT_BLACKLIST_FILTERS: BlacklistFilters = {
  type: '',
  active: '',
  search: '',
}

const BLACKLIST_TYPE_BADGES: Record<string, BlacklistBadgeModel> = {
  email: { variant: 'info', label: 'Email', icon: '📧' },
  ip: { variant: 'warning', label: 'IP Address', icon: '🌐' },
  card: { variant: 'destructive', label: 'Card', icon: '💳' },
  device: { variant: 'secondary', label: 'Device', icon: '📱' },
  account: { variant: 'destructive', label: 'Account', icon: '👤' },
}

/**
 * Applies blacklist entry filters.
 */
export const filterBlacklistEntries = (
  entries: readonly BlacklistEntry[],
  filters: BlacklistFilters,
): BlacklistEntry[] => {
  const search = filters.search.trim().toLowerCase()

  return entries.filter((entry) => {
    if (filters.type.length > 0 && entry.type !== filters.type) return false
    if (filters.active === 'true' && !entry.active) return false
    if (filters.active === 'false' && entry.active) return false
    if (search.length > 0 && !matchesBlacklistSearch(entry, search)) return false

    return true
  })
}

/**
 * Counts active blacklist entries by entry type.
 */
export const getBlacklistSummary = (entries: readonly BlacklistEntry[]): BlacklistSummary => {
  const byType: Partial<Record<BlacklistType, number>> = {}

  for (const entry of entries) {
    if (!entry.active) continue
    byType[entry.type] = (byType[entry.type] ?? 0) + 1
  }

  return {
    totalActive: Object.values(byType).reduce((sum, count) => sum + count, 0),
    byType,
  }
}

const matchesBlacklistSearch = (entry: BlacklistEntry, search: string): boolean =>
  entry.value.toLowerCase().includes(search) || (entry.reason?.toLowerCase().includes(search) ?? false)

/**
 * Returns blacklist type badge metadata.
 */
export const getBlacklistTypeBadge = (type: string): BlacklistBadgeModel =>
  BLACKLIST_TYPE_BADGES[type] ?? { variant: 'secondary', label: type, icon: '❓' }

/**
 * Returns blacklist active-state badge metadata.
 */
export const getBlacklistActiveBadge = (active: boolean): BlacklistBadgeModel =>
  active ? { variant: 'destructive', label: 'Blocked' } : { variant: 'secondary', label: 'Inactive' }

/**
 * Builds display-ready blacklist table rows.
 */
export const getBlacklistRows = (entries: readonly BlacklistEntry[]): BlacklistRow[] =>
  entries.map((entry) => ({
    id: entry.id.toString(),
    type: getBlacklistTypeBadge(entry.type),
    value: entry.value,
    reason: entry.reason || '-',
    active: getBlacklistActiveBadge(entry.active),
    brandId: entry.brandId != null ? `Brand ${String(entry.brandId)}` : 'Global',
    createdBy: entry.createdBy || '-',
    createdAt: new Date(entry.createdAt).toLocaleDateString(),
  }))
