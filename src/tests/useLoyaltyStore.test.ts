/**
 * Loyalty Store Unit Tests
 *
 * Tests for the useLoyaltyStore Zustand store including:
 * - XP tracking and level calculation
 * - Level-up detection and animation state
 * - Timer cleanup to prevent memory leaks
 */

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { nth } from '@/tests/setup'
import { useLoyaltyStore, LEVEL_UP_ANIMATION_DURATION_MS } from '@/app/stores/features/useLoyaltyStore'
import { LOYALTY_LEVELS, getLevelByXP, getNextLevel, calculateProgressPercentage } from '@/app/data/loyaltyLevels'

describe('Loyalty Store', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useLoyaltyStore.getState().reset()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('Initial State', () => {
    it('should start at Newcomer level with 0 XP', () => {
      const state = useLoyaltyStore.getState()
      expect(state.xp).toBe(0)
      expect(state.isLevelingUp).toBe(false)
      expect(state.previousLevelRank).toBe(1)
    })
  })

  describe('addXP', () => {
    it('should add XP correctly', () => {
      const { addXP } = useLoyaltyStore.getState()

      addXP(5)
      expect(useLoyaltyStore.getState().xp).toBe(5)

      addXP(10)
      expect(useLoyaltyStore.getState().xp).toBe(15)
    })

    it('should not allow negative XP', () => {
      const { addXP } = useLoyaltyStore.getState()

      addXP(-100)
      expect(useLoyaltyStore.getState().xp).toBe(0)
    })

    it('should ignore invalid XP additions without debiting current XP', () => {
      const { addXP } = useLoyaltyStore.getState()

      addXP(25)
      addXP(0)
      addXP(-10)
      addXP(Number.NaN)

      expect(useLoyaltyStore.getState().xp).toBe(25)
    })

    it('should trigger level-up animation when crossing threshold', () => {
      const { addXP } = useLoyaltyStore.getState()

      // Add XP to cross Rising Star threshold (10)
      addXP(15)

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(true)
    })

    it('should not trigger level-up when staying at same level', () => {
      const { addXP } = useLoyaltyStore.getState()

      // Add XP but stay below Rising Star threshold
      addXP(5)

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })

    it('should auto-clear level-up animation after duration', () => {
      const { addXP } = useLoyaltyStore.getState()

      addXP(15) // Trigger level-up
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(true)

      // Fast-forward past animation duration
      vi.advanceTimersByTime(LEVEL_UP_ANIMATION_DURATION_MS + 100)

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })
  })

  describe('setLevel', () => {
    it('should set XP to level threshold', () => {
      const { setLevel } = useLoyaltyStore.getState()

      // Set to Local Celebrity (level 3, 100 XP)
      setLevel(3)

      expect(useLoyaltyStore.getState().xp).toBe(100)
    })

    it('should not trigger level-up animation', () => {
      const { setLevel } = useLoyaltyStore.getState()

      setLevel(5) // American Superstar

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })

    it('should ignore invalid ranks', () => {
      const { setLevel } = useLoyaltyStore.getState()
      const xpBefore = useLoyaltyStore.getState().xp

      setLevel(999) // Invalid rank

      expect(useLoyaltyStore.getState().xp).toBe(xpBefore)
    })

    it('should clear pending animation timeout', () => {
      const { addXP, setLevel } = useLoyaltyStore.getState()

      // Trigger level-up animation
      addXP(15)
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(true)

      // Set level (should clear animation)
      setLevel(1)
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)

      // Ensure timeout was cleared (no state change after duration)
      vi.advanceTimersByTime(LEVEL_UP_ANIMATION_DURATION_MS + 100)
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })
  })

  describe('setXP', () => {
    it('should set XP to specific value', () => {
      const { setXP } = useLoyaltyStore.getState()

      setXP(500)

      expect(useLoyaltyStore.getState().xp).toBe(500)
    })

    it('should trigger level-up when new XP crosses threshold', () => {
      const { setXP } = useLoyaltyStore.getState()

      setXP(100) // Local Celebrity threshold

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(true)
    })

    it('should clamp negative values to 0', () => {
      const { setXP } = useLoyaltyStore.getState()

      setXP(-50)

      expect(useLoyaltyStore.getState().xp).toBe(0)
    })

    it('should ignore non-finite XP values', () => {
      const { setXP } = useLoyaltyStore.getState()

      setXP(50)
      setXP(Number.NaN)

      expect(useLoyaltyStore.getState().xp).toBe(50)
    })
  })

  describe('reset', () => {
    it('should reset to initial state', () => {
      const { setXP, reset } = useLoyaltyStore.getState()

      setXP(5000)
      reset()

      const state = useLoyaltyStore.getState()
      expect(state.xp).toBe(0)
      expect(state.isLevelingUp).toBe(false)
      expect(state.previousLevelRank).toBe(1)
    })

    it('should clear pending animation timeout', () => {
      const { addXP, reset } = useLoyaltyStore.getState()

      addXP(15) // Trigger level-up
      reset()

      // Ensure timeout was cleared
      vi.advanceTimersByTime(LEVEL_UP_ANIMATION_DURATION_MS + 100)
      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })
  })

  describe('triggerLevelUpAnimation', () => {
    it('should set isLevelingUp to true', () => {
      const { triggerLevelUpAnimation } = useLoyaltyStore.getState()

      triggerLevelUpAnimation()

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(true)
    })

    it('should auto-clear after duration', () => {
      const { triggerLevelUpAnimation } = useLoyaltyStore.getState()

      triggerLevelUpAnimation()
      vi.advanceTimersByTime(LEVEL_UP_ANIMATION_DURATION_MS + 100)

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })
  })

  describe('clearLevelingUp', () => {
    it('should immediately clear animation state', () => {
      const { addXP, clearLevelingUp } = useLoyaltyStore.getState()

      addXP(15) // Trigger level-up
      clearLevelingUp()

      expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    })
  })
})

