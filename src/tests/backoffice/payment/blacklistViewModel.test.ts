import { describe, expect, it } from 'vitest'
import { MOCK_BLACKLIST_ENTRIES } from '@/backoffice/data'
import type { BlacklistEntry } from '@/backoffice/data/account/paymentTypes'
import {
  DEFAULT_BLACKLIST_FILTERS,
  filterBlacklistEntries,
  getBlacklistActiveBadge,
  getBlacklistRows,
  getBlacklistSummary,
  getBlacklistTypeBadge,
} from '@/backoffice/components/pages/payment/view-models/blacklistViewModel'

const first = <T>(values: T[], name: string): T => {
  const value = values[0]
  if (value === undefined) throw new Error(`Missing fixture: ${name}`)
  return value
}

const baseEntry = first(MOCK_BLACKLIST_ENTRIES, 'blacklistEntry')

const makeEntry = (overrides: Partial<BlacklistEntry>): BlacklistEntry => ({
  ...baseEntry,
  id: overrides.id ?? baseEntry.id,
  type: overrides.type ?? baseEntry.type,
  value: overrides.value ?? baseEntry.value,
  reason: 'reason' in overrides ? (overrides.reason ?? null) : baseEntry.reason,
  active: overrides.active ?? baseEntry.active,
  brandId: 'brandId' in overrides ? (overrides.brandId ?? null) : baseEntry.brandId,
  createdBy: 'createdBy' in overrides ? (overrides.createdBy ?? null) : baseEntry.createdBy,
  createdAt: overrides.createdAt ?? baseEntry.createdAt,
})

describe('blacklistViewModel', () => {
  it('filters blacklist entries by type, active state, value, and reason', () => {
    const entries = [
      makeEntry({ id: 1, type: 'email', value: 'blocked@example.com', reason: 'Chargeback', active: true }),
      makeEntry({ id: 2, type: 'ip', value: '192.0.2.1', reason: 'Proxy abuse', active: false }),
    ]

    expect(
      filterBlacklistEntries(entries, {
        ...DEFAULT_BLACKLIST_FILTERS,
        type: 'email',
        active: 'true',
        search: ' charge ',
      }).map((entry) => entry.id),
    ).toEqual([1])
    expect(filterBlacklistEntries(entries, { ...DEFAULT_BLACKLIST_FILTERS, active: 'false', search: '192' })).toEqual([
      entries[1],
    ])
  })

  it('summarizes only active entries by type', () => {
    const entries = [
      makeEntry({ id: 1, type: 'email', active: true }),
      makeEntry({ id: 2, type: 'email', active: false }),
      makeEntry({ id: 3, type: 'ip', active: true }),
      makeEntry({ id: 4, type: 'card', active: true }),
    ]

    expect(getBlacklistSummary(entries)).toEqual({
      totalActive: 3,
      byType: {
        email: 1,
        ip: 1,
        card: 1,
      },
    })
  })

  it('builds blacklist row display values', () => {
    const [row] = getBlacklistRows([
      makeEntry({
        id: 5,
        type: 'card',
        reason: null,
        active: true,
        brandId: null,
        createdBy: null,
        createdAt: '2024-01-01T00:00:00Z',
      }),
    ])

    expect(getBlacklistTypeBadge('ip')).toEqual({ variant: 'warning', label: 'IP Address', icon: '🌐' })
    expect(getBlacklistActiveBadge(false)).toEqual({ variant: 'secondary', label: 'Inactive' })
    expect(row).toMatchObject({
      id: '5',
      type: { variant: 'destructive', label: 'Card', icon: '💳' },
      reason: '-',
      active: { variant: 'destructive', label: 'Blocked' },
      brandId: 'Global',
      createdBy: '-',
    })
    expect(row?.createdAt).toContain('2024')
  })
})
