import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useCountdown } from './flashOfferUtils'

describe('useCountdown', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('updates remaining seconds from current time', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    vi.useFakeTimers()
    vi.setSystemTime(start)

    const { result, unmount } = renderHook(() => useCountdown(start + 2000, vi.fn()))
    expect(result.current).toBe(2)

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current).toBe(1)
    unmount()
  })

  it('fires expire callback once when countdown reaches zero', () => {
    const start = Date.UTC(2026, 5, 7, 12)
    const onExpire = vi.fn()
    vi.useFakeTimers()
    vi.setSystemTime(start)

    renderHook(() => useCountdown(start + 1000, onExpire))

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('does not expire inactive zero timestamps', () => {
    const onExpire = vi.fn()
    vi.useFakeTimers()
    vi.setSystemTime(Date.UTC(2026, 5, 7, 12))

    renderHook(() => useCountdown(0, onExpire))

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(onExpire).not.toHaveBeenCalled()
  })
})