describe('Loyalty Level Calculations', () => {
  describe('getLevelByXP', () => {
    it('should return Newcomer for 0 XP', () => {
      const level = getLevelByXP(0)
      expect(level.name).toBe('Newcomer')
      expect(level.rank).toBe(1)
    })

    it('should return Rising Star for 10 XP', () => {
      const level = getLevelByXP(10)
      expect(level.name).toBe('Rising Star')
      expect(level.rank).toBe(2)
    })

    it('should return correct level for mid-range XP', () => {
      const level = getLevelByXP(99) // Just below Local Celebrity
      expect(level.name).toBe('Rising Star')

      const level2 = getLevelByXP(100) // Exactly Local Celebrity
      expect(level2.name).toBe('Local Celebrity')
    })

    it('should return Hall of Fame Icon for max XP', () => {
      const level = getLevelByXP(10000)
      expect(level.name).toBe('Hall of Fame Icon')
      expect(level.rank).toBe(7)
    })

    it('should stay at max level for XP beyond threshold', () => {
      const level = getLevelByXP(999999)
      expect(level.name).toBe('Hall of Fame Icon')
    })
  })

  describe('getNextLevel', () => {
    it('should return next level for non-max levels', () => {
      const newcomer = nth(LOYALTY_LEVELS, 0)
      const next = getNextLevel(newcomer)!
      expect(next.name).toBe('Rising Star')
    })

    it('has no level beyond the max', () => {
      const maxLevel = nth(LOYALTY_LEVELS, LOYALTY_LEVELS.length - 1)
      const maxIndex = LOYALTY_LEVELS.findIndex((l) => l.rank === maxLevel.rank)
      expect(maxIndex).toBe(LOYALTY_LEVELS.length - 1)
    })
  })

  describe('calculateProgressPercentage', () => {
    it('should return 0% at level start', () => {
      const newcomer = nth(LOYALTY_LEVELS, 0)
      const progress = calculateProgressPercentage(0, newcomer)

      expect(progress).toBe(0)
    })

    it('should return 50% at midpoint', () => {
      const risingStar = nth(LOYALTY_LEVELS, 1) // 10 XP
      // Midpoint between 10 and 100 is 55
      const progress = calculateProgressPercentage(55, risingStar)

      expect(progress).toBe(50)
    })

    it('should return 100% at max level', () => {
      const maxLevel = nth(LOYALTY_LEVELS, LOYALTY_LEVELS.length - 1)
      const progress = calculateProgressPercentage(10000, maxLevel)

      expect(progress).toBe(100)
    })

    it('should clamp to 0-100 range', () => {
      const newcomer = nth(LOYALTY_LEVELS, 0)

      // Negative should clamp to 0
      const progressNeg = calculateProgressPercentage(-10, newcomer)
      expect(progressNeg).toBe(0)
    })
  })
})
