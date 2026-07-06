import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { useWalletStore, useWalletBalance, useWalletActions, useWalletSC } from '@/app/stores/core/useWalletStore'
import { act, renderHook } from '@testing-library/react'

describe('useWalletStore', () => {
  // Reset store before each test
  beforeEach(() => {
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useWalletStore.getState().reset()
  })

  describe('initial state', () => {
    it('initializes GC to 10000', () => {
      const { gc } = useWalletStore.getState()
      expect(gc).toBe(10000)
    })

    it('initializes SC to 1000.00', () => {
      const { sc } = useWalletStore.getState()
      expect(sc).toBe(1000.0)
    })
  })

  describe('addGC', () => {
    it('adds amount to GC balance', () => {
      const { addGC } = useWalletStore.getState()
      addGC(500)
      expect(useWalletStore.getState().gc).toBe(10500)
    })

    it('rounds decimal amounts to integers', () => {
      const { addGC } = useWalletStore.getState()
      addGC(100.7)
      expect(useWalletStore.getState().gc).toBe(10101)
    })

    it('rounds down when decimal is less than 0.5', () => {
      const { addGC } = useWalletStore.getState()
      addGC(100.4)
      expect(useWalletStore.getState().gc).toBe(10100)
    })

    it('ignores invalid GC credits', () => {
      const { addGC } = useWalletStore.getState()
      addGC(0)
      addGC(-100)
      addGC(Number.NaN)
      expect(useWalletStore.getState().gc).toBe(10000)
    })
  })

  describe('addSC', () => {
    it('adds amount to SC balance', () => {
      const { addSC } = useWalletStore.getState()
      addSC(100)
      expect(useWalletStore.getState().sc).toBe(1100.0)
    })

    it('maintains 2 decimal precision', () => {
      const { addSC } = useWalletStore.getState()
      addSC(0.01)
      expect(useWalletStore.getState().sc).toBe(1000.01)
    })

    it('rounds to 2 decimal places', () => {
      const { addSC } = useWalletStore.getState()
      addSC(0.999)
      expect(useWalletStore.getState().sc).toBe(1001.0)
    })

    it('handles multiple additions with precision', () => {
      const { addSC } = useWalletStore.getState()
      addSC(0.1)
      addSC(0.2)
      // 1000 + 0.1 + 0.2 = 1000.30
      expect(useWalletStore.getState().sc).toBe(1000.3)
    })

    it('ignores invalid SC credits', () => {
      const { addSC } = useWalletStore.getState()
      addSC(0)
      addSC(-100)
      addSC(Number.NaN)
      expect(useWalletStore.getState().sc).toBe(1000)
    })
  })

  describe('subtractSC', () => {
    it('subtracts amount from SC balance and returns true', () => {
      const { subtractSC } = useWalletStore.getState()
      const result = subtractSC(100)
      expect(result).toBe(true)
      expect(useWalletStore.getState().sc).toBe(900.0)
    })

    it('returns false when insufficient balance', () => {
      const { subtractSC } = useWalletStore.getState()
      const result = subtractSC(1100)
      expect(result).toBe(false)
      expect(useWalletStore.getState().sc).toBe(1000.0) // unchanged
    })

    it('returns false when amount equals balance exactly and tries more', () => {
      const { subtractSC } = useWalletStore.getState()
      // First subtract exact balance
      subtractSC(1000)
      expect(useWalletStore.getState().sc).toBe(0)
      // Try to subtract more
      const result = subtractSC(0.01)
      expect(result).toBe(false)
    })

    it('succeeds when amount equals balance exactly', () => {
      const { subtractSC } = useWalletStore.getState()
      const result = subtractSC(1000)
      expect(result).toBe(true)
      expect(useWalletStore.getState().sc).toBe(0)
    })

    it('maintains 2 decimal precision after subtraction', () => {
      const { subtractSC } = useWalletStore.getState()
      subtractSC(0.01)
      expect(useWalletStore.getState().sc).toBe(999.99)
    })
  })

  describe('setGC', () => {
    it('sets GC to specific value', () => {
      const { setGC } = useWalletStore.getState()
      setGC(5000)
      expect(useWalletStore.getState().gc).toBe(5000)
    })

    it('rounds to integer', () => {
      const { setGC } = useWalletStore.getState()
      setGC(5000.8)
      expect(useWalletStore.getState().gc).toBe(5001)
    })
  })

  describe('setSC', () => {
    it('sets SC to specific value', () => {
      const { setSC } = useWalletStore.getState()
      setSC(250.5)
      expect(useWalletStore.getState().sc).toBe(250.5)
    })

    it('rounds to 2 decimal places', () => {
      const { setSC } = useWalletStore.getState()
      setSC(250.555)
      expect(useWalletStore.getState().sc).toBe(250.56)
    })
  })

  describe('reset', () => {
    it('resets GC to initial value', () => {
      const { setGC, reset } = useWalletStore.getState()
      setGC(0)
      reset()
      expect(useWalletStore.getState().gc).toBe(10000)
    })

    it('resets SC to initial value', () => {
      const { setSC, reset } = useWalletStore.getState()
      setSC(0)
      reset()
      expect(useWalletStore.getState().sc).toBe(1000.0)
    })
  })

  describe('useWalletBalance hook', () => {
    it('returns gc and sc values', () => {
      const { result } = renderHook(() => useWalletBalance())
      expect(result.current.gc).toBe(10000)
      expect(result.current.sc).toBe(1000.0)
    })

    it('updates when store changes', () => {
      const { result } = renderHook(() => useWalletBalance())
      act(() => {
        useWalletStore.getState().addGC(100)
      })
      expect(result.current.gc).toBe(10100)
    })
  })

  describe('useWalletActions hook', () => {
    it('actions modify store correctly', () => {
      const { result } = renderHook(() => useWalletActions())
      act(() => {
        result.current.addSC(1000)
      })
      expect(useWalletStore.getState().sc).toBe(2000.0)
    })
  })

  describe('floating point edge cases', () => {
    it('handles the classic 0.1 + 0.2 floating point problem', () => {
      const { addSC } = useWalletStore.getState()
      // Reset SC to 0
      useWalletStore.getState().setSC(0)
      addSC(0.1)
      addSC(0.2)
      // Without rounding, 0.1 + 0.2 = 0.30000000000000004
      expect(useWalletStore.getState().sc).toBe(0.3)
    })

    it('handles subtraction across floating point boundaries', () => {
      useWalletStore.getState().setSC(10.01)
      useWalletStore.getState().subtractSC(0.01)
      expect(useWalletStore.getState().sc).toBe(10)
    })

    it('handles many small increments without accumulating float errors', () => {
      useWalletStore.getState().setSC(0)
      for (let i = 0; i < 100; i++) {
        useWalletStore.getState().addSC(0.01)
      }
      expect(useWalletStore.getState().sc).toBe(1)
    })
  })

  describe('negative amount handling', () => {
    it('subtractSC with negative amount does not add funds', () => {
      const initial = useWalletStore.getState().sc
      useWalletStore.getState().subtractSC(-100)
      // Negative subtract is either rejected or clamped — should not increase balance
      expect(useWalletStore.getState().sc).toBeLessThanOrEqual(initial)
    })
  })

  describe('useWalletSC hook', () => {
    it('returns sc value and SC-related actions', () => {
      const { result } = renderHook(() => useWalletSC())
      expect(result.current.sc).toBe(1000.0)
    })

    it('updates sc when store changes', () => {
      const { result } = renderHook(() => useWalletSC())
      act(() => {
        result.current.addSC(50)
      })
      expect(result.current.sc).toBe(1050.0)
    })

    it('subtractSC returns correct boolean', () => {
      const { result } = renderHook(() => useWalletSC())
      let subtractResult: boolean = false
      act(() => {
        subtractResult = result.current.subtractSC(100)
      })
      expect(subtractResult).toBe(true)
      expect(result.current.sc).toBe(900.0)
    })
  })
})
