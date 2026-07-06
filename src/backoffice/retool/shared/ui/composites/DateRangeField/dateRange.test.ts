import { describe, expect, it } from 'vitest'
import { constrainPopoverLeft, initialVisibleMonth, nextDateRangeSelection, type DateParts } from './dateRange'

const apr10: DateParts = { year: 2026, month: 4, day: 10 }
const apr12: DateParts = { year: 2026, month: 4, day: 12 }
const may1: DateParts = { year: 2026, month: 5, day: 1 }

describe('dateRange field helpers', () => {
  it('builds range selections from first pick, second pick, and reset pick', () => {
    expect(nextDateRangeSelection(null, null, apr10)).toEqual({ start: apr10, end: null })
    expect(nextDateRangeSelection(apr10, null, apr12)).toEqual({ start: apr10, end: apr12 })
    expect(nextDateRangeSelection(apr12, null, apr10)).toEqual({ start: apr10, end: null })
    expect(nextDateRangeSelection(apr10, apr12, may1)).toEqual({ start: may1, end: null })
  })

  it('chooses the initial visible month from start, end, then fallback', () => {
    expect(initialVisibleMonth(apr10, may1)).toEqual({ year: 2026, month: 4 })
    expect(initialVisibleMonth(null, may1)).toEqual({ year: 2026, month: 5 })
    expect(initialVisibleMonth(null, null, { year: 2027, month: 1, day: 2 })).toEqual({ year: 2027, month: 1 })
  })

  it('constrains the popover against right and left viewport edges', () => {
    expect(constrainPopoverLeft(100, 300, 900, 8)).toBe(0)
    expect(constrainPopoverLeft(100, 400, 360, 8)).toBe(-92)
    expect(constrainPopoverLeft(2, 200, 900, 8)).toBe(6)
  })
})
