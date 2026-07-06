import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useTemporaryFlag } from '@/app/hooks/useTemporaryFlag'

describe('useTemporaryFlag', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('activates and automatically resets after the configured duration', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useTemporaryFlag({ durationMs: 1000 }))

    act(() => {
      result.current.activate()
    })

    expect(result.current.isActive).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.isActive).toBe(false)
  })

  it('restarts the reset timer on repeated activation', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useTemporaryFlag({ durationMs: 1000 }))

    act(() => {
      result.current.activate()
      vi.advanceTimersByTime(600)
      result.current.activate()
      vi.advanceTimersByTime(600)
    })

    expect(result.current.isActive).toBe(true)

    act(() => {
      vi.advanceTimersByTime(400)
    })

    expect(result.current.isActive).toBe(false)
  })

  it('can deactivate before the timer elapses', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useTemporaryFlag({ durationMs: 1000 }))

    act(() => {
      result.current.activate()
      result.current.deactivate()
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.isActive).toBe(false)
  })
})
