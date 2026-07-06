import { afterEach, describe, expect, it, vi } from 'vitest'
import type { DealPeriod } from '@/app/types/creator'
import { calculateMonthlyEarnings, validateDealHistory } from '@/app/utils/creatorEarnings'

const ACTIVE_DEAL: DealPeriod = {
  id: 'deal-active',
  startDate: '2026-02-01',
  endDate: null,
  revSharePercent: 10,
  fixedFee: 280,
}

describe('calculateMonthlyEarnings', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('includes fixed-fee contribution for completed days even when purchase keys are missing', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 10, 12, 0, 0))

    const purchasesByDay = {
      '2026-02-01': 100,
      '2026-02-03': 200,
    }

    // Completed days: 10 (Feb 1..10)
    // Rev share: (100 + 200) * 10% = 30
    // Fixed fee: (280 / 28) * 10 = 100
    expect(calculateMonthlyEarnings([ACTIVE_DEAL], purchasesByDay)).toBe(130)
  })

  it('ignores future-day purchase entries for the current month', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 10, 12, 0, 0))

    const purchasesByDay = {
      '2026-02-01': 100,
      '2026-02-20': 1000,
    }

    // Day 20 is in the future relative to Feb 10 and must not be counted.
    expect(calculateMonthlyEarnings([{ ...ACTIVE_DEAL, fixedFee: 0 }], purchasesByDay)).toBe(10)
  })

  it('returns total rounded to two decimal places', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 1, 12, 0, 0))

    const purchasesByDay = {
      '2026-02-01': 0.1,
    }

    expect(calculateMonthlyEarnings([{ ...ACTIVE_DEAL, fixedFee: 0, revSharePercent: 20 }], purchasesByDay)).toBe(0.02)
  })

  it('accepts an injected clock for deterministic current-month fixed-fee calculations', () => {
    const now = new Date(2026, 1, 10, 12, 0, 0)

    expect(calculateMonthlyEarnings([ACTIVE_DEAL], {}, undefined, now)).toBe(100)
  })
})

describe('validateDealHistory', () => {
  it('accepts contiguous inclusive periods where next starts the day after previous end', () => {
    const periods: DealPeriod[] = [
      {
        id: 'deal-1',
        startDate: '2026-02-01',
        endDate: '2026-02-10',
        revSharePercent: 10,
        fixedFee: 100,
      },
      {
        id: 'deal-2',
        startDate: '2026-02-11',
        endDate: null,
        revSharePercent: 12,
        fixedFee: 120,
      },
    ]

    expect(validateDealHistory(periods).valid).toBe(true)
  })

  it('flags overlap when next period starts on the same day the previous period ends', () => {
    const periods: DealPeriod[] = [
      {
        id: 'deal-1',
        startDate: '2026-02-01',
        endDate: '2026-02-10',
        revSharePercent: 10,
        fixedFee: 100,
      },
      {
        id: 'deal-2',
        startDate: '2026-02-10',
        endDate: null,
        revSharePercent: 12,
        fixedFee: 120,
      },
    ]

    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((error) => error.periodId === 'deal-2' && error.field === 'startDate')).toBe(true)
  })

  it('accepts empty deal history as valid', () => {
    expect(validateDealHistory([]).valid).toBe(true)
  })

  it('rejects revSharePercent outside 0-100 range', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-01-01', endDate: null, revSharePercent: 150, fixedFee: 0 },
    ]
    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'revSharePercent')).toBe(true)
  })

  it('rejects negative fixedFee', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-01-01', endDate: null, revSharePercent: 10, fixedFee: -50 },
    ]
    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'fixedFee')).toBe(true)
  })

  it('rejects period where startDate >= endDate', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-02-10', endDate: '2026-02-01', revSharePercent: 10, fixedFee: 0 },
    ]
    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.field === 'endDate' && e.message.includes('after start'))).toBe(true)
  })

  it('rejects gap between consecutive periods', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-01-01', endDate: '2026-01-10', revSharePercent: 10, fixedFee: 100 },
      { id: 'deal-2', startDate: '2026-01-15', endDate: null, revSharePercent: 12, fixedFee: 120 },
    ]
    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.message.includes('gap'))).toBe(true)
  })

  it('rejects multiple open-ended periods', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-01-01', endDate: null, revSharePercent: 10, fixedFee: 100 },
      { id: 'deal-2', startDate: '2026-02-01', endDate: null, revSharePercent: 12, fixedFee: 120 },
    ]
    const result = validateDealHistory(periods)
    expect(result.valid).toBe(false)
    expect(result.errors.some((e) => e.message.includes('ongoing'))).toBe(true)
  })

  it('accepts a single period with null endDate', () => {
    const periods: DealPeriod[] = [
      { id: 'deal-1', startDate: '2026-01-01', endDate: null, revSharePercent: 10, fixedFee: 100 },
    ]
    expect(validateDealHistory(periods).valid).toBe(true)
  })
})

describe('calculateMonthlyEarnings edge cases', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns 0 when deals array is empty', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 10, 12, 0, 0))

    expect(calculateMonthlyEarnings([], { '2026-02-01': 500 })).toBe(0)
  })

  it('returns 0 when purchases are empty and no fixed fee', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 10, 12, 0, 0))

    const deal: DealPeriod = {
      id: 'deal-1',
      startDate: '2026-02-01',
      endDate: null,
      revSharePercent: 10,
      fixedFee: 0,
    }
    expect(calculateMonthlyEarnings([deal], {})).toBe(0)
  })

  it('calculates fixed fee alone when no purchases exist', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 10, 12, 0, 0))

    const deal: DealPeriod = {
      id: 'deal-1',
      startDate: '2026-02-01',
      endDate: null,
      revSharePercent: 0,
      fixedFee: 280,
    }
    // 10 completed days in Feb, 28 days in month
    // 280 / 28 * 10 = 100
    expect(calculateMonthlyEarnings([deal], {})).toBe(100)
  })

  it('applies purchaseMultiplier when provided', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date(2026, 1, 1, 12, 0, 0))

    const deal: DealPeriod = {
      id: 'deal-1',
      startDate: '2026-02-01',
      endDate: null,
      revSharePercent: 10,
      fixedFee: 0,
    }
    // 100 * 2.0 * 10% = 20
    expect(calculateMonthlyEarnings([deal], { '2026-02-01': 100 }, 2.0)).toBe(20)
  })
})
