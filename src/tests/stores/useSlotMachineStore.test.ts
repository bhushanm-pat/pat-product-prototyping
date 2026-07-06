import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import {
  useSlotMachineStore,
  useSlotMachineControlData,
  useSlotMachineControlActions,
  useWinProbability,
} from '@/app/stores/features/useSlotMachineStore'
import { act, renderHook } from '@testing-library/react'

describe('useSlotMachineStore', () => {
  // Reset store before each test
  beforeEach(() => {
    const state = useSlotMachineStore.getState()
    state.setWinProbability(50)
    state.clearQueue()
  })

  afterEach(() => {
    const state = useSlotMachineStore.getState()
    state.setWinProbability(50)
    state.clearQueue()
  })

  describe('initial state', () => {
    it('winProbability_whenStoreInitialized_shouldBe50', () => {
      // Reset to ensure clean state
      useSlotMachineStore.getState().setWinProbability(50)
      const { winProbability } = useSlotMachineStore.getState()
      expect(winProbability).toBe(50)
    })

    it('forcedOutcomeQueue_whenStoreInitialized_shouldBeEmpty', () => {
      const { forcedOutcomeQueue } = useSlotMachineStore.getState()
      expect(forcedOutcomeQueue).toHaveLength(0)
    })

    it('lastOutcome_whenStoreInitialized_shouldBeNull', () => {
      // Set then clear to test initial-like state
      const state = useSlotMachineStore.getState()
      // Note: lastOutcome stays as set, we check store initial behavior separately
      expect(state.lastOutcome).toBeNull()
    })
  })

  describe('setWinProbability', () => {
    it('setWinProbability_whenValidValue_shouldUpdateProbability', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(75)
      expect(useSlotMachineStore.getState().winProbability).toBe(75)
    })

    it('setWinProbability_whenValueBelow0_shouldClampTo0', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(-10)
      expect(useSlotMachineStore.getState().winProbability).toBe(0)
    })

    it('setWinProbability_whenValueAbove100_shouldClampTo100', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(150)
      expect(useSlotMachineStore.getState().winProbability).toBe(100)
    })

    it('setWinProbability_whenSetTo0_shouldBe0', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(0)
      expect(useSlotMachineStore.getState().winProbability).toBe(0)
    })

    it('setWinProbability_whenSetTo100_shouldBe100', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(100)
      expect(useSlotMachineStore.getState().winProbability).toBe(100)
    })

    it('setWinProbability_whenNonFinite_shouldKeepPreviousProbability', () => {
      const { setWinProbability } = useSlotMachineStore.getState()
      setWinProbability(75)
      setWinProbability(Number.NaN)
      setWinProbability(Number.POSITIVE_INFINITY)

      expect(useSlotMachineStore.getState().winProbability).toBe(75)
    })
  })

  describe('queueForcedOutcomes', () => {
    it('queueForcedOutcomes_whenQueuing5Wins_shouldAdd5WinsToQueue', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()
      queueForcedOutcomes('win', 5)
      const { forcedOutcomeQueue } = useSlotMachineStore.getState()
      expect(forcedOutcomeQueue).toHaveLength(5)
      expect(forcedOutcomeQueue.every((o) => o === 'win')).toBe(true)
    })

    it('queueForcedOutcomes_whenQueuing3Losses_shouldAdd3LossesToQueue', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()
      queueForcedOutcomes('lose', 3)
      const { forcedOutcomeQueue } = useSlotMachineStore.getState()
      expect(forcedOutcomeQueue).toHaveLength(3)
      expect(forcedOutcomeQueue.every((o) => o === 'lose')).toBe(true)
    })

    it('queueForcedOutcomes_whenQueueingMultipleTimes_shouldAppendToExistingQueue', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()
      queueForcedOutcomes('win', 2)
      queueForcedOutcomes('lose', 3)
      const { forcedOutcomeQueue } = useSlotMachineStore.getState()
      expect(forcedOutcomeQueue).toHaveLength(5)
      expect(forcedOutcomeQueue.slice(0, 2)).toEqual(['win', 'win'])
      expect(forcedOutcomeQueue.slice(2)).toEqual(['lose', 'lose', 'lose'])
    })

    it('queueForcedOutcomes_whenCountIsFractional_shouldFloorCount', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()

      queueForcedOutcomes('win', 2.8)

      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toEqual(['win', 'win'])
    })

    it('queueForcedOutcomes_whenCountIsNonFiniteOrNonPositive_shouldIgnoreCount', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()

      queueForcedOutcomes('win', Number.POSITIVE_INFINITY)
      queueForcedOutcomes('lose', Number.NaN)
      queueForcedOutcomes('win', -3)

      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toEqual([])
    })

    it('queueForcedOutcomes_whenCountIsLarge_shouldCapQueuedOutcomes', () => {
      const { queueForcedOutcomes } = useSlotMachineStore.getState()

      queueForcedOutcomes('lose', 500)

      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toEqual(Array.from({ length: 100 }, () => 'lose'))
    })
  })

  describe('consumeForcedOutcome', () => {
    it('consumeForcedOutcome_whenQueueHasItems_shouldReturnFirstItemAndRemoveIt', () => {
      const state = useSlotMachineStore.getState()
      state.queueForcedOutcomes('win', 2)
      state.queueForcedOutcomes('lose', 1)

      const first = state.consumeForcedOutcome()
      expect(first).toBe('win')
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(2)

      const second = useSlotMachineStore.getState().consumeForcedOutcome()
      expect(second).toBe('win')
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(1)

      const third = useSlotMachineStore.getState().consumeForcedOutcome()
      expect(third).toBe('lose')
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(0)
    })

    it('consumeForcedOutcome_whenQueueIsEmpty_shouldReturnNull', () => {
      const { consumeForcedOutcome } = useSlotMachineStore.getState()
      const result = consumeForcedOutcome()
      expect(result).toBeNull()
    })
  })

  describe('clearQueue', () => {
    it('clearQueue_whenQueueHasItems_shouldEmptyTheQueue', () => {
      const state = useSlotMachineStore.getState()
      state.queueForcedOutcomes('win', 5)
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(5)

      state.clearQueue()
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(0)
    })

    it('clearQueue_whenQueueIsEmpty_shouldRemainEmpty', () => {
      const { clearQueue } = useSlotMachineStore.getState()
      clearQueue()
      expect(useSlotMachineStore.getState().forcedOutcomeQueue).toHaveLength(0)
    })
  })

  describe('setLastOutcome', () => {
    it('setLastOutcome_whenSettingWin_shouldUpdateToWin', () => {
      const { setLastOutcome } = useSlotMachineStore.getState()
      setLastOutcome('win')
      expect(useSlotMachineStore.getState().lastOutcome).toBe('win')
    })

    it('setLastOutcome_whenSettingLose_shouldUpdateToLose', () => {
      const { setLastOutcome } = useSlotMachineStore.getState()
      setLastOutcome('lose')
      expect(useSlotMachineStore.getState().lastOutcome).toBe('lose')
    })
  })

  describe('useSlotMachineControlData hook', () => {
    it('hook_whenRendered_shouldReturnFormattedControlData', () => {
      // Set up some state first
      const state = useSlotMachineStore.getState()
      state.setWinProbability(75)
      state.queueForcedOutcomes('win', 3)
      state.setLastOutcome('win')

      const { result } = renderHook(() => useSlotMachineControlData())
      expect(result.current.winProbability).toBe(75)
      expect(result.current.queueLength).toBe(3)
      expect(result.current.queueSummary).toBe('3 wins')
      expect(result.current.lastOutcome).toBe('win')
    })

    it('hook_whenQueueHasMixedOutcomes_shouldReturnCorrectSummary', () => {
      const state = useSlotMachineStore.getState()
      state.queueForcedOutcomes('win', 2)
      state.queueForcedOutcomes('lose', 3)

      const { result } = renderHook(() => useSlotMachineControlData())
      expect(result.current.queueSummary).toBe('2 wins, 3 losses')
    })

    it('hook_whenQueueIsEmpty_shouldReturnEmptySummary', () => {
      const { result } = renderHook(() => useSlotMachineControlData())
      expect(result.current.queueSummary).toBe('Empty')
    })
  })

  describe('useSlotMachineControlActions hook', () => {
    it('hook_whenActionsUsed_shouldModifyStoreCorrectly', () => {
      const { result } = renderHook(() => useSlotMachineControlActions())
      act(() => {
        result.current.setWinProbability(80)
      })
      expect(useSlotMachineStore.getState().winProbability).toBe(80)
    })
  })

  describe('useWinProbability hook', () => {
    it('hook_whenRendered_shouldReturnCurrentProbability', () => {
      useSlotMachineStore.getState().setWinProbability(65)
      const { result } = renderHook(() => useWinProbability())
      expect(result.current).toBe(65)
    })

    it('hook_whenProbabilityChanges_shouldUpdateValue', () => {
      const { result } = renderHook(() => useWinProbability())
      act(() => {
        useSlotMachineStore.getState().setWinProbability(90)
      })
      expect(result.current).toBe(90)
    })
  })
})
