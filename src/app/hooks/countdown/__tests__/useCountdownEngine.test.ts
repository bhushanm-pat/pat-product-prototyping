import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useCountdownEngine } from '../useCountdownEngine'

describe('useCountdownEngine', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('reports remaining ms and not-expired for a future target', () => {
    const target = Date.now() + 10_000
    const { result } = renderHook(() => useCountdownEngine(target))
    expect(result.current.timeLeftMs).toBe(10_000)
    expect(result.current.isExpired).toBe(false)
  })

  it('reports expired with zero remaining for a past target', () => {
    const { result } = renderHook(() => useCountdownEngine(Date.now() - 1_000))
    expect(result.current.timeLeftMs).toBe(0)
    expect(result.current.isExpired).toBe(true)
  })

  it('treats a null target as disabled and expired', () => {
    const onExpire = vi.fn()
    const { result } = renderHook(() => useCountdownEngine(null, { onExpire }))
    expect(result.current.timeLeftMs).toBe(0)
    expect(result.current.isExpired).toBe(true)

    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    // Disabled targets never fire onExpire.
    expect(onExpire).not.toHaveBeenCalled()
  })

  it('treats a non-finite target as already expired and fires onExpire once', () => {
    const onExpire = vi.fn()
    const { result } = renderHook(() => useCountdownEngine(Number.NaN, { onExpire }))
    expect(result.current.isExpired).toBe(true)
    expect(result.current.timeLeftMs).toBe(0)
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('fires onExpire exactly once when the timer crosses into expired', () => {
    const onExpire = vi.fn()
    const target = Date.now() + 1_500
    renderHook(() => useCountdownEngine(target, { onExpire }))

    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    // Subsequent ticks must not re-fire.
    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('does not fire onExpire when disabled even with a past target', () => {
    const onExpire = vi.fn()
    const target = Date.now() - 1_000
    renderHook(() => useCountdownEngine(target, { onExpire, enabled: false }))

    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(onExpire).not.toHaveBeenCalled()
  })

  it('re-fires onExpire after the target changes to a new future time', () => {
    const onExpire = vi.fn()
    const { rerender } = renderHook(({ target }) => useCountdownEngine(target, { onExpire }), {
      initialProps: { target: Date.now() + 1_000 },
    })

    act(() => {
      vi.advanceTimersByTime(1_500)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    rerender({ target: Date.now() + 3_000 })
    act(() => {
      vi.advanceTimersByTime(3_500)
    })
    expect(onExpire).toHaveBeenCalledTimes(2)
  })

  it('fires onExpire once at mount when already expired (no re-fire on ticks)', () => {
    const onExpire = vi.fn()
    const target = Date.now() - 5_000
    renderHook(() => useCountdownEngine(target, { onExpire }))

    // Already expired at mount: fires exactly once.
    expect(onExpire).toHaveBeenCalledTimes(1)

    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('stops ticking after expiry when stopTickOnExpire is set', () => {
    const target = Date.now() + 1_000
    const { result } = renderHook(() => useCountdownEngine(target, { stopTickOnExpire: true }))

    act(() => {
      vi.advanceTimersByTime(1_500)
    })
    expect(result.current.isExpired).toBe(true)
    const settledNow = result.current.nowMs

    // The tick is disabled post-expiry, so nowMs no longer advances.
    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(result.current.nowMs).toBe(settledNow)
  })

  it('keeps ticking after expiry when stopTickOnExpire is not set', () => {
    const target = Date.now() + 1_000
    const { result } = renderHook(() => useCountdownEngine(target))

    act(() => {
      vi.advanceTimersByTime(1_500)
    })
    expect(result.current.isExpired).toBe(true)
    const expiredNow = result.current.nowMs

    // Default behavior keeps ticking even after expiry.
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(result.current.nowMs).toBeGreaterThan(expiredNow)
  })
})
