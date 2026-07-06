/**
 * Selector Tests
 *
 * Tests for ViewModel derivation and statusToAssetKey mapping.
 */

import { describe, it, expect, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import { statusToAssetKey, useQuestlineViewModel, useQuestlineIconInfo } from '../stores/useQuestlineSelectors'
import { useQuestlineRegistry } from '../stores/useQuestlineRegistry'
import { createRng } from '../utils/generators/createRng'
import type { ActiveQuestline, QuestlineConfig } from '../types'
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

function createHydratedMalformedQuestline(overrides: Partial<ActiveQuestline> = {}): ActiveQuestline {
  const now = Date.now()
  return {
    config: createConfig(),
    startedAt: now - 1000,
    expiresAt: now + 10 * 60 * 1000,
    allQuestsCompletedAt: 0,
    quests: [],
    bonusReward: {
      claimed: false,
      rewards: [],
    },
    ...overrides,
  }
}

describe('statusToAssetKey', () => {
  it('maps locked to locked', () => {
    expect(statusToAssetKey('locked')).toBe('locked')
  })

  it('maps in_progress to active', () => {
    expect(statusToAssetKey('in_progress')).toBe('active')
  })

  it('maps unclaimed to unclaimed', () => {
    expect(statusToAssetKey('unclaimed')).toBe('unclaimed')
  })

  it('maps completed to completed', () => {
    expect(statusToAssetKey('completed')).toBe('completed')
  })
})

describe('useQuestlineRegistry derived values', () => {
  beforeEach(() => {
    // Reset store before each test
    useQuestlineRegistry.getState().clear()
  })

  describe('questline presence', () => {
    it('returns undefined when no questline exists', () => {
      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(false)
    })

    it('returns questline after creating one', () => {
      useQuestlineRegistry.getState().create(TEST_ID, createConfig(), createRng(42))
      expect(useQuestlineRegistry.getState().items.has(TEST_ID)).toBe(true)
    })
  })

  describe('progress calculation', () => {
    it('starts at 0 for new questline', () => {
      useQuestlineRegistry.getState().create(TEST_ID, createConfig(), createRng(42))

      // Re-fetch state after mutation
      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(questline.quests[0]!.progressCurrent).toBe(0)
    })

    it('increases with spins', () => {
      useQuestlineRegistry.getState().create(TEST_ID, createConfig(), createRng(42))

      // Record some spins
      useQuestlineRegistry.getState().recordSpin(TEST_ID, { bet: 10, win: 0 })
      useQuestlineRegistry.getState().recordSpin(TEST_ID, { bet: 10, win: 0 })
      useQuestlineRegistry.getState().recordSpin(TEST_ID, { bet: 10, win: 0 })

      // Re-fetch state after mutations
      const questline = must(useQuestlineRegistry.getState().items.get(TEST_ID))
      expect(questline.quests[0]!.progressCurrent).toBe(3)
    })
  })

  describe('activeQuestIndex', () => {
    it('first quest is in_progress for new simple quest', () => {
      const { create } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig(), createRng(42))

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      if (questline) {
        expect(questline.quests[0]!.status).toBe('in_progress')
      }
    })

    it('first quest in_progress, rest locked for new multi-quest', () => {
      const config = createConfig({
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
      const { create } = useQuestlineRegistry.getState()
      create(TEST_ID, config, createRng(42))

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      if (questline) {
        expect(questline.quests[0]!.status).toBe('in_progress')
        expect(questline.quests[1]!.status).toBe('locked')
      }
    })
  })

  describe('bonusReward', () => {
    it('bonus not claimed for new questline', () => {
      const { create } = useQuestlineRegistry.getState()
      create(TEST_ID, createConfig(), createRng(42))

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      if (questline) {
        expect(questline.bonusReward.claimed).toBe(false)
        expect(questline.quests[0]!.status).toBe('in_progress')
      }
    })

    it('bonus becomes claimed after claimBonusReward', () => {
      const { create, recordSpin, claimQuestReward, claimBonusReward } = useQuestlineRegistry.getState()
      // Start with a very small target for easy completion
      create(TEST_ID, createConfig(), createRng(42))

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      if (questline) {
        // Complete the quest manually for test
        const target = questline.quests[0]!.progressTarget
        for (let i = 0; i < target; i++) {
          recordSpin(TEST_ID, { bet: 10, win: 0 })
        }

        // Claim quest reward
        claimQuestReward(TEST_ID, 0)

        // Claim bonus
        claimBonusReward(TEST_ID)

        const updated = useQuestlineRegistry.getState().items.get(TEST_ID)
        expect(updated?.bonusReward.claimed).toBe(true)
      }
    })
  })

  describe('expiresAt', () => {
    it('is set to startedAt + durationMinutes', () => {
      const { create } = useQuestlineRegistry.getState()
      const config = createConfig({ durationMinutes: 5 })
      create(TEST_ID, config, createRng(42))

      const questline = useQuestlineRegistry.getState().items.get(TEST_ID)
      if (questline) {
        const expectedDuration = 5 * 60 * 1000
        expect(questline.expiresAt - questline.startedAt).toBe(expectedDuration)
      }
    })
  })
})

describe('useQuestlineSelectors hydrated edge cases', () => {
  beforeEach(() => {
    useQuestlineRegistry.getState().clear()
  })

  it('does not mark empty hydrated questline as claimable or unclaimed in view model', () => {
    const malformedQuestline = createHydratedMalformedQuestline()
    const items1 = new Map(useQuestlineRegistry.getState().items)
    items1.set(TEST_ID, malformedQuestline)
    useQuestlineRegistry.setState({ items: items1 } as never)

    const { result } = renderHook(() => useQuestlineViewModel(TEST_ID))

    expect(result.current.bonusClaimable).toBe(false)
    expect(result.current.overallStatus).toBe('in_progress')
  })

  it('does not expose false unclaimed state in icon info for empty hydrated questline', () => {
    const malformedQuestline = createHydratedMalformedQuestline()
    const items2 = new Map(useQuestlineRegistry.getState().items)
    items2.set(TEST_ID, malformedQuestline)
    useQuestlineRegistry.setState({ items: items2 } as never)

    const { result } = renderHook(() => useQuestlineIconInfo(TEST_ID))

    expect(result.current.progress).toBe(0)
    expect(result.current.questCount).toBe(0)
    expect(result.current.hasUnclaimedRewards).toBe(false)
  })
})
