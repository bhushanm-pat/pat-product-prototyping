import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useWheelStateMachine } from './useWheelStateMachine'

function queuedRng(values: readonly number[]): () => number {
  let index = 0
  return () => {
    const value = values[index] ?? 0
    index += 1
    return value
  }
}

describe('useWheelStateMachine', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('clamps winningSegmentIndex above range to the last segment', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()

    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 3,
        winningSegmentIndex: 99,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
      vi.advanceTimersByTime(8000)
    })

    expect(onSpinComplete).toHaveBeenCalledWith(2)
  })

  it('clamps negative winningSegmentIndex to zero', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()

    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 4,
        winningSegmentIndex: -2,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
      vi.advanceTimersByTime(8000)
    })

    expect(onSpinComplete).toHaveBeenCalledWith(0)
  })

  it('normalizes non-positive segmentCount to one segment', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()

    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 0,
        winningSegmentIndex: 4,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
      vi.advanceTimersByTime(8000)
    })

    expect(onSpinComplete).toHaveBeenCalledWith(0)
  })

  it('keeps initial rotation finite when jackpot index is provided with non-positive segmentCount', () => {
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 0,
        jackpotSegmentIndex: 2,
      }),
    )

    expect(result.current.rotation).toBe(180)
  })

  it('starts in IDLE state with isSpinning false', () => {
    const { result } = renderHook(() => useWheelStateMachine({ segmentCount: 6 }))

    expect(result.current.state).toBe('IDLE')
    expect(result.current.isSpinning).toBe(false)
  })

  it('transitions to SPINNING when startSpin is called', () => {
    vi.useFakeTimers()
    const { result } = renderHook(() => useWheelStateMachine({ segmentCount: 6, winningSegmentIndex: 2 }))

    act(() => {
      result.current.startSpin()
    })

    expect(result.current.state).toBe('SPINNING')
    expect(result.current.isSpinning).toBe(true)
  })

  it('uses injected rng for fallback target segment and full spin count', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 6,
        rng: queuedRng([0.5, 0]),
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
    })

    expect(result.current.targetRotation).toBe(1590)

    act(() => {
      vi.advanceTimersByTime(8000)
    })
    expect(onSpinComplete).toHaveBeenCalledWith(3)
  })

  it('transitions SPINNING → COMPLETE after 8 seconds and calls onSpinComplete', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 6,
        winningSegmentIndex: 3,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
    })

    expect(result.current.isSpinning).toBe(true)
    expect(onSpinComplete).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(8000)
    })

    expect(result.current.state).toBe('COMPLETE')
    expect(result.current.isSpinning).toBe(false)
    expect(onSpinComplete).toHaveBeenCalledWith(3)
  })

  it('ignores startSpin while already SPINNING (prevents double spin)', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 6,
        winningSegmentIndex: 0,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
    })
    const rotationAfterFirst = result.current.targetRotation

    act(() => {
      result.current.startSpin()
    })

    // targetRotation should not change — second spin was ignored
    expect(result.current.targetRotation).toBe(rotationAfterFirst)

    act(() => {
      vi.advanceTimersByTime(8000)
    })
    // onSpinComplete fires exactly once
    expect(onSpinComplete).toHaveBeenCalledTimes(1)
  })

  it('reset returns to IDLE and clears pending timeout', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 6,
        winningSegmentIndex: 0,
        onSpinComplete,
      }),
    )

    act(() => {
      result.current.startSpin()
    })
    expect(result.current.isSpinning).toBe(true)

    act(() => {
      result.current.reset()
    })
    expect(result.current.state).toBe('IDLE')
    expect(result.current.isSpinning).toBe(false)

    // Advancing should NOT trigger onSpinComplete since reset cleared the timeout
    act(() => {
      vi.advanceTimersByTime(8000)
    })
    expect(onSpinComplete).not.toHaveBeenCalled()
  })

  it('allows re-spin after COMPLETE state', () => {
    vi.useFakeTimers()
    const onSpinComplete = vi.fn()
    const { result } = renderHook(() =>
      useWheelStateMachine({
        segmentCount: 6,
        winningSegmentIndex: 1,
        onSpinComplete,
      }),
    )

    // First spin
    act(() => {
      result.current.startSpin()
      vi.advanceTimersByTime(8000)
    })
    expect(result.current.state).toBe('COMPLETE')

    // Second spin from COMPLETE state
    act(() => {
      result.current.startSpin()
    })
    expect(result.current.state).toBe('SPINNING')

    act(() => {
      vi.advanceTimersByTime(8000)
    })
    expect(onSpinComplete).toHaveBeenCalledTimes(2)
  })
})
