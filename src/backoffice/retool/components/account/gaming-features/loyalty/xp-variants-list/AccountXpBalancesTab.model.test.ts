import { describe, expect, it } from 'vitest'
import type { FeatureRow } from '@/backoffice/retool/components/account/gaming-features/common/types'
import {
  buildXpAdjustmentPayload,
  filterActiveRows,
  isPositiveFiniteAmount,
  logColumnHeader,
  logsForVariant,
  rowNumber,
} from './AccountXpBalancesTab.model'

describe('AccountXpBalancesTab model', () => {
  it('builds prod add and deduct XP payloads from modal state', () => {
    const row: FeatureRow = { code: 'xp-weekend', variantCode: 'legacy-code' }

    expect(
      buildXpAdjustmentPayload({
        accountId: 101,
        adjustment: { action: 'Add', row },
        amount: '125',
        date: ' 2026-06-12 ',
      }),
    ).toEqual({
      accountId: 101,
      amount: 125,
      date: '2026-06-12',
      type: 'ADD',
      variantCode: 'xp-weekend',
    })
    expect(
      buildXpAdjustmentPayload({
        accountId: 101,
        adjustment: { action: 'Deduct', row },
        amount: '25',
        date: '',
      }),
    ).toEqual({
      accountId: 101,
      amount: 25,
      date: null,
      type: 'REMOVE',
      variantCode: 'xp-weekend',
    })
    expect(
      buildXpAdjustmentPayload({
        accountId: 101,
        adjustment: { action: 'Add', row },
        amount: '',
        date: '2026-06-12',
      }),
    ).toBeNull()
    expect(isPositiveFiniteAmount('0')).toBe(false)
    expect(isPositiveFiniteAmount(' ')).toBe(false)
    expect(isPositiveFiniteAmount('5')).toBe(true)
  })

  it('matches XP logs by variant id or variant code', () => {
    const rows: FeatureRow[] = [
      { id: 'by-id', variant_id: '7' },
      { id: 'by-code', variantCode: 'xp-weekend' },
      { id: 'other', variant_id: '8', variantCode: 'xp-other' },
    ]

    expect(logsForVariant(rows, { id: '7', code: 'xp-weekend' })).toEqual([rows[0], rows[1]])
  })

  it('filters balance rows by active state before shared search runs', () => {
    const rows: FeatureRow[] = [
      { id: 'active', active: true },
      { id: 'numeric-active', active: 1 },
      { id: 'string-numeric-active', active: '1' },
      { id: 'inactive', active: false },
      { id: 'numeric-inactive', active: 0 },
      { id: 'string-numeric-inactive', active: '0' },
      { id: 'malformed' },
    ]

    expect(filterActiveRows(rows, 'true')).toEqual([rows[0], rows[1], rows[2]])
    expect(filterActiveRows(rows, '1')).toEqual([rows[0], rows[1], rows[2]])
    expect(filterActiveRows(rows, 'false')).toEqual([rows[3], rows[4], rows[5]])
    expect(filterActiveRows(rows, '0')).toEqual([rows[3], rows[4], rows[5]])
    expect(filterActiveRows(rows, 'unexpected')).toEqual(rows)
  })

  it('normalizes row numbers and prod log column headers', () => {
    expect(rowNumber({ currentXp: '75', current_xp: 'bad' }, ['current_xp', 'currentXp'])).toBe(75)
    expect(rowNumber({ currentXp: '15', current_xp: '' }, ['current_xp', 'currentXp'])).toBe(15)
    expect(rowNumber({ currentXp: ['9'], current_xp: false }, ['current_xp', 'currentXp'])).toBe(0)
    expect(logColumnHeader('created_at')).toBe('Created at')
    expect(logColumnHeader('source_reference')).toBe('Source Reference')
  })
})
