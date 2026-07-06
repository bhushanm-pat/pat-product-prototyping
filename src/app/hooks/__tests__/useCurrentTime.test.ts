import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useCurrentTime } from '../useCurrentTime'

describe('useCurrentTime', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('ticks on the configured interval when enabled', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, unmount } = renderHook(() => useCurrentTime({ intervalMs: 1000 }))
    expect(result.current.nowMs).toBe(start)

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.nowMs).toBe(start + 1000)
    unmount()
  })

  it('stays fixed while disabled and refreshes on demand', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, unmount } = renderHook(() => useCurrentTime({ enabled: false, intervalMs: 1000 }))

    act(() => {
      vi.advanceTimersByTime(5000)
    })

    expect(result.current.nowMs).toBe(start)

    act(() => {
      expect(result.current.refreshNow()).toBe(start + 5000)
    })

    expect(result.current.nowMs).toBe(start + 5000)
    unmount()
  })
})
