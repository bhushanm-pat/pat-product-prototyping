import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  getTimeDiff,
  formatCountdownCompact,
  formatCountdownVerbose,
  formatCountdownWithSuffix,
  formatExpirationRelative,
} from './timeFormatters'

describe('getTimeDiff', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns expired for an empty string', () => {
    const diff = getTimeDiff('')
    expect(diff.isExpired).toBe(true)
    expect(diff.totalMs).toBe(0)
  })

  it('returns expired for a past timestamp', () => {
    const pastTime = Date.now() - 60_000
    const diff = getTimeDiff(pastTime)
    expect(diff.isExpired).toBe(true)
    expect(diff.days).toBe(0)
    expect(diff.hours).toBe(0)
    expect(diff.minutes).toBe(0)
    expect(diff.seconds).toBe(0)
  })

  it('returns expired when target is exactly now', () => {
    const diff = getTimeDiff(Date.now())
    expect(diff.isExpired).toBe(true)
  })

  it('breaks down days/hours/minutes/seconds for a future timestamp', () => {
    // 2 days, 3 hours, 45 minutes, 30 seconds from now
    const ms = 2 * 86_400_000 + 3 * 3_600_000 + 45 * 60_000 + 30_000
    const diff = getTimeDiff(Date.now() + ms)

    expect(diff.isExpired).toBe(false)
    expect(diff.days).toBe(2)
    expect(diff.hours).toBe(3)
    expect(diff.minutes).toBe(45)
    expect(diff.seconds).toBe(30)
    expect(diff.totalMs).toBe(ms)
  })

  it('uses an injected current timestamp when provided', () => {
    const now = Date.UTC(2026, 5, 7, 12)
    const target = now + 3 * 3_600_000 + 4 * 60_000 + 5_000

    expect(getTimeDiff(target, now)).toEqual({
      totalMs: 3 * 3_600_000 + 4 * 60_000 + 5_000,
      days: 0,
      hours: 3,
      minutes: 4,
      seconds: 5,
      isExpired: false,
    })
  })

  it('accepts ISO date string input', () => {
    // 1 hour from now
    const diff = getTimeDiff('2026-03-15T13:00:00.000Z')
    expect(diff.isExpired).toBe(false)
    expect(diff.hours).toBe(1)
    expect(diff.minutes).toBe(0)
  })

  it('accepts Date object input', () => {
    const futureDate = new Date(Date.now() + 120_000) // 2 minutes
    const diff = getTimeDiff(futureDate)
    expect(diff.isExpired).toBe(false)
    expect(diff.minutes).toBe(2)
    expect(diff.seconds).toBe(0)
  })

  it('returns expired for NaN-producing input', () => {
    const diff = getTimeDiff('not-a-date')
    expect(diff.isExpired).toBe(true)
  })

  it('handles 1ms remaining without rounding to expired', () => {
    const diff = getTimeDiff(Date.now() + 1)
    expect(diff.isExpired).toBe(false)
    expect(diff.totalMs).toBe(1)
  })

  it('handles exactly 24 hours as 1 day 0 hours', () => {
    const diff = getTimeDiff(Date.now() + 86_400_000)
    expect(diff.days).toBe(1)
    expect(diff.hours).toBe(0)
    expect(diff.minutes).toBe(0)
    expect(diff.seconds).toBe(0)
  })
})

