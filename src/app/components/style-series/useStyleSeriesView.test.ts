import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  formatStyleSeriesCountdown,
  getStyleSeriesViewNow,
  useStyleSeriesView,
} from '@/app/components/style-series/useStyleSeriesView'
import { useStyleSeriesStore } from '@/app/stores/features/prototypes/useStyleSeriesStore'

const START_TIME_MS = Date.UTC(2026, 5, 1, 10, 0, 0)

describe('style-series view helpers', () => {
  it('formats countdown values with existing minimum-minute behavior', () => {
    expect(formatStyleSeriesCountdown(5 * 3_600_000 + 12 * 60_000)).toBe('5h 12m')
    expect(formatStyleSeriesCountdown(45 * 60_000)).toBe('45m')
    expect(formatStyleSeriesCountdown(0)).toBe('1m')
  })

  it('applies demo day offset to the view clock', () => {
    expect(getStyleSeriesViewNow(START_TIME_MS, 86_400_000).toISOString()).toBe('2026-06-02T10:00:00.000Z')
  })
})

describe('useStyleSeriesView', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
    vi.setSystemTime(START_TIME_MS)
    useStyleSeriesStore.getState().reset()
  })

  afterEach(() => {
    useStyleSeriesStore.getState().reset()
    vi.useRealTimers()
  })

  it('ticks stage countdown through the shared current-time hook', async () => {
    const { result } = renderHook(() => useStyleSeriesView('jackpota'))

    await act(async () => {
      await vi.advanceTimersByTimeAsync(0)
    })

    expect(result.current.stageEndsIn).toBe('14h 0m')

    await act(async () => {
      await vi.advanceTimersByTimeAsync(60_000)
    })

    expect(result.current.stageEndsIn).toBe('13h 59m')
  })
})
