/**
 * Store Integration Tests
 *
 * Tests for full questline flows, claim guards, and recordSpin routing.
 */

import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest'
import { nth } from '@/tests/setup'
import { useBrandStore } from '@/app/brands/brandStore'
import { useCardPackStore } from '@/app/stores/cards/useCardPackStore'
import { useCosmeticsStore } from '@/app/stores/features/prototypes/useCosmeticsStore'
import { useQuestlineRegistry } from '../stores/useQuestlineRegistry'
import { createRng } from '../utils/generators/createRng'
import type { QuestlineConfig } from '../types'
import { must } from '@/shared/utils/guards'

// Test questline ID
const TEST_ID = 'test-questline'

// Helper to create a valid config
function createConfig(overrides: Partial<QuestlineConfig> = {}): QuestlineConfig {
  return {
    visualStyle: 'normal',
    quests: [
      { progressEvent: 'PLAY', target: 5, rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false } },
    ],
    bonusReward: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
    durationMinutes: 5, // Use valid option from DURATION_OPTIONS
    claimWindowMinutes: 0.5, // 30 seconds for quick tests
    ...overrides,
  }
}

describe('Store Integration', () => {
  beforeEach(() => {
    useQuestlineRegistry.getState().clear()
    useCardPackStore.setState({
      activePack: null,
      phase: 'closed',
      queue: [],
      showToast: false,
    })
    useBrandStore.setState({ activeBrandId: 'jackpota' })
    useCosmeticsStore.getState().reset()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  describe('Simple Quest Flow', () => {
    it('completes full flow: create → spin → 100% → claim quest → claim bonus', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      const rng = createRng(42)

      // Create questline
      const result = create(TEST_ID, createConfig(), rng)
      expect(result.success).toBe(true)

      let questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(true)

      // Get target
      const target = nth(must(questline).quests, 0).progressTarget

      // Spin until complete
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Check quest is unclaimed
      questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(nth(must(questline).quests, 0).status).toBe('unclaimed')
      expect(nth(must(questline).quests, 0).progressCurrent).toBe(target)

      // Claim quest reward
      const claimResult = claimQuestReward(TEST_ID, 0)
      expect(claimResult.success).toBe(true)

      // Check quest is completed
      questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(nth(must(questline).quests, 0).status).toBe('completed')

      // Claim bonus
      const bonusResult = claimBonusReward(TEST_ID)
      expect(bonusResult.success).toBe(true)

      // Check bonus is claimed
      questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      expect(must(questline).bonusReward.claimed).toBe(true)
    })

    it('opens collectible pack bonus rewards once after a successful bonus claim', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      create(
        TEST_ID,
        createConfig({
          bonusReward: { gc: false, sc: false, freeSpins: false, collectiblePack: true },
        }),
        () => 0.25,
      )

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }
      claimQuestReward(TEST_ID, 0)

      const result = claimBonusReward(TEST_ID)
      expect(result.success).toBe(true)
      expect(useCardPackStore.getState().activePack?.packType).toBe('gold')
      expect(useCardPackStore.getState().queue).toEqual([])

      const duplicate = claimBonusReward(TEST_ID)
      expect(duplicate.success).toBe(false)
      expect(useCardPackStore.getState().queue).toEqual([])
    })

    it('routes avatar-frame quest rewards into current-brand cosmetics after a successful quest claim', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: false, avatarFrame: true },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
      })

      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, config, () => 0.99)

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).rewards).toEqual([{ type: 'AVATAR_FRAME', amount: 1, frameId: 'champion' }])

      const target = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(true)
      expect(useCosmeticsStore.getState().facts.jackpota).toEqual({ bankedResult: true, bestRank: 1 })
    })
  })

  describe('Multi-Quest Flow', () => {
    it('unlocks next quest when previous reaches 100% progress (not on claim)', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Initial state: quest 0 in_progress, quest 1 locked
      let questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).status).toBe('in_progress')
      expect(nth(questline.quests, 1).status).toBe('locked')

      // Complete quest 0
      const target0 = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target0; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Quest 0 unclaimed, Quest 1 UNLOCKED (in_progress) immediately
      questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).status).toBe('unclaimed')
      expect(nth(questline.quests, 1).status).toBe('in_progress') // Unlocked on 100%, not on claim

      // Claim quest 0
      claimQuestReward(TEST_ID, 0)

      // Quest 0 is now completed, Quest 1 remains in_progress
      questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).status).toBe('completed')
      expect(nth(questline.quests, 1).status).toBe('in_progress')
    })

    it('opens collectible pack quest rewards once after a successful quest claim', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: false, freeSpins: false, collectiblePack: true },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
        bonusReward: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
      })

      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, config, () => 0.25)

      let questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).rewards).toEqual([{ type: 'COLLECTIBLE_PACK', amount: 1, packType: 'gold' }])

      const target = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(true)
      expect(useCardPackStore.getState().activePack?.packType).toBe('gold')
      expect(useCardPackStore.getState().queue).toEqual([])

      questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const duplicate = claimQuestReward(TEST_ID, 0)
      expect(duplicate.success).toBe(false)
      expect(nth(questline.quests, 0).status).toBe('completed')
      expect(useCardPackStore.getState().queue).toEqual([])
    })

    it('carries over excess progress to next quest with same progressEvent type', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WIN',
            target: 50,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WIN',
            target: 50,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Win SC 75 - exceeds first quest (50) by 25
      recordSpin(TEST_ID, { bet: 10, win: 75 })

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      // Quest 0: 100% complete (capped at 50)
      expect(nth(questline.quests, 0).status).toBe('unclaimed')
      expect(nth(questline.quests, 0).progressCurrent).toBe(50)
      // Quest 1: unlocked and has 25 progress from excess
      expect(nth(questline.quests, 1).status).toBe('in_progress')
      expect(nth(questline.quests, 1).progressCurrent).toBe(25)
    })

    it('does NOT carry over excess progress to quests with different progressEvent type', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WIN',
            target: 50,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          }, // Different type
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Win SC 75 - exceeds first quest (50) by 25
      recordSpin(TEST_ID, { bet: 10, win: 75 })

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      // Quest 0: 100% complete
      expect(nth(questline.quests, 0).status).toBe('unclaimed')
      expect(nth(questline.quests, 0).progressCurrent).toBe(50)
      // Quest 1: unlocked but NO excess progress (different type)
      expect(nth(questline.quests, 1).status).toBe('in_progress')
      expect(nth(questline.quests, 1).progressCurrent).toBe(0)
    })

    it('carries over excess through multiple quests with same progressEvent type', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WIN',
            target: 30,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WIN',
            target: 30,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'WIN',
            target: 30,
            rewards: { gc: true, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Win SC 75 - covers quest 0 (30) + quest 1 (30) + 15 towards quest 2
      recordSpin(TEST_ID, { bet: 10, win: 75 })

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      // Quest 0: complete
      expect(nth(questline.quests, 0).status).toBe('unclaimed')
      expect(nth(questline.quests, 0).progressCurrent).toBe(30)
      // Quest 1: also complete from carryover
      expect(nth(questline.quests, 1).status).toBe('unclaimed')
      expect(nth(questline.quests, 1).progressCurrent).toBe(30)
      // Quest 2: unlocked with 15 progress
      expect(nth(questline.quests, 2).status).toBe('in_progress')
      expect(nth(questline.quests, 2).progressCurrent).toBe(15)
    })

    it('only allows bonus claim after all quests completed', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Complete and claim quest 0
      let questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target0 = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target0; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }
      claimQuestReward(TEST_ID, 0)

      // Try to claim bonus - should fail
      let bonusResult = claimBonusReward(TEST_ID)
      expect(bonusResult.success).toBe(false)
      expect(bonusResult.reason).toBe('not_ready')

      // Complete and claim quest 1
      questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target1 = nth(questline.quests, 1).progressTarget
      for (let i = 0; i < target1; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }
      claimQuestReward(TEST_ID, 1)

      // Now bonus should be claimable
      bonusResult = claimBonusReward(TEST_ID)
      expect(bonusResult.success).toBe(true)
    })
  })

  describe('Claim Guards', () => {
    it('rejects bonus claim for malformed hydrated questline with no quests', () => {
      const now = Date.now()
      const items = new Map(useQuestlineRegistry.getState().items)
      items.set(TEST_ID, {
        config: createConfig(),
        startedAt: now - 1000,
        expiresAt: now + 5 * 60 * 1000,
        allQuestsCompletedAt: 0,
        quests: [],
        bonusReward: {
          claimed: false,
          rewards: [],
        },
      })
      useQuestlineRegistry.setState({ items } as never)

      const result = useQuestlineRegistry.getState().claimBonusReward(TEST_ID)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('not_ready')
    })

    it('rejects claim after expiry', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig({ durationMinutes: 5 }), createRng(42))

      // Complete the quest
      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }

      // Advance time past expiry
      vi.advanceTimersByTime(6 * 60 * 1000) // 6 minutes

      // Try to claim - should fail
      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
    })

    it('rejects re-claim of already claimed quest', () => {
      const { create, recordSpin, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig(), createRng(42))

      // Complete and claim quest
      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target = nth(questline.quests, 0).progressTarget
      for (let i = 0; i < target; i++) {
        recordSpin(TEST_ID, { bet: 10, win: 0 })
      }
      claimQuestReward(TEST_ID, 0)

      // Try to claim again
      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('already_claimed')
    })

    it('rejects claim of locked quest', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: false, sc: true, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      // Try to claim quest 1 (locked)
      const result = claimQuestReward(TEST_ID, 1)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('quest_locked')
    })

    it('rejects claim of in_progress quest', () => {
      const { create, claimQuestReward } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig(), createRng(42))

      // Try to claim without completing
      const result = claimQuestReward(TEST_ID, 0)
      expect(result.success).toBe(false)
      expect(result.reason).toBe('not_ready')
    })
  })

  describe('recordSpin routing', () => {
    it('PLAY event increments by 1 per spin', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'PLAY',
            target: 5,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      recordSpin(TEST_ID, { bet: 100, win: 500 }) // bet/win ignored for PLAY

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).progressCurrent).toBe(1)
    })

    it('WAGER event increments by bet amount', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WAGER',
            target: 200,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      recordSpin(TEST_ID, { bet: 50, win: 0 })
      recordSpin(TEST_ID, { bet: 75, win: 100 })

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).progressCurrent).toBe(125) // 50 + 75
    })

    it('WIN event increments by win amount only when > 0', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WIN',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      recordSpin(TEST_ID, { bet: 50, win: 0 }) // No increment
      recordSpin(TEST_ID, { bet: 50, win: 30 }) // +30
      recordSpin(TEST_ID, { bet: 50, win: 0 }) // No increment
      recordSpin(TEST_ID, { bet: 50, win: 45 }) // +45

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).progressCurrent).toBe(75) // 30 + 45
    })

    it('does not increment past target', () => {
      const config = createConfig({
        quests: [
          {
            progressEvent: 'WAGER',
            target: 100,
            rewards: { gc: true, sc: false, freeSpins: false, collectiblePack: false },
          },
        ],
      })

      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      const target = nth(questline.quests, 0).progressTarget

      // Wager way more than target
      recordSpin(TEST_ID, { bet: target + 1000, win: 0 })

      const updated = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(updated.quests, 0).progressCurrent).toBe(target)
    })

    it('does not record spins when expired', () => {
      const { create, recordSpin } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig({ durationMinutes: 5 }), createRng(42))

      // Advance time past expiry
      vi.advanceTimersByTime(6 * 60 * 1000)

      // Try to record spin
      recordSpin(TEST_ID, { bet: 10, win: 0 })

      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(nth(questline.quests, 0).progressCurrent).toBe(0)
    })
  })

  describe('remove', () => {
    it('removes the questline from the registry', () => {
      const { create, remove } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig(), createRng(42))

      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(true)

      remove(TEST_ID)

      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(false)
    })
  })

  describe('clear', () => {
    it('clears all questlines', () => {
      const { create, clear } = useQuestlineRegistry.getState()
      create('q1', createConfig(), createRng(42))
      create('q2', createConfig(), createRng(43))

      expect(useQuestlineRegistry.getState().items.size).toBe(2)

      clear()

      expect(useQuestlineRegistry.getState().items.size).toBe(0)
    })
  })

  describe('validation on create', () => {
    it('rejects invalid config', () => {
      const { create } = useQuestlineRegistry.getState()
      const result = create(TEST_ID, createConfig({ quests: [] }), createRng(42))

      expect(result.success).toBe(false)
      expect(result.errors).toContain('At least one quest is required')
      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(false)
    })
  })
})
