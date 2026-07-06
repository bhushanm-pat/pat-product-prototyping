import { act, renderHook } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useQuestlineState } from '@/app/components/dialogs/FigmaQuestDialog/lib/hooks/useQuestlineState'
import type { QuestlineExport } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

const QUESTLINE_DATA = {
  frameSize: { width: 320, height: 480 },
  quests: [],
} as unknown as QuestlineExport

describe('useQuestlineState', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('clears pending button reset timer on unmount', () => {
    const setTimeoutSpy = vi.spyOn(globalThis, 'setTimeout')
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')
    const { result, unmount } = renderHook(() => useQuestlineState(QUESTLINE_DATA))

    act(() => {
      result.current.handleButtonClick()
    })

    const resetTimerIndex = setTimeoutSpy.mock.calls.findIndex(([, delay]) => delay === 150)
    if (resetTimerIndex < 0) {
      throw new Error('Expected button reset timeout to be scheduled')
    }
    const resetTimerId = setTimeoutSpy.mock.results[resetTimerIndex]?.value
    if (resetTimerId === undefined) {
      throw new Error('Expected button reset timeout id to be captured')
    }

    unmount()

    expect(clearTimeoutSpy).toHaveBeenCalledWith(resetTimerId)
  })
})
