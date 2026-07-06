import { act, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { useFlipAnimation } from '../useFlipAnimation'

describe('useFlipAnimation', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('toggles on the configured interval while enabled', () => {
    vi.useFakeTimers()
    const { result, unmount } = renderHook(() => useFlipAnimation(1000, true))

    expect(result.current.isFlipped).toBe(false)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isFlipped).toBe(true)

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isFlipped).toBe(false)
    unmount()
  })

  it('resets to the front side when disabled', () => {
    vi.useFakeTimers()
    const { result, rerender, unmount } = renderHook(({ enabled }) => useFlipAnimation(1000, enabled), {
      initialProps: { enabled: true },
    })

    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(result.current.isFlipped).toBe(true)

    rerender({ enabled: false })
    expect(result.current.isFlipped).toBe(false)
    unmount()
  })
})
