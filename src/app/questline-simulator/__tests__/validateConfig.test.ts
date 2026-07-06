/**
 * Validate Config Tests
 *
 * Tests for questline configuration validation.
 */

import { describe, it, expect } from 'vitest'
import { validateConfig, isSimpleQuest } from '../utils/validateConfig'
import { DURATION_OPTIONS, DEFAULT_CLAIM_WINDOW_MINUTES } from '../constants'
import type { QuestlineConfig } from '../types'

// Helper to create a valid config for testing
function createValidConfig(overrides: Partial<QuestlineConfig> = {}): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [
      { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    ],
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    durationMinutes: 5, // Use valid duration from DURATION_OPTIONS
    claimWindowMinutes: DEFAULT_CLAIM_WINDOW_MINUTES,
    ...overrides,
  }
}

describe('validateConfig', () => {
  describe('quest count validation', () => {
    it('passes with 1 quest (simple quest)', () => {
      const config = createValidConfig()
      const result = validateConfig(config)
      expect(result.success).toBe(true)
      expect(result.errors).toHaveLength(0)
    })

    it('passes with 10 quests (max)', () => {
      const config = createValidConfig({
        quests: Array.from({ length: 10 }, () => ({
          progressEvent: 'PLAY' as const,
          target: 5,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        })),
      })
      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('fails with 0 quests', () => {
      const config = createValidConfig({ quests: [] })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('At least one quest is required')
    })

    it('fails with 11 quests (over max)', () => {
      const config = createValidConfig({
        quests: Array.from({ length: 11 }, () => ({
          progressEvent: 'PLAY' as const,
          target: 5,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        })),
      })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Maximum 10 quests allowed')
    })
  })

  describe('duration validation', () => {
    it.each(DURATION_OPTIONS)('passes with valid duration %s', (duration) => {
      const config = createValidConfig({ durationMinutes: duration })
      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('fails with invalid duration', () => {
      const config = createValidConfig({ durationMinutes: 45 })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain(`Duration must be one of: ${DURATION_OPTIONS.join(', ')} minutes`)
    })

    it('fails with zero duration', () => {
      const config = createValidConfig({ durationMinutes: 0 })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
    })
  })

  describe('bonus reward validation', () => {
    it('passes with at least one bonus reward type', () => {
      expect(
        validateConfig(
          createValidConfig({
            bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          }),
        ).success,
      ).toBe(true)

      expect(
        validateConfig(
          createValidConfig({
            bonusReward: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          }),
        ).success,
      ).toBe(true)

      expect(
        validateConfig(
          createValidConfig({
            bonusReward: { gc: false, sc: false, freeSpins: true, collectiblePack: false },
          }),
        ).success,
      ).toBe(true)

      expect(
        validateConfig(
          createValidConfig({
            bonusReward: { gc: true, sc: true, freeSpins: true, collectiblePack: false },
          }),
        ).success,
      ).toBe(true)

      expect(
        validateConfig(
          createValidConfig({
            bonusReward: { gc: false, sc: false, freeSpins: false, collectiblePack: false, avatarFrame: true },
          }),
        ).success,
      ).toBe(true)
    })

    it('fails with no bonus reward types', () => {
      const config = createValidConfig({
        bonusReward: { gc: false, sc: false, freeSpins: false, collectiblePack: false },
      })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Bonus reward must have at least one type selected')
    })
  })

  describe('per-quest reward validation', () => {
    it('does NOT validate per-quest rewards for simple quest (1 quest)', () => {
      // Simple quests only have bonus reward, so per-quest rewards are ignored
      const config = createValidConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })
      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('validates per-quest rewards for questlines (2+ quests)', () => {
      const config = createValidConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Quest 2 must have at least one reward type')
    })

    it('passes when all quests in questline have rewards', () => {
      const config = createValidConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WIN',
            target: 100,
            rewards: { gc: false, sc: false, freeSpins: true, collectiblePack: false },
          },
        ],
      })
      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })
  })

  describe('quest target validation', () => {
    it('fails when quest target is non-positive or non-finite', () => {
      for (const target of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
        const config = createValidConfig({
          quests: [
            {
              progressEvent: 'WAGER',
              target,
              rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
            },
          ],
        })

        const result = validateConfig(config)
        expect(result.success).toBe(false)
        expect(result.errors).toContain('Quest 1 target must be greater than 0')
      }
    })
  })

  describe('sequential slim validation', () => {
    it('passes with 2+ quests, valid initial unlock count, and no quest over 3 rewards', () => {
      const config = createValidConfig({
        visualStyle: 'sequential_slim',
        initialUnlockedCount: 2,
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: true },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const result = validateConfig(config)
      expect(result.success).toBe(true)
    })

    it('fails with fewer than 2 quests', () => {
      const result = validateConfig(createValidConfig({ visualStyle: 'sequential_slim' }))

      expect(result.success).toBe(false)
      expect(result.errors).toContain('Sequential Slim questlines require at least 2 quests')
    })

    it('fails when initial unlocked count exceeds quest count', () => {
      const config = createValidConfig({
        visualStyle: 'sequential_slim',
        initialUnlockedCount: 3,
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Initial unlocked count must be between 1 and the quest count')
    })

    it('fails when initial unlocked count is non-finite', () => {
      const config = createValidConfig({
        visualStyle: 'sequential_slim',
        initialUnlockedCount: Number.NaN,
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Initial unlocked count must be between 1 and the quest count')
    })

    it('fails when any quest has more than 3 enabled rewards', () => {
      const config = createValidConfig({
        visualStyle: 'sequential_slim',
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: true, freeSpins: true, collectiblePack: true },
          },
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Sequential Slim Quest items cannot have more than 3 rewards. Quest #1 has 4.')
    })
  })

  describe('multiple errors', () => {
    it('returns all validation errors at once', () => {
      const config: QuestlineConfig = {
        visualStyle: 'normal',
        quests: [],
        bonusReward: { gc: false, sc: false, freeSpins: false, collectiblePack: false },
        durationMinutes: 100,
        claimWindowMinutes: 0,
      }
      const result = validateConfig(config)
      expect(result.success).toBe(false)
      expect(result.errors.length >= 3).toBe(true)
    })
  })
})

describe('isSimpleQuest', () => {
  it('returns true for 1 quest', () => {
    const config = createValidConfig({
      quests: [
        {
          progressEvent: 'PLAY',
          target: 5,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    expect(isSimpleQuest(config)).toBe(true)
  })

  it('returns false for 2+ quests', () => {
    const config = createValidConfig({
      quests: [
        {
          progressEvent: 'PLAY',
          target: 5,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
        {
          progressEvent: 'WAGER',
          target: 100,
          rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
      ],
    })
    expect(isSimpleQuest(config)).toBe(false)
  })

  it('returns false for empty quests', () => {
    const config = createValidConfig({ quests: [] })
    expect(isSimpleQuest(config)).toBe(false)
  })
})
