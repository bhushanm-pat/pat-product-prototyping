/**
 * Phase Lifecycle Integration Tests
 *
 * Tests the three-phase questline lifecycle: active → claim → expired
 * These tests verify that the store and selectors correctly handle phase transitions.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { useQuestlineRegistry } from '../stores/useQuestlineRegistry'
import { calculatePhase, getTimerTarget, getTimerLabel } from '../utils/calculatePhase'
import { getDisplayStatus, isQuestClaimable } from '../utils/getDisplayStatus'
import type { QuestlineConfig } from '../types'

// Test questline ID
const TEST_ID = 'test-questline'

/**
 * Creates a valid questline config for testing
 */
function createTestConfig(overrides: Partial<QuestlineConfig> = {}): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [
      { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
      { progressEvent: 'PLAY', target: 5, rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false } },
    ],
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    durationMinutes: 5,
    claimWindowMinutes: 5,
    ...overrides,
  }
}

describe('calculatePhase', () => {
  const NOW = 1000000000000 // Fixed timestamp
  const FIVE_MINUTES = 5 * 60 * 1000

  describe('active phase', () => {
    it('returns active when now is before expiresAt', () => {
      const expiresAt = NOW + FIVE_MINUTES
      const phase = calculatePhase(expiresAt, 0, 5, NOW)
      expect(phase).toBe('active')
    })

    it('returns active when now equals expiresAt - 1ms (boundary)', () => {
      const expiresAt = NOW + 1
      const phase = calculatePhase(expiresAt, 0, 5, NOW)
      expect(phase).toBe('active')
    })
  })

  describe('claim phase', () => {
    it('returns claim when now is after expiresAt but within claim window', () => {
      const expiresAt = NOW - 1000 // 1 second ago
      const phase = calculatePhase(expiresAt, 0, 5, NOW)
      expect(phase).toBe('claim')
    })

    it('returns claim at exact expiresAt boundary', () => {
      const expiresAt = NOW // Exactly now
      const phase = calculatePhase(expiresAt, 0, 5, NOW + 1) // 1ms after
      expect(phase).toBe('claim')
    })

    it('returns claim when all quests completed early (triggers early claim phase)', () => {
      const expiresAt = NOW + FIVE_MINUTES // 5 minutes in future
      const allQuestsCompletedAt = NOW - 1000 // Completed 1 second ago
      const phase = calculatePhase(expiresAt, allQuestsCompletedAt, 5, NOW)
      expect(phase).toBe('claim')
    })

    it('uses earliest of completion or expiry for claim phase start', () => {
      const expiresAt = NOW + FIVE_MINUTES
      const allQuestsCompletedAt = NOW - 2 * 60 * 1000 // 2 minutes ago
      // Claim window is 5 minutes from completion, so 3 minutes left
      const phase = calculatePhase(expiresAt, allQuestsCompletedAt, 5, NOW)
      expect(phase).toBe('claim')
    })
  })

  describe('expired phase', () => {
    it('returns expired when past claim window', () => {
      const expiresAt = NOW - 10 * 60 * 1000 // 10 minutes ago
      const phase = calculatePhase(expiresAt, 0, 5, NOW)
      expect(phase).toBe('expired')
    })

    it('returns expired when claimWindowMinutes is 0', () => {
      const expiresAt = NOW - 1 // 1ms ago
      const phase = calculatePhase(expiresAt, 0, 0, NOW)
      expect(phase).toBe('expired')
    })

    it('returns expired at exact claim deadline boundary + 1ms', () => {
      const expiresAt = NOW - FIVE_MINUTES - 1 // Just past claim window
      const phase = calculatePhase(expiresAt, 0, 5, NOW)
      expect(phase).toBe('expired')
    })
  })
})

describe('getTimerTarget', () => {
  const NOW = 1000000000000
  const FIVE_MINUTES = 5 * 60 * 1000

  it('returns expiresAt during active phase', () => {
    const expiresAt = NOW + FIVE_MINUTES
    const target = getTimerTarget(expiresAt, 0, 5, 'active')
    expect(target).toBe(expiresAt)
  })

  it('returns claim deadline during claim phase', () => {
    const expiresAt = NOW - 1000 // 1 second ago
    const target = getTimerTarget(expiresAt, 0, 5, 'claim')
    expect(target).toBe(expiresAt + FIVE_MINUTES)
  })

  it('uses early completion time for claim deadline', () => {
    const expiresAt = NOW + FIVE_MINUTES
    const allQuestsCompletedAt = NOW - 60 * 1000 // 1 minute ago
    const target = getTimerTarget(expiresAt, allQuestsCompletedAt, 5, 'claim')
    expect(target).toBe(allQuestsCompletedAt + FIVE_MINUTES)
  })

  it('returns 0 during expired phase', () => {
    const target = getTimerTarget(NOW, 0, 5, 'expired')
    expect(target).toBe(0)
  })
})

