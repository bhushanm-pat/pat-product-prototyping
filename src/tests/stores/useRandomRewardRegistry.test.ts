/**
 * Random Reward Registry Store Tests
 *
 * Comprehensive unit tests for the random reward simulator registry.
 * Tests cover:
 * - Store creation and initial state
 * - Create/remove/clear operations
 * - Claim operations with weighted prize selection
 * - Debug actions
 * - Validation
 */

import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { nth } from '@/tests/setup'
import { act, renderHook } from '@testing-library/react'
import {
  useRandomRewardRegistry,
  useRandomRewardActions,
  useRandomRewardViewModel,
  useAvailableRandomRewards,
  useIsClaimingInProgress,
  validateConfig,
  DEFAULT_RANDOM_REWARD_CONFIG,
  getDefaultConfigForTheme,
} from '@/app/randomreward-simulator'
import type { RandomRewardConfig } from '@/app/randomreward-simulator'
import { must } from '@/shared/utils/guards'

// Helper to reset store between tests
function resetStore() {
  const store = useRandomRewardRegistry.getState()
  store.clear()
  store.resetInitFlags()
  // Clear selection state
  store.clearSelection()
}

describe('useRandomRewardRegistry', () => {
  beforeEach(() => {
    resetStore()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
  })

  afterEach(() => {
    resetStore()
    vi.useRealTimers()
    // cleanup is automatic in Vitest
  })

  describe('create', () => {
    it('creates a reward with valid config', () => {
      const { create } = useRandomRewardRegistry.getState()
      const result = create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      expect(result.success).toBe(true)
      expect(result.errors).toEqual([])

      const reward = useRandomRewardRegistry.getState().items.get('test-reward')
      expect(reward?.id).toBe('test-reward')
      expect(reward?.status).toBe('available')
    })

    it('sets correct expiration time based on durationMinutes', () => {
      const { create } = useRandomRewardRegistry.getState()
      const config = { ...DEFAULT_RANDOM_REWARD_CONFIG, durationMinutes: 30 }
      create('test-reward', config)

      const reward = useRandomRewardRegistry.getState().items.get('test-reward')
      const expectedExpiry = Date.now() + 30 * 60 * 1000

      expect(reward?.expiresAt).toBe(expectedExpiry)
    })

    it('fails to create duplicate ID', () => {
      const { create } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const result = create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      expect(result.success).toBe(false)
      expect(result.errors).toContain('Random reward with ID "test-reward" already exists')
    })

    it('fails with invalid config (no prizes)', () => {
      const { create } = useRandomRewardRegistry.getState()
      const invalidConfig = { ...DEFAULT_RANDOM_REWARD_CONFIG, prizes: [] }

      const result = create('test-reward', invalidConfig)
      expect(result.success).toBe(false)
      expect(result.errors.some((e) => e.includes('prize'))).toBe(true)
    })

    it('generates prizes from config', () => {
      const { create } = useRandomRewardRegistry.getState()
      const config: RandomRewardConfig = {
        theme: 'default',
        name: 'Test Reward',
        durationMinutes: 60,
        prizes: [
          { type: 'GC', amount: 1000 },
          { type: 'SC', amount: 5 },
          { type: 'XP', amount: 100 }, // Need at least 3 prizes (MIN_PRIZES=3)
        ],
      }

      create('test-reward', config)
      const reward = useRandomRewardRegistry.getState().items.get('test-reward')

      expect(reward?.prizes).toHaveLength(3)
      expect(nth(reward!.prizes, 0).type).toBe('GC')
      expect(nth(reward!.prizes, 0).amount).toBe(1000)
      expect(nth(reward!.prizes, 1).type).toBe('SC')
      expect(nth(reward!.prizes, 1).amount).toBe(5)
    })

    it('clears userClearedAll flag when creating', () => {
      const { clear, create } = useRandomRewardRegistry.getState()
      clear() // This sets userClearedAll to true

      expect(useRandomRewardRegistry.getState().userClearedAll).toBe(true)

      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      expect(useRandomRewardRegistry.getState().userClearedAll).toBe(false)
    })
  })

  describe('remove', () => {
    it('removes an existing reward', () => {
      const { create, remove } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      expect(useRandomRewardRegistry.getState().items.has('test-reward')).toBe(true)

      remove('test-reward')
      expect(useRandomRewardRegistry.getState().items.has('test-reward')).toBe(false)
    })

    it('clears selection if removed reward was selected', () => {
      const { create, remove, selectReward } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      selectReward('test-reward')

      expect(useRandomRewardRegistry.getState().selectedRewardId).toBe('test-reward')

      remove('test-reward')
      expect(useRandomRewardRegistry.getState().selectedRewardId).toBeNull()
    })

    it('does not affect other rewards', () => {
      const { create, remove } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      create('reward-2', DEFAULT_RANDOM_REWARD_CONFIG)

      remove('reward-1')

      expect(useRandomRewardRegistry.getState().items.has('reward-1')).toBe(false)
      expect(useRandomRewardRegistry.getState().items.has('reward-2')).toBe(true)
    })
  })

  describe('clear', () => {
    it('removes all rewards', () => {
      const { create, clear } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      create('reward-2', DEFAULT_RANDOM_REWARD_CONFIG)
      create('reward-3', DEFAULT_RANDOM_REWARD_CONFIG)

      expect(useRandomRewardRegistry.getState().items.size).toBe(3)

      clear()
      expect(useRandomRewardRegistry.getState().items.size).toBe(0)
    })

    it('sets userClearedAll to true', () => {
      const { create, clear } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      clear()

      expect(useRandomRewardRegistry.getState().userClearedAll).toBe(true)
    })

    it('resets hasInitialized to false', () => {
      const { create, markInitialized, clear } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      markInitialized()

      expect(useRandomRewardRegistry.getState().hasInitialized).toBe(true)

      clear()
      expect(useRandomRewardRegistry.getState().hasInitialized).toBe(false)
    })

    it('clears selection', () => {
      const { create, selectReward, clear } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      selectReward('reward-1')

      clear()
      expect(useRandomRewardRegistry.getState().selectedRewardId).toBeNull()
    })
  })

  describe('claim', () => {
    it('successfully claims available reward', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const result = claim('test-reward')
      expect(result.success).toBe(true)
    })

    it('sets reward status to claimed', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      claim('test-reward')
      const reward = useRandomRewardRegistry.getState().items.get('test-reward')
      expect(reward?.status).toBe('claimed')
    })

    it('sets wonPrize and wonPrizeIndex', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      claim('test-reward')
      const reward = useRandomRewardRegistry.getState().items.get('test-reward')

      expect(reward?.wonPrize).toEqual(reward?.prizes[must(reward.wonPrizeIndex)])
    })

    it('fails if reward not found', () => {
      const { claim } = useRandomRewardRegistry.getState()
      const result = claim('nonexistent')

      expect(result.success).toBe(false)
      expect(result.reason).toBe('not_found')
    })

    it('fails if already claimed', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      claim('test-reward')
      const result = claim('test-reward')

      expect(result.success).toBe(false)
      expect(result.reason).toBe('already_claimed')
    })

    it('fails if expired', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      // Advance time past expiration
      vi.advanceTimersByTime(DEFAULT_RANDOM_REWARD_CONFIG.durationMinutes * 60 * 1000 + 1000)

      const result = claim('test-reward')
      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
    })

    it('uses deterministic RNG for prize selection', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      // Create deterministic RNG that always returns 0
      const deterministicRng = () => 0

      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      const result = claim('test-reward', deterministicRng)

      expect(result.success).toBe(true)
      // With RNG returning 0, should always select first prize
      expect(result.wonPrize).toEqual(useRandomRewardRegistry.getState().items.get('test-reward')?.prizes[0])
    })

    it('selects prize based on weights', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      const config: RandomRewardConfig = {
        theme: 'default',
        name: 'Weighted Test',
        durationMinutes: 60,
        prizes: [
          { type: 'GC', amount: 100, weight: 10 }, // 10%
          { type: 'SC', amount: 5, weight: 80 }, // 80%
          { type: 'XP', amount: 50, weight: 10 }, // 10% (need at least 3 prizes)
        ],
      }

      create('test-reward', config)

      // RNG returning 0.05 should select first prize (within first 10%)
      const result1 = claim('test-reward', () => 0.05)
      expect(result1.wonPrize?.type).toBe('GC')

      // Reset and try again
      useRandomRewardRegistry.getState().debug_reset('test-reward')

      // RNG returning 0.5 should select second prize (beyond first 10%, within 90%)
      const result2 = claim('test-reward', () => 0.5)
      expect(result2.wonPrize?.type).toBe('SC')
    })
  })

  describe('claimWithSimulation', () => {
    it('does not commit when rewards are cleared during the simulated spin', async () => {
      const { create, claimWithSimulation, clear } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const claimPromise = claimWithSimulation('test-reward', 1000, () => 0)
      expect(useRandomRewardRegistry.getState().isClaimingInProgress).toBe(true)

      clear()
      await vi.advanceTimersByTimeAsync(1000)
      const result = await claimPromise

      expect(result.success).toBe(false)
      expect(result.reason).toBe('not_found')
      expect(useRandomRewardRegistry.getState().items.has('test-reward')).toBe(false)
      expect(useRandomRewardRegistry.getState().isClaimingInProgress).toBe(false)
    })

    it('does not commit when selection changes during the simulated spin', async () => {
      const { create, selectReward, claimWithSimulation } = useRandomRewardRegistry.getState()
      create('reward-1', DEFAULT_RANDOM_REWARD_CONFIG)
      create('reward-2', DEFAULT_RANDOM_REWARD_CONFIG)
      selectReward('reward-1')

      const claimPromise = claimWithSimulation('reward-1', 1000, () => 0)
      selectReward('reward-2')

      await vi.advanceTimersByTimeAsync(1000)
      const result = await claimPromise

      expect(result.success).toBe(false)
      expect(useRandomRewardRegistry.getState().items.get('reward-1')?.status).toBe('available')
      expect(useRandomRewardRegistry.getState().selectedRewardId).toBe('reward-2')
      expect(useRandomRewardRegistry.getState().isClaimingInProgress).toBe(false)
    })

    it('does not overwrite a direct claim made during the simulated spin', async () => {
      const { create, claim, claimWithSimulation } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const claimPromise = claimWithSimulation('test-reward', 1000, () => 0)
      const directClaimResult = claim('test-reward', () => 0.99)

      await vi.advanceTimersByTimeAsync(1000)
      const simulatedResult = await claimPromise
      const reward = useRandomRewardRegistry.getState().items.get('test-reward')

      expect(directClaimResult.success).toBe(true)
      expect(simulatedResult.success).toBe(false)
      expect(simulatedResult.reason).toBe('already_claimed')
      expect(reward?.wonPrize).toEqual(directClaimResult.wonPrize)
      expect(reward?.wonPrizeIndex).toBe(DEFAULT_RANDOM_REWARD_CONFIG.prizes.length - 1)
    })

    it('does not commit when a reward expires during the simulated spin', async () => {
      const { create, debug_expire, claimWithSimulation } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const claimPromise = claimWithSimulation('test-reward', 1000, () => 0)
      debug_expire('test-reward')

      await vi.advanceTimersByTimeAsync(1000)
      const result = await claimPromise

      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
      expect(useRandomRewardRegistry.getState().items.get('test-reward')?.status).toBe('expired')
      expect(useRandomRewardRegistry.getState().isClaimingInProgress).toBe(false)
    })

    it('does not commit when wall-clock expiry passes during the simulated spin', async () => {
      const { create, claimWithSimulation } = useRandomRewardRegistry.getState()
      create('test-reward', { ...DEFAULT_RANDOM_REWARD_CONFIG, durationMinutes: 1 })

      const claimPromise = claimWithSimulation('test-reward', 60_001, () => 0)

      await vi.advanceTimersByTimeAsync(60_001)
      const result = await claimPromise

      expect(result.success).toBe(false)
      expect(result.reason).toBe('expired')
      expect(useRandomRewardRegistry.getState().items.get('test-reward')?.status).toBe('expired')
      expect(useRandomRewardRegistry.getState().isClaimingInProgress).toBe(false)
    })
  })

  describe('selection', () => {
    it('selects a reward', () => {
      const { create, selectReward } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      selectReward('test-reward')
      expect(useRandomRewardRegistry.getState().selectedRewardId).toBe('test-reward')
    })

    it('does not select nonexistent reward', () => {
      const { selectReward } = useRandomRewardRegistry.getState()
      selectReward('nonexistent')

      expect(useRandomRewardRegistry.getState().selectedRewardId).toBeNull()
    })

    it('clears selection', () => {
      const { create, selectReward, clearSelection } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      selectReward('test-reward')

      clearSelection()
      expect(useRandomRewardRegistry.getState().selectedRewardId).toBeNull()
    })
  })

  describe('debug actions', () => {
    describe('debug_expire', () => {
      it('expires a reward immediately', () => {
        const { create, debug_expire } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        debug_expire('test-reward')
        const reward = useRandomRewardRegistry.getState().items.get('test-reward')

        expect(reward?.status).toBe('expired')
        expect(reward?.expiresAt).toBeLessThan(Date.now())
      })
    })

    describe('debug_reset', () => {
      it('resets reward to available status', () => {
        const { create, claim, debug_reset } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
        claim('test-reward')

        debug_reset('test-reward')
        const reward = useRandomRewardRegistry.getState().items.get('test-reward')

        expect(reward?.status).toBe('available')
      })

      it('extends expiration time', () => {
        const { create, debug_expire, debug_reset } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        debug_expire('test-reward')
        const expiredAt = useRandomRewardRegistry.getState().items.get('test-reward')?.expiresAt

        debug_reset('test-reward')
        const newExpiresAt = useRandomRewardRegistry.getState().items.get('test-reward')?.expiresAt

        expect(newExpiresAt).toBeGreaterThan(must(expiredAt))
      })
    })

    describe('debug_setWonPrize', () => {
      it('sets specific prize as won', () => {
        const { create, debug_setWonPrize } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        debug_setWonPrize('test-reward', 1)
        const reward = useRandomRewardRegistry.getState().items.get('test-reward')

        expect(reward?.status).toBe('claimed')
        expect(reward?.wonPrizeIndex).toBe(1)
        expect(reward?.wonPrize).toEqual(reward?.prizes[1])
      })

      it('ignores invalid prize index', () => {
        const { create, debug_setWonPrize } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        debug_setWonPrize('test-reward', 999)
        const reward = useRandomRewardRegistry.getState().items.get('test-reward')

        expect(reward?.status).toBe('available')
      })
    })

    describe('debug_presetAndClaim', () => {
      it('claims with specific prize', () => {
        const { create, debug_presetAndClaim } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        const result = debug_presetAndClaim('test-reward', 0)
        expect(result.success).toBe(true)
        expect(result.wonPrize).toEqual(useRandomRewardRegistry.getState().items.get('test-reward')?.prizes[0])
      })

      it('fails for invalid prize index', () => {
        const { create, debug_presetAndClaim } = useRandomRewardRegistry.getState()
        create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

        const result = debug_presetAndClaim('test-reward', 999)
        expect(result.success).toBe(false)
        expect(result.reason).toBe('not_found')
      })
    })
  })

  describe('initialization flags', () => {
    it('marks as initialized', () => {
      const { markInitialized } = useRandomRewardRegistry.getState()
      markInitialized()

      expect(useRandomRewardRegistry.getState().hasInitialized).toBe(true)
    })

    it('resets initialization flags', () => {
      const { markInitialized, clear, resetInitFlags } = useRandomRewardRegistry.getState()
      markInitialized()
      clear()

      expect(useRandomRewardRegistry.getState().hasInitialized).toBe(false)
      expect(useRandomRewardRegistry.getState().userClearedAll).toBe(true)

      resetInitFlags()
      expect(useRandomRewardRegistry.getState().hasInitialized).toBe(false)
      expect(useRandomRewardRegistry.getState().userClearedAll).toBe(false)
    })
  })
})

