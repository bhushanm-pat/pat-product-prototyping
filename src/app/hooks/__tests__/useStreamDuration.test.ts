import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useStreamDuration } from '../useStreamDuration'

describe('useStreamDuration', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('refreshes formatted stream duration each second', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, unmount } = renderHook(() => useStreamDuration(start - 58_000))
    expect(result.current).toBe('0:58')

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(result.current).toBe('1:00')
    unmount()
  })
})
