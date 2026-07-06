import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useCountdown } from '../useCountdown'

describe('useCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns expired state when expiresAt is null', () => {
    const { result } = renderHook(() => useCountdown(null))
    expect(result.current.isExpired).toBe(true)
    expect(result.current.formatted).toBe('')
    expect(result.current.timeLeft).toBe(0)
  })

  it('returns expired state when expiresAt is undefined', () => {
    const { result } = renderHook(() => useCountdown(undefined))
    expect(result.current.isExpired).toBe(true)
  })

  it('returns expired state when expiresAt is in the past', () => {
    const { result } = renderHook(() => useCountdown(Date.now() - 1000))
    expect(result.current.isExpired).toBe(true)
    expect(result.current.formatted).toBe('0s')
  })

  it('formats hours, minutes, seconds for multi-hour countdown', () => {
    const expiresAt = Date.now() + 2 * 3_600_000 + 34 * 60_000 + 12_000
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.formatted).toBe('2h 34m 12s')
    expect(result.current.isExpired).toBe(false)
  })

  it('formats minutes and seconds when < 1 hour', () => {
    const expiresAt = Date.now() + 34 * 60_000 + 12_000
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.formatted).toBe('34m 12s')
  })

  it('formats only seconds when < 1 minute', () => {
    const expiresAt = Date.now() + 45_000
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.formatted).toBe('45s')
  })

  it('sets isWarning when < 1 hour remaining', () => {
    const expiresAt = Date.now() + 59 * 60_000 // 59 minutes
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.isWarning).toBe(true)
    expect(result.current.isUrgent).toBe(false)
  })

  it('does not set isWarning when >= 1 hour remaining', () => {
    const expiresAt = Date.now() + 61 * 60_000 // 61 minutes
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.isWarning).toBe(false)
  })

  it('sets isUrgent when < 5 minutes remaining', () => {
    const expiresAt = Date.now() + 4 * 60_000 // 4 minutes
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.isUrgent).toBe(true)
    expect(result.current.isWarning).toBe(true) // also warning
  })

  it('does not set isUrgent when >= 5 minutes', () => {
    const expiresAt = Date.now() + 6 * 60_000
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.isUrgent).toBe(false)
  })

  it('isUrgent and isWarning are false when expired', () => {
    const { result } = renderHook(() => useCountdown(Date.now() - 1))
    expect(result.current.isUrgent).toBe(false)
    expect(result.current.isWarning).toBe(false)
  })

  it('calls onExpire exactly once when timer expires', () => {
    const onExpire = vi.fn()
    const expiresAt = Date.now() + 1_500

    renderHook(() => useCountdown(expiresAt, onExpire))

    // Advance past expiry — uses RAF + setTimeout internally
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    // Further ticks should not re-fire
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)
  })

  it('resets expired tracking when expiresAt changes', () => {
    const onExpire = vi.fn()
    const { rerender } = renderHook(({ expiresAt }) => useCountdown(expiresAt, onExpire), {
      initialProps: { expiresAt: Date.now() + 1_000 },
    })

    act(() => {
      vi.advanceTimersByTime(1_500)
    })
    expect(onExpire).toHaveBeenCalledTimes(1)

    // New future time
    rerender({ expiresAt: Date.now() + 3_000 })
    act(() => {
      vi.advanceTimersByTime(3_500)
    })
    expect(onExpire).toHaveBeenCalledTimes(2)
  })

  it('timeLeft is 0 when expired, positive otherwise', () => {
    const expiresAt = Date.now() + 10_000
    const { result } = renderHook(() => useCountdown(expiresAt))
    expect(result.current.timeLeft).toBe(10_000)

    act(() => {
      vi.advanceTimersByTime(11_000)
    })
    expect(result.current.timeLeft).toBe(0)
  })
})