describe('getTimerLabel', () => {
  it('returns "Time left" for active phase', () => {
    expect(getTimerLabel('active')).toBe('Time left')
  })

  it('returns "Claim by" for claim phase', () => {
    expect(getTimerLabel('claim')).toBe('Claim by')
  })

  it('returns "Expired" for expired phase', () => {
    expect(getTimerLabel('expired')).toBe('Expired')
  })
})

describe('getDisplayStatus', () => {
  describe('active phase', () => {
    it('returns status unchanged', () => {
      expect(getDisplayStatus('locked', 'active')).toBe('locked')
      expect(getDisplayStatus('in_progress', 'active')).toBe('in_progress')
      expect(getDisplayStatus('unclaimed', 'active')).toBe('unclaimed')
      expect(getDisplayStatus('completed', 'active')).toBe('completed')
    })
  })

  describe('claim phase', () => {
    it('returns missed for in_progress quests', () => {
      expect(getDisplayStatus('in_progress', 'claim')).toBe('missed')
    })

    it('keeps unclaimed as unclaimed (can still claim)', () => {
      expect(getDisplayStatus('unclaimed', 'claim')).toBe('unclaimed')
    })

    it('keeps completed as completed', () => {
      expect(getDisplayStatus('completed', 'claim')).toBe('completed')
    })

    it('keeps locked as locked', () => {
      expect(getDisplayStatus('locked', 'claim')).toBe('locked')
    })
  })

  describe('expired phase', () => {
    it('returns missed for in_progress quests', () => {
      expect(getDisplayStatus('in_progress', 'expired')).toBe('missed')
    })

    it('returns missed for unclaimed quests (forfeited)', () => {
      expect(getDisplayStatus('unclaimed', 'expired')).toBe('missed')
    })

    it('keeps completed as completed', () => {
      expect(getDisplayStatus('completed', 'expired')).toBe('completed')
    })

    it('keeps locked as locked', () => {
      expect(getDisplayStatus('locked', 'expired')).toBe('locked')
    })
  })
})

describe('isQuestClaimable', () => {
  it('returns true for unclaimed in active phase', () => {
    expect(isQuestClaimable('unclaimed', 'active')).toBe(true)
  })

  it('returns true for unclaimed in claim phase', () => {
    expect(isQuestClaimable('unclaimed', 'claim')).toBe(true)
  })

  it('returns false for unclaimed in expired phase', () => {
    expect(isQuestClaimable('unclaimed', 'expired')).toBe(false)
  })

  it('returns false for non-unclaimed statuses', () => {
    expect(isQuestClaimable('locked', 'active')).toBe(false)
    expect(isQuestClaimable('in_progress', 'active')).toBe(false)
    expect(isQuestClaimable('completed', 'active')).toBe(false)
  })
})

