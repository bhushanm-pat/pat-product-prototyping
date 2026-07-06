/**
 * Progress Calculator Tests
 *
 * Tests for progress calculation logic based on spin results.
 */

import { describe, it, expect } from 'vitest'
import { calculateProgress, calculateProgressPercent, isProgressComplete } from '../utils/progressCalculator'

describe('calculateProgress', () => {
  describe('PLAY event', () => {
    it('increments by 1 for each spin', () => {
      const result = calculateProgress(5, 50, 'PLAY', { bet: 10, win: 0 })
      expect(result).toBe(6)
    })

    it('increments by 1 regardless of bet amount', () => {
      const result = calculateProgress(10, 50, 'PLAY', { bet: 100, win: 500 })
      expect(result).toBe(11)
    })

    it('caps at target (no overflow)', () => {
      const result = calculateProgress(49, 50, 'PLAY', { bet: 10, win: 0 })
      expect(result).toBe(50)

      const result2 = calculateProgress(50, 50, 'PLAY', { bet: 10, win: 0 })
      expect(result2).toBe(50)
    })
  })

  describe('WAGER event', () => {
    it('increments by bet amount', () => {
      const result = calculateProgress(100, 500, 'WAGER', { bet: 25, win: 0 })
      expect(result).toBe(125)
    })

    it('increments even with zero win', () => {
      const result = calculateProgress(200, 500, 'WAGER', { bet: 50, win: 0 })
      expect(result).toBe(250)
    })

    it('caps at target (no overflow)', () => {
      const result = calculateProgress(490, 500, 'WAGER', { bet: 50, win: 0 })
      expect(result).toBe(500)
    })

    it('handles large bet amounts', () => {
      const result = calculateProgress(0, 1000, 'WAGER', { bet: 500, win: 0 })
      expect(result).toBe(500)
    })
  })

  describe('WIN event', () => {
    it('increments by win amount when win > 0', () => {
      const result = calculateProgress(50, 200, 'WIN', { bet: 10, win: 30 })
      expect(result).toBe(80)
    })

    it('does NOT increment when win = 0', () => {
      const result = calculateProgress(50, 200, 'WIN', { bet: 10, win: 0 })
      expect(result).toBe(50)
    })

    it('caps at target (no overflow)', () => {
      const result = calculateProgress(180, 200, 'WIN', { bet: 10, win: 50 })
      expect(result).toBe(200)
    })

    it('handles exact target match', () => {
      const result = calculateProgress(150, 200, 'WIN', { bet: 10, win: 50 })
      expect(result).toBe(200)
    })
  })

  describe('edge cases', () => {
    it('handles zero current progress', () => {
      expect(calculateProgress(0, 50, 'PLAY', { bet: 1, win: 0 })).toBe(1)
      expect(calculateProgress(0, 500, 'WAGER', { bet: 100, win: 0 })).toBe(100)
      expect(calculateProgress(0, 200, 'WIN', { bet: 10, win: 75 })).toBe(75)
    })

    it('handles already at target', () => {
      expect(calculateProgress(50, 50, 'PLAY', { bet: 1, win: 0 })).toBe(50)
      expect(calculateProgress(500, 500, 'WAGER', { bet: 100, win: 0 })).toBe(500)
      expect(calculateProgress(200, 200, 'WIN', { bet: 10, win: 75 })).toBe(200)
    })
  })
})

describe('calculateProgressPercent', () => {
  it('calculates percentage correctly', () => {
    expect(calculateProgressPercent(25, 100)).toBe(25)
    expect(calculateProgressPercent(50, 100)).toBe(50)
    expect(calculateProgressPercent(75, 100)).toBe(75)
  })

  it('rounds to nearest integer', () => {
    expect(calculateProgressPercent(33, 100)).toBe(33)
    expect(calculateProgressPercent(1, 3)).toBe(33) // 33.33... rounds to 33
    expect(calculateProgressPercent(2, 3)).toBe(67) // 66.66... rounds to 67
  })

  it('caps at 100%', () => {
    expect(calculateProgressPercent(150, 100)).toBe(100)
  })

  it('returns 0 for zero target', () => {
    expect(calculateProgressPercent(50, 0)).toBe(0)
  })

  it('returns 0 for negative target', () => {
    expect(calculateProgressPercent(50, -10)).toBe(0)
  })

  it('returns 100 when current equals target', () => {
    expect(calculateProgressPercent(50, 50)).toBe(100)
  })

  it('returns 0 when current is 0', () => {
    expect(calculateProgressPercent(0, 50)).toBe(0)
  })
})

describe('isProgressComplete', () => {
  it('returns false when current < target', () => {
    expect(isProgressComplete(49, 50)).toBe(false)
    expect(isProgressComplete(0, 100)).toBe(false)
  })

  it('returns true when current equals target', () => {
    expect(isProgressComplete(50, 50)).toBe(true)
    expect(isProgressComplete(100, 100)).toBe(true)
  })

  it('returns true when current > target', () => {
    expect(isProgressComplete(51, 50)).toBe(true)
    expect(isProgressComplete(150, 100)).toBe(true)
  })

  it('handles zero values', () => {
    expect(isProgressComplete(0, 0)).toBe(true)
    expect(isProgressComplete(0, 50)).toBe(false)
  })
})