describe('formatCountdownCompact', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "Expired" for past times', () => {
    expect(formatCountdownCompact(Date.now() - 1000)).toBe('Expired')
  })

  it('returns "Expired" for invalid string input', () => {
    expect(formatCountdownCompact('')).toBe('Expired')
  })

  it('returns day+hour format when > 24 hours remain', () => {
    // 6 days 4 hours from now
    const ms = 6 * 86_400_000 + 4 * 3_600_000
    expect(formatCountdownCompact(Date.now() + ms)).toBe('6d 4h')
  })

  it('returns HH:MM:SS when < 24 hours remain', () => {
    // 5 hours 30 minutes 15 seconds
    const ms = 5 * 3_600_000 + 30 * 60_000 + 15_000
    expect(formatCountdownCompact(Date.now() + ms)).toBe('05:30:15')
  })

  it('zero-pads single digit values in HH:MM:SS format', () => {
    // 1 hour 2 minutes 3 seconds
    const ms = 1 * 3_600_000 + 2 * 60_000 + 3_000
    expect(formatCountdownCompact(Date.now() + ms)).toBe('01:02:03')
  })

  it('shows 0h in day format when no extra hours', () => {
    // Exactly 3 days
    expect(formatCountdownCompact(Date.now() + 3 * 86_400_000)).toBe('3d 0h')
  })

  it('shows 23:59:59 at just under 24 hours', () => {
    const ms = 23 * 3_600_000 + 59 * 60_000 + 59_000
    expect(formatCountdownCompact(Date.now() + ms)).toBe('23:59:59')
  })

  it('accepts a pre-computed TimeDiff', () => {
    const diff = getTimeDiff(Date.now() + 7200_000) // 2 hours
    expect(formatCountdownCompact(diff)).toBe('02:00:00')
  })
})

describe('formatCountdownVerbose', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "00:00" for expired times', () => {
    expect(formatCountdownVerbose(Date.now() - 1000)).toBe('00:00')
    expect(formatCountdownVerbose('')).toBe('00:00')
  })

  it('returns plural days for >= 2 days', () => {
    expect(formatCountdownVerbose(Date.now() + 5 * 86_400_000)).toBe('5 days')
  })

  it('returns "1 day" for exactly 1 day', () => {
    const ms = 1 * 86_400_000 + 30_000 // 1 day + 30s (still in the "1 day" bucket)
    expect(formatCountdownVerbose(Date.now() + ms)).toBe('1 day')
  })

  it('returns HH:MM:SS for 1+ hours remaining', () => {
    const ms = 2 * 3_600_000 + 15 * 60_000 + 45_000
    expect(formatCountdownVerbose(Date.now() + ms)).toBe('02:15:45')
  })

  it('returns MM:SS for less than 1 hour', () => {
    const ms = 45 * 60_000 + 10_000
    expect(formatCountdownVerbose(Date.now() + ms)).toBe('45:10')
  })

  it('returns 00:01 for 1 second remaining', () => {
    expect(formatCountdownVerbose(Date.now() + 1000)).toBe('00:01')
  })
})

describe('formatCountdownWithSuffix', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "Ended" for expired times', () => {
    expect(formatCountdownWithSuffix(Date.now() - 1000)).toBe('Ended')
  })

  it('returns "X days left" for >= 2 days', () => {
    expect(formatCountdownWithSuffix(Date.now() + 3 * 86_400_000)).toBe('3 days left')
  })

  it('returns "1 day left" for 1 day', () => {
    expect(formatCountdownWithSuffix(Date.now() + 86_400_000 + 60_000)).toBe('1 day left')
  })

  it('returns "HH:MM left" for < 1 day', () => {
    const ms = 5 * 3_600_000 + 30 * 60_000
    expect(formatCountdownWithSuffix(Date.now() + ms)).toBe('05:30 left')
  })
})

describe('formatExpirationRelative', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns "Expired" for past times', () => {
    expect(formatExpirationRelative(Date.now() - 1000)).toBe('Expired')
  })

  it('returns singular "day" for exactly 1 day', () => {
    expect(formatExpirationRelative(Date.now() + 86_400_000 + 60_000)).toBe('1 day')
  })

  it('returns plural "days" for multiple days', () => {
    expect(formatExpirationRelative(Date.now() + 3 * 86_400_000)).toBe('3 days')
  })

  it('returns "Xh Xm" for less than a day', () => {
    const ms = 3 * 3_600_000 + 45 * 60_000
    expect(formatExpirationRelative(Date.now() + ms)).toBe('3h 45m')
  })

  it('returns "0h 0m" for sub-minute remaining time', () => {
    expect(formatExpirationRelative(Date.now() + 30_000)).toBe('0h 0m')
  })
})
