import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useCountdownSeconds } from '../useCountdownSeconds'

describe('useCountdownSeconds', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('counts down from the initial value by elapsed seconds', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, unmount } = renderHook(() => useCountdownSeconds(5))
    expect(result.current).toBe(5)

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(result.current).toBe(3)
    unmount()
  })

  it('resets when initial seconds changes', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, rerender, unmount } = renderHook(({ seconds }) => useCountdownSeconds(seconds), {
      initialProps: { seconds: 5 },
    })

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(result.current).toBe(2)

    rerender({ seconds: 10 })
    expect(result.current).toBe(10)
    unmount()
  })
})
