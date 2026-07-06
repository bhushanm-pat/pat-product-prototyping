import { beforeEach, describe, expect, it } from 'vitest'
import { nth } from '@/tests/setup'
import { DAILY_WHEEL_REWARD } from '@/app/data/mockRandomRewards'
import type { RandomReward, PrizeTableItem } from '@/app/types/random-reward'
import { useRandomRewardStore } from '../features/useRandomRewardStore'

function createReward(overrides: Partial<RandomReward> = {}): RandomReward {
  return {
    ...DAILY_WHEEL_REWARD,
    code: `reward-${String(Date.now())}`,
    ...overrides,
  }
}

function resetStore() {
  useRandomRewardStore.setState({
    rewards: new Map(),
    isListDialogOpen: false,
    placementRewardId: null,
    wheelRewardId: null,
    isSpinning: false,
    wonPrize: null,
  })
}

describe('useRandomRewardStore', () => {
  beforeEach(resetStore)

  describe('assignReward', () => {
    it('adds a reward to the store', () => {
      const reward = createReward({ code: 'test-reward' })
      useRandomRewardStore.getState().assignReward(reward)

      expect(useRandomRewardStore.getState().rewards.size).toBe(1)
      expect(useRandomRewardStore.getState().rewards.get('test-reward')).toBe(reward)
    })

    it('overwrites existing reward with same code', () => {
      const reward1 = createReward({ code: 'same-code', status: 'assigned' })
      const reward2 = createReward({ code: 'same-code', status: 'completed' })

      useRandomRewardStore.getState().assignReward(reward1)
      useRandomRewardStore.getState().assignReward(reward2)

      expect(useRandomRewardStore.getState().rewards.size).toBe(1)
      expect(useRandomRewardStore.getState().rewards.get('same-code')?.status).toBe('completed')
    })

    it('preserves other rewards when adding new one', () => {
      const reward1 = createReward({ code: 'reward-1' })
      const reward2 = createReward({ code: 'reward-2' })

      useRandomRewardStore.getState().assignReward(reward1)
      useRandomRewardStore.getState().assignReward(reward2)

      expect(useRandomRewardStore.getState().rewards.size).toBe(2)
    })
  })

  describe('removeReward', () => {
    it('removes a reward by code', () => {
      const reward = createReward({ code: 'to-remove' })
      useRandomRewardStore.getState().assignReward(reward)
      useRandomRewardStore.getState().removeReward('to-remove')

      expect(useRandomRewardStore.getState().rewards.has('to-remove')).toBe(false)
    })

    it('does not throw when removing nonexistent reward', () => {
      expect(() => {
        useRandomRewardStore.getState().removeReward('nonexistent')
      }).not.toThrow()
    })

    it('preserves other rewards when removing one', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'keep' }))
      useRandomRewardStore.getState().assignReward(createReward({ code: 'remove' }))
      useRandomRewardStore.getState().removeReward('remove')

      expect(useRandomRewardStore.getState().rewards.has('keep')).toBe(true)
      expect(useRandomRewardStore.getState().rewards.size).toBe(1)
    })
  })

  describe('clearAllRewards', () => {
    it('resets all state including dialog and wheel to avoid open-but-empty UI', () => {
      const store = useRandomRewardStore.getState()
      store.assignReward(DAILY_WHEEL_REWARD)
      store.openListDialog()
      store.showPlacement(DAILY_WHEEL_REWARD.code)
      store.openWheel(DAILY_WHEEL_REWARD.code)
      store.startSpin()
      const prize = nth(DAILY_WHEEL_REWARD.prizeTable.items, 0)
      store.completeSpin(prize)

      store.clearAllRewards()

      const next = useRandomRewardStore.getState()
      expect(next.rewards.size).toBe(0)
      expect(next.isListDialogOpen).toBe(false)
      expect(next.placementRewardId).toBeNull()
      expect(next.wheelRewardId).toBeNull()
      expect(next.isSpinning).toBe(false)
      expect(next.wonPrize).toBeNull()
    })
  })

  describe('updateRewardStatus', () => {
    it('updates status of existing reward', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'r1', status: 'assigned' }))
      useRandomRewardStore.getState().updateRewardStatus('r1', 'completed')

      expect(useRandomRewardStore.getState().rewards.get('r1')?.status).toBe('completed')
    })

    it('is a no-op for nonexistent reward', () => {
      useRandomRewardStore.getState().updateRewardStatus('nonexistent', 'completed')
      expect(useRandomRewardStore.getState().rewards.size).toBe(0)
    })
  })

  describe('showPlacement', () => {
    it('sets placementRewardId for assigned reward', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'r1', status: 'assigned' }))
      useRandomRewardStore.getState().showPlacement('r1')

      expect(useRandomRewardStore.getState().placementRewardId).toBe('r1')
    })

    it('does not show placement for completed reward', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'r1', status: 'completed' }))
      useRandomRewardStore.getState().showPlacement('r1')

      expect(useRandomRewardStore.getState().placementRewardId).toBeNull()
    })

    it('does not show placement for nonexistent reward', () => {
      useRandomRewardStore.getState().showPlacement('nonexistent')
      expect(useRandomRewardStore.getState().placementRewardId).toBeNull()
    })
  })

  describe('openWheel', () => {
    it('opens wheel and closes placement for assigned reward', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'r1', status: 'assigned' }))
      useRandomRewardStore.getState().showPlacement('r1')
      useRandomRewardStore.getState().openWheel('r1')

      const state = useRandomRewardStore.getState()
      expect(state.wheelRewardId).toBe('r1')
      expect(state.placementRewardId).toBeNull()
      expect(state.isSpinning).toBe(false)
      expect(state.wonPrize).toBeNull()
    })

    it('does not open wheel for completed reward', () => {
      useRandomRewardStore.getState().assignReward(createReward({ code: 'r1', status: 'completed' }))
      useRandomRewardStore.getState().openWheel('r1')

      expect(useRandomRewardStore.getState().wheelRewardId).toBeNull()
    })

    it('does not open wheel for nonexistent reward', () => {
      useRandomRewardStore.getState().openWheel('nonexistent')
      expect(useRandomRewardStore.getState().wheelRewardId).toBeNull()
    })
  })

  describe('spin lifecycle', () => {
    it('follows assign → open wheel → spin → complete → claim flow', () => {
      const store = useRandomRewardStore.getState()
      const reward = createReward({ code: 'lifecycle', status: 'assigned' })
      const prize: PrizeTableItem = nth(DAILY_WHEEL_REWARD.prizeTable.items, 0)

      // 1. Assign
      store.assignReward(reward)
      expect(useRandomRewardStore.getState().rewards.has('lifecycle')).toBe(true)

      // 2. Open wheel
      store.openWheel('lifecycle')
      expect(useRandomRewardStore.getState().wheelRewardId).toBe('lifecycle')

      // 3. Start spin
      store.startSpin()
      expect(useRandomRewardStore.getState().isSpinning).toBe(true)

      // 4. Complete spin
      store.completeSpin(prize)
      let state = useRandomRewardStore.getState()
      expect(state.isSpinning).toBe(false)
      expect(state.wonPrize).toBe(prize)

      // 5. Claim
      store.claimReward('lifecycle')
      state = useRandomRewardStore.getState()
      expect(state.rewards.get('lifecycle')?.status).toBe('completed')
      expect(state.wheelRewardId).toBeNull()
      expect(state.wonPrize).toBeNull()
    })
  })

  describe('claimReward', () => {
    it('marks reward as completed and resets all UI state', () => {
      const store = useRandomRewardStore.getState()
      store.assignReward(createReward({ code: 'c1', status: 'assigned' }))
      store.openWheel('c1')
      store.startSpin()
      store.completeSpin(nth(DAILY_WHEEL_REWARD.prizeTable.items, 0))

      store.claimReward('c1')

      const state = useRandomRewardStore.getState()
      expect(state.rewards.get('c1')?.status).toBe('completed')
      expect(state.wheelRewardId).toBeNull()
      expect(state.placementRewardId).toBeNull()
      expect(state.isSpinning).toBe(false)
      expect(state.wonPrize).toBeNull()
    })

    it('is a no-op for nonexistent reward code', () => {
      const stateBefore = useRandomRewardStore.getState()
      stateBefore.claimReward('nonexistent')
      // Should not throw or change state
      expect(useRandomRewardStore.getState().rewards.size).toBe(0)
    })
  })

  describe('getAssignedRewards', () => {
    it('returns only rewards with assigned status', () => {
      const store = useRandomRewardStore.getState()
      store.assignReward(createReward({ code: 'a1', status: 'assigned' }))
      store.assignReward(createReward({ code: 'a2', status: 'completed' }))
      store.assignReward(createReward({ code: 'a3', status: 'assigned' }))

      const assigned = useRandomRewardStore.getState().getAssignedRewards()
      expect(assigned).toHaveLength(2)
      expect(assigned.map((r) => r.code).sort()).toEqual(['a1', 'a3'])
    })

    it('returns empty array when no rewards exist', () => {
      expect(useRandomRewardStore.getState().getAssignedRewards()).toEqual([])
    })
  })

  describe('closeWheel', () => {
    it('resets wheel state without affecting rewards', () => {
      const store = useRandomRewardStore.getState()
      store.assignReward(createReward({ code: 'r1', status: 'assigned' }))
      store.openWheel('r1')
      store.startSpin()

      store.closeWheel()

      const state = useRandomRewardStore.getState()
      expect(state.wheelRewardId).toBeNull()
      expect(state.isSpinning).toBe(false)
      expect(state.wonPrize).toBeNull()
      // Reward is still in the store
      expect(state.rewards.has('r1')).toBe(true)
    })
  })
})
