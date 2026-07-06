import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useCountUp } from '@/app/hooks/useCountUp'

/**
 * Deterministic raf/clock harness: callbacks queue up and only run when the
 * test advances the virtual clock, so eased frames are fully reproducible.
 */
function createRafHarness() {
  let now = 0
  let nextHandle = 1
  const callbacks = new Map<number, FrameRequestCallback>()

  const raf = vi.fn((cb: FrameRequestCallback) => {
    const handle = nextHandle++
    callbacks.set(handle, cb)
    return handle
  })

  const caf = vi.fn((handle: number) => {
    callbacks.delete(handle)
  })

  /** Advance the clock by `ms` and flush exactly the frames queued at each step. */
  function advance(ms: number, stepMs = ms) {
    let remaining = ms
    while (remaining > 0) {
      const delta = Math.min(stepMs, remaining)
      now += delta
      remaining -= delta
      const pending = [...callbacks.entries()]
      callbacks.clear()
      for (const [, cb] of pending) cb(now)
    }
  }

  return {
    raf,
    caf,
    advance,
    nowFn: () => now,
    pendingCount: () => callbacks.size,
  }
}

describe('useCountUp', () => {
  let harness: ReturnType<typeof createRafHarness>

  beforeEach(() => {
    harness = createRafHarness()
    vi.stubGlobal('requestAnimationFrame', harness.raf)
    vi.stubGlobal('cancelAnimationFrame', harness.caf)
    vi.spyOn(performance, 'now').mockImplementation(harness.nowFn)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('starts at the initial value', () => {
    const { result } = renderHook(() => useCountUp(5))
    expect(result.current.value).toBe(5)
  })

  it('lands exactly on the target when the animation completes', () => {
    const { result } = renderHook(() => useCountUp(0))

    act(() => {
      result.current.start(1000, { durationMs: 700 })
    })

    // Mid-flight at the half-duration mark the cubic ease-out is exact:
    // progress 0.5 -> 1 - 0.5^3 = 0.875 -> round(0.875 * 1000) = 875.
    act(() => {
      harness.advance(350, 350)
    })
    expect(result.current.value).toBe(875)

    // At/after the duration the value is exactly the target, no overshoot.
    act(() => {
      harness.advance(700, 50)
    })
    expect(result.current.value).toBe(1000)
    expect(harness.pendingCount()).toBe(0)
  })

  it('uses the default duration when none is given', () => {
    const { result } = renderHook(() => useCountUp(0))

    act(() => {
      result.current.start(500)
    })
    // Default duration is 700ms, so at t=350 progress is exactly 0.5:
    // eased 0.875 -> round(0.875 * 500) = 438. A shorter duration would read higher.
    act(() => {
      harness.advance(350, 350)
    })
    expect(result.current.value).toBe(438)

    act(() => {
      harness.advance(350, 50)
    })
    expect(result.current.value).toBe(500)
  })

  it('restart cancels the prior run with no stale writes', () => {
    const { result } = renderHook(() => useCountUp(0))

    act(() => {
      result.current.start(1000, { durationMs: 700 })
    })
    act(() => {
      harness.advance(200, 50)
    })

    // Restart toward a smaller target; the first run must be cancelled.
    act(() => {
      result.current.start(10, { durationMs: 700 })
    })
    expect(harness.caf).toHaveBeenCalled()

    act(() => {
      harness.advance(700, 50)
    })

    // If the stale run leaked it would have written ~1000; it must not.
    expect(result.current.value).toBe(10)
    expect(harness.pendingCount()).toBe(0)
  })

  it('setNow wins over a running animation and stops it', () => {
    const { result } = renderHook(() => useCountUp(0))

    act(() => {
      result.current.start(1000, { durationMs: 700 })
    })
    act(() => {
      harness.advance(200, 50)
    })

    act(() => {
      result.current.setNow(42)
    })
    expect(result.current.value).toBe(42)
    expect(harness.caf).toHaveBeenCalled()
    expect(harness.pendingCount()).toBe(0)

    // No queued frame remains to clobber the value.
    act(() => {
      harness.advance(700, 50)
    })
    expect(result.current.value).toBe(42)
  })

  it('cancels the in-flight animation on unmount without errors', () => {
    const { result, unmount } = renderHook(() => useCountUp(0))

    act(() => {
      result.current.start(1000, { durationMs: 700 })
    })
    act(() => {
      harness.advance(200, 50)
    })

    expect(() => {
      unmount()
    }).not.toThrow()
    expect(harness.caf).toHaveBeenCalled()
    expect(harness.pendingCount()).toBe(0)
  })
})
