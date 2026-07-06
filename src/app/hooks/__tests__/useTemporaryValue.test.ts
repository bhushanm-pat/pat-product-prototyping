import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useTemporaryValue } from '@/app/hooks/useTemporaryValue'

describe('useTemporaryValue', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('sets a temporary value and resets it after the configured duration', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useTemporaryValue<string | null>(null, { durationMs: 1000 }))

    act(() => {
      result.current.setTemporaryValue('Stream Key')
    })

    expect(result.current.value).toBe('Stream Key')

    act(() => {
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.value).toBeNull()
  })

  it('uses a custom reset value', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() =>
      useTemporaryValue('idle', {
        durationMs: 500,
        resetValue: 'ready',
      }),
    )

    act(() => {
      result.current.setTemporaryValue('copied')
      vi.advanceTimersByTime(500)
    })

    expect(result.current.value).toBe('ready')
  })

  it('clears a pending timer when reset is called', () => {
    vi.useFakeTimers()

    const { result } = renderHook(() => useTemporaryValue<string | null>(null, { durationMs: 1000 }))

    act(() => {
      result.current.setTemporaryValue('Stream URL')
      result.current.reset()
      vi.advanceTimersByTime(1000)
    })

    expect(result.current.value).toBeNull()
  })
})
