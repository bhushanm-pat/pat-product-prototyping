/**
 * Tests for getQuestlineEntryStatus
 *
 * Verifies the production-matching logic for determining questline icon status.
 */

import { describe, it, expect } from 'vitest'
import { getQuestlineEntryStatus, shouldShowQuestlineIcon } from '../utils/getQuestlineEntryStatus'
import type { ActiveQuest, ActiveQuestline, QuestlineConfig } from '../types'

// Helper to create a test questline
function createTestQuestline(overrides: Partial<ActiveQuestline> = {}): ActiveQuestline {
  const now = Date.now()

  const defaultConfig: QuestlineConfig = {
    visualStyle: 'normal',
    durationMinutes: 60,
    claimWindowMinutes: 5,
    quests: [
      { progressEvent: 'PLAY', target: 10, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    ],
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
  }

  return {
    config: defaultConfig,
    startedAt: now - 30 * 60 * 1000, // Started 30 min ago
    expiresAt: now + 30 * 60 * 1000, // Expires in 30 min
    allQuestsCompletedAt: 0, // 0 means not completed
    quests: [
      {
        status: 'in_progress',
        progressCurrent: 5,
        progressTarget: 10,
        progressEvent: 'PLAY',
        title: 'Test Quest',
        description: 'Test description',
        rewards: [],
      },
    ] as ActiveQuest[],
    bonusReward: {
      claimed: false,
      rewards: [],
    },
    ...overrides,
  }
}

describe('getQuestlineEntryStatus', () => {
  it('returns in_progress for malformed empty-quest questline in active phase', () => {
    const questline = createTestQuestline({
      quests: [],
      bonusReward: {
        claimed: false,
        rewards: [],
      },
    })

    expect(getQuestlineEntryStatus(questline)).toBe('in_progress')
  })

  describe('in_progress status', () => {
    it('returns in_progress for active questline with no completed quests', () => {
      const questline = createTestQuestline()
      expect(getQuestlineEntryStatus(questline)).toBe('in_progress')
    })

    it('returns in_progress when quest is partially complete', () => {
      const questline = createTestQuestline({
        quests: [
          {
            status: 'in_progress',
            progressCurrent: 5,
            progressTarget: 10,
            progressEvent: 'PLAY',
            title: 'Test Quest',
            description: 'Test',
            rewards: [],
          },
        ] as ActiveQuest[],
      })

      expect(getQuestlineEntryStatus(questline)).toBe('in_progress')
    })
  })

  describe('unclaimed status', () => {
    it('returns unclaimed when quest is complete but reward not claimed', () => {
      const questline = createTestQuestline({
        quests: [
          {
            status: 'unclaimed',
            progressCurrent: 10,
            progressTarget: 10,
            progressEvent: 'PLAY',
            title: 'Test Quest',
            description: 'Test',
            rewards: [],
          },
        ] as ActiveQuest[],
      })

      expect(getQuestlineEntryStatus(questline)).toBe('unclaimed')
    })

    it('returns unclaimed when bonus is unlocked but not claimed', () => {
      const questline = createTestQuestline({
        allQuestsCompletedAt: Date.now() - 1000,
        quests: [
          {
            status: 'completed',
            progressCurrent: 10,
            progressTarget: 10,
            progressEvent: 'PLAY',
            title: 'Test Quest',
            description: 'Test',
            rewards: [],
          },
        ] as ActiveQuest[],
        bonusReward: {
          claimed: false,
          rewards: [],
        },
      })

      expect(getQuestlineEntryStatus(questline)).toBe('unclaimed')
    })
  })

  describe('completed status', () => {
    it('returns completed when all rewards are claimed and expired', () => {
      const now = Date.now()
      const questline = createTestQuestline({
        expiresAt: now - 1000, // Expired
        allQuestsCompletedAt: now - 10000,
        quests: [
          {
            status: 'completed',
            progressCurrent: 10,
            progressTarget: 10,
            progressEvent: 'PLAY',
            title: 'Test Quest',
            description: 'Test',
            rewards: [],
          },
        ] as ActiveQuest[],
        bonusReward: {
          claimed: true,
          rewards: [],
        },
      })

      expect(getQuestlineEntryStatus(questline)).toBe('completed')
    })
  })

  describe('expired status', () => {
    it('returns expired when time has passed with uncompleted quests', () => {
      const now = Date.now()
      const questline = createTestQuestline({
        config: {
          visualStyle: 'normal',
          durationMinutes: 60,
          claimWindowMinutes: 0, // No claim window - expires immediately
          quests: [
            {
              progressEvent: 'PLAY',
              target: 10,
              rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
            },
          ],
          bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
        expiresAt: now - 1000, // Expired
      })

      expect(getQuestlineEntryStatus(questline)).toBe('expired')
    })

    it('returns expired when claim window has passed with unclaimed rewards', () => {
      const now = Date.now()
      const claimWindowMinutes = 5
      const questline = createTestQuestline({
        config: {
          visualStyle: 'normal',
          durationMinutes: 60,
          claimWindowMinutes,
          quests: [
            {
              progressEvent: 'PLAY',
              target: 10,
              rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
            },
          ],
          bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
        },
        // Claim window expired
        expiresAt: now - (claimWindowMinutes + 1) * 60 * 1000,
        allQuestsCompletedAt: now - (claimWindowMinutes + 10) * 60 * 1000,
        quests: [
          {
            status: 'unclaimed',
            progressCurrent: 10,
            progressTarget: 10,
            progressEvent: 'PLAY',
            title: 'Test Quest',
            description: 'Test',
            rewards: [],
          },
        ] as ActiveQuest[],
      })

      expect(getQuestlineEntryStatus(questline)).toBe('expired')
    })
  })
})

describe('shouldShowQuestlineIcon', () => {
  it('always returns true when showInactive is true (default)', () => {
    const activeQuestline = createTestQuestline()
    const expiredQuestline = createTestQuestline({ expiresAt: Date.now() - 1000 })

    expect(shouldShowQuestlineIcon(activeQuestline)).toBe(true)
    expect(shouldShowQuestlineIcon(expiredQuestline)).toBe(true)
    expect(shouldShowQuestlineIcon(activeQuestline, true)).toBe(true)
    expect(shouldShowQuestlineIcon(expiredQuestline, true)).toBe(true)
  })

  it('returns true for in_progress when showInactive is false', () => {
    const questline = createTestQuestline()
    expect(shouldShowQuestlineIcon(questline, false)).toBe(true)
  })

  it('returns true for unclaimed when showInactive is false', () => {
    const questline = createTestQuestline({
      quests: [
        {
          status: 'unclaimed',
          progressCurrent: 10,
          progressTarget: 10,
          progressEvent: 'PLAY',
          title: 'Test Quest',
          description: 'Test',
          rewards: [],
        },
      ] as ActiveQuest[],
    })

    expect(shouldShowQuestlineIcon(questline, false)).toBe(true)
  })

  it('returns false for expired when showInactive is false', () => {
    const now = Date.now()
    const questline = createTestQuestline({
      config: {
        visualStyle: 'normal',
        durationMinutes: 60,
        claimWindowMinutes: 0, // No claim window - expires immediately
        quests: [
          {
            progressEvent: 'PLAY',
            target: 10,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
      },
      expiresAt: now - 1000, // Expired
    })
    expect(shouldShowQuestlineIcon(questline, false)).toBe(false)
  })

  it('returns false for completed when showInactive is false', () => {
    const now = Date.now()
    const questline = createTestQuestline({
      expiresAt: now - 1000,
      allQuestsCompletedAt: now - 10000,
      quests: [
        {
          status: 'completed',
          progressCurrent: 10,
          progressTarget: 10,
          progressEvent: 'PLAY',
          title: 'Test Quest',
          description: 'Test',
          rewards: [],
        },
      ] as ActiveQuest[],
      bonusReward: {
        claimed: true,
        rewards: [],
      },
    })

    expect(shouldShowQuestlineIcon(questline, false)).toBe(false)
  })
})
