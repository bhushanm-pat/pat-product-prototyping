import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useTimeoutRegistry } from '@/app/hooks/useTimeoutRegistry'

describe('useTimeoutRegistry', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('clears scheduled timeouts on unmount', () => {
    const callback = vi.fn()
    const { result, unmount } = renderHook(() => useTimeoutRegistry())

    act(() => {
      result.current.scheduleTimeout(callback, 100)
    })

    unmount()
    act(() => {
      vi.advanceTimersByTime(100)
    })

    expect(callback).not.toHaveBeenCalled()
  })

  it('can clear scheduled timeouts imperatively', () => {
    const callback = vi.fn()
    const { result } = renderHook(() => useTimeoutRegistry())

    act(() => {
      result.current.scheduleTimeout(callback, 100)
      result.current.clearTimeouts()
      vi.advanceTimersByTime(100)
    })

    expect(callback).not.toHaveBeenCalled()
  })
})