describe('validateConfig', () => {
  it('validates valid config', () => {
    const result = validateConfig(DEFAULT_RANDOM_REWARD_CONFIG)
    expect(result.success).toBe(true)
    expect(result.errors).toEqual([])
  })

  it('fails for empty prizes array', () => {
    const config = { ...DEFAULT_RANDOM_REWARD_CONFIG, prizes: [] }
    const result = validateConfig(config)

    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.toLowerCase().includes('prize'))).toBe(true)
  })

  it('fails for invalid duration', () => {
    const config = { ...DEFAULT_RANDOM_REWARD_CONFIG, durationMinutes: 0 }
    const result = validateConfig(config)

    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.toLowerCase().includes('duration'))).toBe(true)
  })

  it('fails for empty name', () => {
    const config = { ...DEFAULT_RANDOM_REWARD_CONFIG, name: '' }
    const result = validateConfig(config)

    expect(result.success).toBe(false)
    expect(result.errors.some((e) => e.toLowerCase().includes('name'))).toBe(true)
  })

  it('validates all themes', () => {
    const themes = ['default', 'loyalty_wheel', 'playfame_birthday'] as const

    for (const theme of themes) {
      const config = getDefaultConfigForTheme(theme)
      const result = validateConfig(config)
      expect(result.success).toBe(true)
    }
  })
})

