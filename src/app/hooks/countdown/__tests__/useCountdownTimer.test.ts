import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { formatCountdownVerbose } from '@/app/utils/timeFormatters'
import { useCountdownTimer } from '../useCountdownTimer'

describe('useCountdownTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-03-15T12:00:00.000Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns expiredText for invalid date input', () => {
    const { result } = renderHook(() => useCountdownTimer('', { expiredText: '00:00' }))
    expect(result.current).toBe('00:00')
  })

  it('returns formatted compact countdown for future time', () => {
    // 2 hours from now
    const endTime = Date.now() + 2 * 3_600_000
    const { result } = renderHook(() => useCountdownTimer(endTime))
    expect(result.current).toBe('02:00:00')
  })

  it('returns day format for > 24 hours', () => {
    const endTime = Date.now() + 3 * 86_400_000 + 5 * 3_600_000
    const { result } = renderHook(() => useCountdownTimer(endTime))
    expect(result.current).toBe('3d 5h')
  })

  it('ticks down each second', () => {
    const endTime = Date.now() + 5_000 // 5 seconds
    const { result } = renderHook(() => useCountdownTimer(endTime))
    expect(result.current).toBe('00:00:05')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe('00:00:04')

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current).toBe('00:00:03')
  })

  it('transitions to expired text when countdown reaches zero', () => {
    const endTime = Date.now() + 2_000 // 2 seconds
    const { result } = renderHook(() => useCountdownTimer(endTime))
    expect(result.current).toBe('00:00:02')

    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(result.current).toBe('Expired')
  })

  it('calls onCountdownEnd exactly once when timer expires', () => {
    const onEnd = vi.fn()
    const endTime = Date.now() + 1_000
    renderHook(() => useCountdownTimer(endTime, { onCountdownEnd: onEnd }))

    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(onEnd).toHaveBeenCalledTimes(1)

    // Should not call again on subsequent ticks
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('supports legacy callback signature', () => {
    const onEnd = vi.fn()
    const endTime = Date.now() + 1_000
    renderHook(() => useCountdownTimer(endTime, onEnd))

    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('uses custom formatter when provided', () => {
    const endTime = Date.now() + 45 * 60_000 + 10_000 // 45:10
    const { result } = renderHook(() => useCountdownTimer(endTime, { formatter: formatCountdownVerbose }))
    // formatCountdownVerbose for < 1 hour returns MM:SS
    expect(result.current).toBe('45:10')
  })

  it('uses custom expiredText', () => {
    const endTime = Date.now() - 1_000
    const { result } = renderHook(() => useCountdownTimer(endTime, { expiredText: 'DONE' }))
    expect(result.current).toBe('DONE')
  })

  it('resets ended state when endTime changes', () => {
    const onEnd = vi.fn()
    const endTime1 = Date.now() + 1_000
    const { result, rerender } = renderHook(({ endTime }) => useCountdownTimer(endTime, { onCountdownEnd: onEnd }), {
      initialProps: { endTime: endTime1 },
    })

    // Expire the first timer
    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(result.current).toBe('Expired')
    expect(onEnd).toHaveBeenCalledTimes(1)

    // Set a new future endTime
    const endTime2 = Date.now() + 5_000
    rerender({ endTime: endTime2 })

    expect(result.current).toBe('00:00:05')

    // Expire the second timer — onEnd should fire again
    act(() => {
      vi.advanceTimersByTime(5_000)
    })
    expect(onEnd).toHaveBeenCalledTimes(2)
  })

  it('returns "Expired" by default when no expiredText is set', () => {
    const endTime = Date.now() - 1
    const { result } = renderHook(() => useCountdownTimer(endTime))
    expect(result.current).toBe('Expired')
  })

  it('initializes with correct value — no empty flash', () => {
    const endTime = Date.now() + 90_000 // 1:30
    const { result } = renderHook(() => useCountdownTimer(endTime))
    // First render should already have the computed value
    expect(result.current).toBe('00:01:30')
  })
})
