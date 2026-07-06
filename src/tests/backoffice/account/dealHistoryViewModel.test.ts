import { describe, expect, it } from 'vitest'
import type { DealPeriod } from '@/shared/types/deal'
import {
  editingToPeriod,
  getDealPeriodStatusBadge,
  getDealPeriodStatus,
  getErrorsForDealPeriod,
  getNewDealPeriodErrors,
  getSuggestedDealStartDate,
  periodToEditing,
  sortDealPeriods,
  NEW_DEAL_PERIOD_BADGE,
} from '@/backoffice/components/pages/account/dealHistoryViewModel'

const makePeriod = (overrides: Partial<DealPeriod>): DealPeriod => ({
  id: overrides.id ?? 'period-1',
  startDate: overrides.startDate ?? '2024-01-01',
  endDate: overrides.endDate === undefined ? '2024-01-31' : overrides.endDate,
  revSharePercent: overrides.revSharePercent ?? 15,
  fixedFee: overrides.fixedFee ?? 500,
})

describe('dealHistoryViewModel', () => {
  it('converts deal periods to and from inline editing state', () => {
    const period = makePeriod({ endDate: null, revSharePercent: 12.5, fixedFee: 750 })
    const editing = periodToEditing(period)

    expect(editing).toEqual({
      id: 'period-1',
      startDate: '2024-01-01',
      endDate: '',
      revSharePercent: '12.5',
      fixedFee: '750',
    })
    expect(editingToPeriod({ ...editing, endDate: '   ', revSharePercent: 'bad', fixedFee: '' })).toEqual({
      id: 'period-1',
      startDate: '2024-01-01',
      endDate: null,
      revSharePercent: 0,
      fixedFee: 0,
    })
  })

  it('sorts periods without mutating input and suggests the next closed-period start date', () => {
    const periods = [
      makePeriod({ id: 'late', startDate: '2024-03-01', endDate: '2024-03-31' }),
      makePeriod({ id: 'early', startDate: '2024-01-01', endDate: '2024-01-31' }),
    ]

    expect(sortDealPeriods(periods).map((period) => period.id)).toEqual(['early', 'late'])
    expect(periods.map((period) => period.id)).toEqual(['late', 'early'])
    expect(getSuggestedDealStartDate(periods, '2024-04-15')).toBe('2024-04-01')
    expect(getSuggestedDealStartDate([], '2024-04-15')).toBe('2024-04-15')
    expect(getSuggestedDealStartDate([makePeriod({ endDate: null })], '2024-04-15')).toBe('2024-04-15')
  })

  it('derives lifecycle status from the supplied day', () => {
    expect(getDealPeriodStatus(makePeriod({ startDate: '2024-05-01' }), '2024-04-01')).toBe('scheduled')
    expect(getDealPeriodStatus(makePeriod({ endDate: '2024-02-01' }), '2024-03-01')).toBe('past')
    expect(getDealPeriodStatus(makePeriod({ endDate: null }), '2024-03-01')).toBe('active')
    expect({
      scheduled: getDealPeriodStatusBadge('scheduled'),
      past: getDealPeriodStatusBadge('past'),
      active: getDealPeriodStatusBadge('active'),
      newPeriod: NEW_DEAL_PERIOD_BADGE,
    }).toEqual({
      scheduled: { label: 'Scheduled', variant: 'info' },
      past: { label: 'Past', variant: 'secondary' },
      active: { label: 'Active', variant: 'success' },
      newPeriod: { label: 'New', variant: 'warning' },
    })
  })

  it('filters validation errors to the selected period and validates unsaved add rows', () => {
    const keepError = { periodId: 'keep', field: 'startDate', message: 'Overlap' }
    const errors = [keepError, { periodId: 'drop', field: 'fixedFee', message: 'Negative' }]

    expect(getErrorsForDealPeriod(errors, 'keep')).toEqual([keepError])
    expect(
      getNewDealPeriodErrors([makePeriod({ id: 'existing', startDate: '2024-01-01', endDate: '2024-01-31' })], {
        id: 'new',
        startDate: '2024-01-15',
        endDate: '2024-01-10',
        revSharePercent: '101',
        fixedFee: '0',
      }).map((error) => error.field),
    ).toEqual(['revSharePercent', 'endDate', 'startDate'])
  })
})
