import { describe, expect, it } from 'vitest'
import type { FeatureRow } from './types'
import {
  filterAccountFeatureRows,
  INITIAL_ACCOUNT_FEATURE_FILTERS,
  sortAccountFeatureRows,
  type AccountFeatureFilters,
} from './account-feature-list.model'

function filters(patch: Partial<AccountFeatureFilters>): AccountFeatureFilters {
  return { ...INITIAL_ACCOUNT_FEATURE_FILTERS, ...patch }
}

describe('account-feature-list model', () => {
  it('filters questline rows across prod and legacy template fields', () => {
    const rows: FeatureRow[] = [
      {
        id: 'match',
        questlineTemplateId: '42',
        templateName: 'Daily ladder',
        type: 'sequential_quest',
        createdAt: '2026-06-10T12:00:00.000Z',
        offerCode: 'welcome-offer',
      },
      {
        id: 'wrong-type',
        questlineTemplateId: '42',
        templateName: 'Daily ladder',
        type: 'simple_quest',
        createdAt: '2026-06-10T12:00:00.000Z',
        offerCode: 'welcome-offer',
      },
    ]

    expect(
      filterAccountFeatureRows(
        rows,
        filters({
          templateId: '42',
          templateName: 'daily',
          type: 'sequential_quest',
          startDate: '2026-06-01',
          endDate: '2026-06-30',
          offerCode: 'welcome',
        }),
        'questline',
      ),
    ).toEqual([rows[0]])
  })

  it('treats scheduled as a virtual status backed by scheduled timestamps', () => {
    const rows: FeatureRow[] = [
      { id: 'future', status: 'created', scheduled_at: '2026-06-12T10:00:00.000Z' },
      { id: 'plain', status: 'created' },
    ]

    expect(filterAccountFeatureRows(rows, filters({ status: 'scheduled' }), 'reward')).toEqual([rows[0]])
  })

  it('filters loyalty rows by normalized search text and state', () => {
    const rows: FeatureRow[] = [
      { id: 'loyalty-a', loyaltySystemName: 'Weekend VIP', currentState: 'active' },
      { id: 'loyalty-b', loyaltySystemName: 'Silent retention', currentState: 'silent' },
    ]

    expect(filterAccountFeatureRows(rows, filters({ search: 'vip', stateFilter: 'active' }), 'loyalty')).toEqual([
      rows[0],
    ])
  })

  it('sorts numeric cells numerically before applying direction', () => {
    const rows: FeatureRow[] = [
      { id: 'large', current_xp: '100' },
      { id: 'small', current_xp: '20' },
      { id: 'mid', current_xp: '3' },
    ]

    expect(sortAccountFeatureRows(rows, 'current_xp', 'asc')).toEqual([rows[2], rows[1], rows[0]])
    expect(sortAccountFeatureRows(rows, 'current_xp', 'desc')).toEqual([rows[0], rows[1], rows[2]])
  })

  it('does not sort blank cells as numeric zero', () => {
    const rows: FeatureRow[] = [
      { id: 'zero', current_xp: '0' },
      { id: 'blank', current_xp: '' },
    ]

    expect(sortAccountFeatureRows(rows, 'current_xp', 'asc')).toEqual([rows[1], rows[0]])
  })
})
