import { describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import {
  LOYALTY_LEVELS,
  getLevelByRank,
  getLevelByXP,
  getNextLevel,
  calculateProgressPercentage,
} from '../loyaltyLevels'

describe('loyaltyLevels', () => {
  describe('LOYALTY_LEVELS data', () => {
    it('has 7 levels', () => {
      expect(LOYALTY_LEVELS).toHaveLength(7)
    })

    it('levels are sorted by rank ascending', () => {
      for (let i = 1; i < LOYALTY_LEVELS.length; i++) {
        expect(nth(LOYALTY_LEVELS, i).rank).toBeGreaterThan(nth(LOYALTY_LEVELS, i - 1).rank)
      }
    })

    it('XP thresholds are non-decreasing', () => {
      for (let i = 1; i < LOYALTY_LEVELS.length; i++) {
        expect(nth(LOYALTY_LEVELS, i).xpRequired).toBeGreaterThanOrEqual(nth(LOYALTY_LEVELS, i - 1).xpRequired ?? 0)
      }
    })

    it('first level requires 0 XP', () => {
      expect(nth(LOYALTY_LEVELS, 0).xpRequired).toBe(0)
    })
  })

  describe('getLevelByRank', () => {
    it('returns correct level for rank 1', () => {
      expect(getLevelByRank(1)?.name).toBe('Newcomer')
    })

    it('returns correct level for rank 7', () => {
      expect(getLevelByRank(7)?.name).toBe('Hall of Fame Icon')
    })

    it('returns undefined for non-existent rank', () => {
      expect(getLevelByRank(0)).toStrictEqual(undefined)
      expect(getLevelByRank(8)).toStrictEqual(undefined)
    })
  })

  describe('getLevelByXP', () => {
    it('returns Newcomer for 0 XP', () => {
      expect(getLevelByXP(0).name).toBe('Newcomer')
    })

    it('returns Newcomer for 9 XP (just below Rising Star threshold)', () => {
      expect(getLevelByXP(9).name).toBe('Newcomer')
    })

    it('returns Rising Star for exactly 10 XP', () => {
      expect(getLevelByXP(10).name).toBe('Rising Star')
    })

    it('returns Hall of Fame Icon for 10000+ XP', () => {
      expect(getLevelByXP(10000).name).toBe('Hall of Fame Icon')
      expect(getLevelByXP(99999).name).toBe('Hall of Fame Icon')
    })

    it('returns highest qualifying level for XP between thresholds', () => {
      // 500 is State Showstopper threshold, 2000 is next
      expect(getLevelByXP(1500).name).toBe('State Showstopper')
    })

    it('returns Newcomer for negative XP as fallback', () => {
      expect(getLevelByXP(-1).name).toBe('Newcomer')
    })
  })

  describe('getNextLevel', () => {
    it('returns Rising Star as next after Newcomer', () => {
      const newcomer = nth(LOYALTY_LEVELS, 0)
      expect(getNextLevel(newcomer)?.name).toBe('Rising Star')
    })

    it('returns undefined for max level', () => {
      const maxLevel = nth(LOYALTY_LEVELS, LOYALTY_LEVELS.length - 1)
      expect(getNextLevel(maxLevel)).toStrictEqual(undefined)
    })

    it('returns correct next for each level except max', () => {
      for (let i = 0; i < LOYALTY_LEVELS.length - 1; i++) {
        const next = getNextLevel(nth(LOYALTY_LEVELS, i))
        expect(next?.rank).toBe(nth(LOYALTY_LEVELS, i + 1).rank)
      }
    })
  })

  describe('calculateProgressPercentage', () => {
    it('returns 100 at max level', () => {
      const maxLevel = nth(LOYALTY_LEVELS, LOYALTY_LEVELS.length - 1)
      expect(calculateProgressPercentage(10000, maxLevel)).toBe(100)
    })

    it('returns 0 at the start of a level', () => {
      const level = nth(LOYALTY_LEVELS, 1) // Rising Star, xpRequired=10
      expect(calculateProgressPercentage(10, level)).toBe(0)
    })

    it('returns 50 at midpoint between levels', () => {
      const level = nth(LOYALTY_LEVELS, 1) // Rising Star, xpRequired=10, next=100
      // Midpoint: 10 + (100-10)/2 = 55
      expect(calculateProgressPercentage(55, level)).toBe(50)
    })

    it('clamps progress between 0 and 100', () => {
      const level = nth(LOYALTY_LEVELS, 0) // Newcomer, xpRequired=0, next=10
      expect(calculateProgressPercentage(-5, level)).toBe(0)
      expect(calculateProgressPercentage(15, level)).toBe(100) // Over threshold
    })

    it('returns 100 when exactly at next level threshold', () => {
      const level = nth(LOYALTY_LEVELS, 0) // Newcomer, next is Rising Star at 10
      expect(calculateProgressPercentage(10, level)).toBe(100)
    })
  })
})