describe('Store: Phase-Aware Actions', () => {
  const BASE_TIME = 1000000000000 // Fixed base time for all tests

  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(BASE_TIME)
    useQuestlineRegistry.getState().clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('recordSpin', () => {
    it('applies progress during active phase', () => {
      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      const result = recordSpin(TEST_ID, { bet: 10, win: 0 })
      expect(result.applied).toBe(true)

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(questline?.quests[0]!.progressCurrent).toBe(1)
    })

    it('blocks progress during claim phase', () => {
      const { create, recordSpin } = useQuestlineRegistry.getState()
      // Use minimum valid duration (5 min) and advance past it
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      // Verify questline was created
      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(true)

      // Fast-forward past expiresAt into claim phase
      vi.advanceTimersByTime(6 * 60 * 1000) // 6 minutes later (past 5 min expiry)

      const result = recordSpin(TEST_ID, { bet: 10, win: 0 })
      expect(result.applied).toBe(false)
      expect(result.reason).toBe('claim_phase')
    })

    it('blocks progress during expired phase', () => {
      const { create, recordSpin } = useQuestlineRegistry.getState()
      // Use minimum valid duration (5 min) with short claim window
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      // Fast-forward past both expiresAt AND claim window
      vi.advanceTimersByTime(15 * 60 * 1000) // 15 minutes later (past 5+5=10 min)

      const result = recordSpin(TEST_ID, { bet: 10, win: 0 })
      expect(result.applied).toBe(false)
      expect(result.reason).toBe('expired')
    })

    it('sets allQuestsCompletedAt when last quest reaches unclaimed', () => {
      const { create, recordSpin } = useQuestlineRegistry.getState()
      // Single quest config for simplicity
      create(
        TEST_ID,
        createTestConfig({
          quests: [
            {
              progressEvent: 'PLAY',
              target: 2,
              rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
            },
          ],
        }),
      )

      // Complete the quest
      recordSpin(TEST_ID, { bet: 10, win: 0 })
      recordSpin(TEST_ID, { bet: 10, win: 0 })

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect((questline?.allQuestsCompletedAt ?? 0) > 0).toBe(true)
    })
  })

  describe('claimQuestReward', () => {
    it('allows claiming during active phase', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createTestConfig())

      // Complete quest 1
      for (let i = 0; i < 5; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(true)
    })

    it('allows claiming during claim phase', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      // Use minimum valid duration
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      // Complete quest 1
      for (let i = 0; i < 5; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Fast-forward to claim phase (past 5 min expiry, within claim window)
      vi.advanceTimersByTime(6 * 60 * 1000)

      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(true)
    })

    it('blocks claiming during expired phase', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      // Use minimum valid duration with short claim window
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      // Complete quest 1
      for (let i = 0; i < 5; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Fast-forward past both expiry AND claim window
      vi.advanceTimersByTime(15 * 60 * 1000)

      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
    })

    it('unlocks next quest when previous reaches 100% progress (not when claimed)', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createTestConfig())

      // Complete quest 0 (reach 100% progress)
      for (let i = 0; i < 5; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Quest 1 should already be unlocked (before claiming)
      let questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(questline?.quests[0]!.status).toBe('unclaimed')
      expect(questline?.quests[1]!.status).toBe('in_progress') // Unlocked on 100%, not on claim

      // Claim quest 0
      claimQuestReward(TEST_ID, 0)

      // Quest 1 remains in_progress
      questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(questline?.quests[1]!.status).toBe('in_progress')
    })

    it('next quest is already unlocked when claim phase starts (unlocked on 100% progress)', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      // Use valid duration
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 5 }))

      // Complete quest 0 during active phase (this unlocks quest 1)
      for (let i = 0; i < 5; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Quest 0 is unclaimed, Quest 1 is already in_progress (unlocked on 100%)
      expect(useQuestlineRegistry.getState().items.get(TEST_ID)?.quests[0]!.status).toBe('unclaimed')
      expect(useQuestlineRegistry.getState().items.get(TEST_ID)?.quests[1]!.status).toBe('in_progress')

      // Fast-forward to claim phase (past 5 min expiry but within claim window)
      vi.advanceTimersByTime(6 * 60 * 1000)

      // Claim quest 0 during claim phase
      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(true)

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      // Quest 1 was already in_progress before we entered claim phase
      expect(questline?.quests[1]!.status).toBe('in_progress')
    })
  })

  describe('claimBonusReward', () => {
    it('allows claiming bonus during active phase when all quests completed', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createTestConfig())

      // Complete and claim all quests
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 0)
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 1)

      const result = claimBonusReward(TEST_ID)
      expect(result.success).toBe(true)
    })

    it('allows claiming bonus during claim phase', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      // Use a longer claim window since early completion triggers claim phase immediately
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 10 }))

      // Complete and claim all quests during active phase
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 0)
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 1)

      // At this point allQuestsCompletedAt is set, so we're in claim phase already!
      // Just advance a short time to confirm we're still in claim phase
      vi.advanceTimersByTime(1 * 60 * 1000)

      const result = claimBonusReward(TEST_ID)
      expect(result.success).toBe(true)
    })

    it('blocks claiming bonus during expired phase', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      // Longer duration so we have time to complete quests
      create(TEST_ID, createTestConfig({ durationMinutes: 5, claimWindowMinutes: 1 }))

      // Complete and claim all quests during active phase
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 0)
      for (let i = 0; i < 5; i++) recordSpin(TEST_ID, { bet: 10, win: 0 })
      claimQuestReward(TEST_ID, 1)

      // Fast-forward past both expiresAt AND claim window
      vi.advanceTimersByTime(10 * 60 * 1000)

      const result = claimBonusReward(TEST_ID)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
    })
  })
})
