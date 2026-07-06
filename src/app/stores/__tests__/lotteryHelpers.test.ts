import { describe, expect, it, vi, afterEach, beforeEach } from 'vitest'
import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import { calculateCurrentPeriodBoundaries, generatePeriodId } from '../features/lotteryHelpers'

describe('generatePeriodId', () => {
  it('returns a string starting with "period-"', () => {
    const id = generatePeriodId()
    expect(id.startsWith('period-')).toBe(true)
  })

  it('uses injected rng for a stable suffix', () => {
    vi.useFakeTimers()
    try {
      vi.setSystemTime(new Date(1234))

      expect(generatePeriodId(() => 0)).toBe('period-1234-000000')
    } finally {
      vi.useRealTimers()
    }
  })

  it('generates unique IDs on consecutive calls', () => {
    const ids = new Set(Array.from({ length: 20 }, () => generatePeriodId()))
    expect(ids.size).toBe(20)
  })
})

describe('calculateCurrentPeriodBoundaries', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('aligns start to period interval boundary', () => {
    const periodMs = DEFAULT_LOTTERY_CONFIG.periodMinutes * 60 * 1000
    // Set time to middle of a period
    vi.setSystemTime(new Date(periodMs * 5 + periodMs / 2))

    const { startTime, endTime } = calculateCurrentPeriodBoundaries(DEFAULT_LOTTERY_CONFIG)

    expect(startTime).toBe(periodMs * 5)
    expect(endTime).toBe(periodMs * 6)
    expect(endTime - startTime).toBe(periodMs)
  })

  it('start is always <= now', () => {
    vi.setSystemTime(new Date('2026-03-15T12:34:56.789Z'))
    const { startTime } = calculateCurrentPeriodBoundaries(DEFAULT_LOTTERY_CONFIG)
    expect(startTime).toBeLessThanOrEqual(Date.now())
  })

  it('end is always > now', () => {
    vi.setSystemTime(new Date('2026-03-15T12:34:56.789Z'))
    const { endTime } = calculateCurrentPeriodBoundaries(DEFAULT_LOTTERY_CONFIG)
    expect(endTime).toBeGreaterThan(Date.now())
  })
})