describe('selector hooks', () => {
  beforeEach(() => {
    resetStore()
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2024-01-15T12:00:00.000Z'))
  })

  afterEach(() => {
    resetStore()
    vi.useRealTimers()
    // cleanup is automatic in Vitest
  })

  describe('useRandomRewardActions', () => {
    it('creates reward via hook', () => {
      const { result } = renderHook(() => useRandomRewardActions())

      act(() => {
        result.current.create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      })

      expect(useRandomRewardRegistry.getState().items.has('test-reward')).toBe(true)
    })
  })

  describe('useRandomRewardViewModel', () => {
    it('returns inactive view model for null ID', () => {
      const { result } = renderHook(() => useRandomRewardViewModel(null))

      expect(result.current.isActive).toBe(false)
      expect(result.current.isClaimed).toBe(false)
      expect(result.current.prizes).toEqual([])
    })

    it('returns correct view model for existing reward', () => {
      const { create } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)

      const { result } = renderHook(() => useRandomRewardViewModel('test-reward'))

      expect(result.current.isActive).toBe(true)
      expect(result.current.name).toBe(DEFAULT_RANDOM_REWARD_CONFIG.name)
      expect(result.current.theme).toBe(DEFAULT_RANDOM_REWARD_CONFIG.theme)
    })

    it('shows claimed status correctly', () => {
      const { create, claim } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      claim('test-reward')

      const { result } = renderHook(() => useRandomRewardViewModel('test-reward'))

      expect(result.current.isClaimed).toBe(true)
    })

    it('marks winning prize in prizes array', () => {
      const { create, debug_setWonPrize } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      debug_setWonPrize('test-reward', 0)

      const { result } = renderHook(() => useRandomRewardViewModel('test-reward'))

      expect(nth(result.current.prizes, 0).isWon).toBe(true)
      expect(result.current.prizes.slice(1).every((p) => !p.isWon)).toBe(true)
    })
  })

  describe('useAvailableRandomRewards', () => {
    it('updates availability when time passes without registry mutation', () => {
      const { create } = useRandomRewardRegistry.getState()
      create('test-reward', { ...DEFAULT_RANDOM_REWARD_CONFIG, durationMinutes: 1 })

      const { result, unmount } = renderHook(() => useAvailableRandomRewards())
      expect(result.current.map((reward) => reward.id)).toEqual(['test-reward'])

      act(() => {
        vi.advanceTimersByTime(61_000)
      })

      expect(result.current).toEqual([])
      unmount()
    })
  })

  describe('useIsClaimingInProgress', () => {
    it('returns false initially', () => {
      const { result } = renderHook(() => useIsClaimingInProgress())
      expect(result.current).toBe(false)
    })

    it('returns true during claim simulation', () => {
      const { create, selectReward } = useRandomRewardRegistry.getState()
      create('test-reward', DEFAULT_RANDOM_REWARD_CONFIG)
      selectReward('test-reward')

      const { result } = renderHook(() => useIsClaimingInProgress())
      expect(result.current).toBe(false)

      // Start spinning
      act(() => {
        useRandomRewardRegistry.getState().debug_startSpinning()
      })

      expect(result.current).toBe(true)

      act(() => {
        useRandomRewardRegistry.getState().debug_stopSpinning()
      })

      expect(result.current).toBe(false)
    })
  })
})
