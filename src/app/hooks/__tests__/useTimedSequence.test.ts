import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useTimedSequence } from '@/app/hooks/useTimedSequence'

describe('useTimedSequence', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('runs callbacks at their scheduled delays', () => {
    const first = vi.fn()
    const second = vi.fn()

    renderHook(() => {
      useTimedSequence([
        { delay: 100, callback: first },
        { delay: 250, callback: second },
      ])
    })

    act(() => {
      vi.advanceTimersByTime(99)
    })
    expect(first).not.toHaveBeenCalled()
    expect(second).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(first).toHaveBeenCalledTimes(1)
    expect(second).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(150)
    })
    expect(second).toHaveBeenCalledTimes(1)
  })

  it('clears pending callbacks on unmount', () => {
    const callback = vi.fn()
    const { unmount } = renderHook(() => {
      useTimedSequence([{ delay: 100, callback }])
    })

    unmount()
    act(() => {
      vi.advanceTimersByTime(100)
    })

    expect(callback).not.toHaveBeenCalled()
  })
})
