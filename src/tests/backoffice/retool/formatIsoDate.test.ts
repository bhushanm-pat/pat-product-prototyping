import { describe, expect, it } from 'vitest'
import { formatIsoAsDate, formatIsoAsDateTime } from '@/backoffice/retool/shared/datetime'

describe('formatIsoDate', () => {
  it('formats valid ISO timestamps in UTC date and date-time forms', () => {
    expect(formatIsoAsDate('2026-03-04T05:06:07.000Z')).toBe('2026-03-04')
    expect(formatIsoAsDateTime('2026-03-04T05:06:07.000Z')).toBe('2026-03-04 05:06')
  })

  it('preserves the existing empty and invalid input fallbacks', () => {
    expect(formatIsoAsDate(null)).toBe('')
    expect(formatIsoAsDate(undefined)).toBe('')
    expect(formatIsoAsDate('')).toBe('')
    expect(formatIsoAsDate('not-a-date')).toBe('not-a-date')
    expect(formatIsoAsDateTime('2026-02-31T00:00:00.000Z')).toBe('2026-02-31T00:00:00.000Z')
  })
})
