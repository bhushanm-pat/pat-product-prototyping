import { afterEach, describe, expect, it } from 'vitest'

import { useCreatorStore } from '@/app/stores/features/useCreatorStore'

const CREATOR_STORE_RESET_STATE = {
  isCreatorMode: false,
  isStreaming: false,
  streamingMethod: 'webrtc' as const,
  streamStatus: 'offline' as const,
  playTogetherViewers: 0,
  whitelistStatus: 'unknown' as const,
  geoCoveragePercent: 85,
  isAssistantOpen: false,
}

describe('useCreatorStore', () => {
  afterEach(() => {
    localStorage.clear()
    useCreatorStore.setState(CREATOR_STORE_RESET_STATE)
  })

  it('keeps Play Together viewer counts finite non-negative integers', () => {
    useCreatorStore.getState().setPlayTogetherViewers(18.9)

    expect(useCreatorStore.getState().playTogetherViewers).toBe(18)

    useCreatorStore.getState().setPlayTogetherViewers(-4)

    expect(useCreatorStore.getState().playTogetherViewers).toBe(0)

    useCreatorStore.getState().setPlayTogetherViewers(42)
    useCreatorStore.getState().setPlayTogetherViewers(Number.NaN)
    useCreatorStore.getState().setPlayTogetherViewers(Number.POSITIVE_INFINITY)

    expect(useCreatorStore.getState().playTogetherViewers).toBe(42)
  })

  it('keeps geo coverage finite and within percentage bounds', () => {
    useCreatorStore.getState().setGeoCoveragePercent(125)

    expect(useCreatorStore.getState().geoCoveragePercent).toBe(100)

    useCreatorStore.getState().setGeoCoveragePercent(-20)

    expect(useCreatorStore.getState().geoCoveragePercent).toBe(0)

    useCreatorStore.getState().setGeoCoveragePercent(72.5)
    useCreatorStore.getState().setGeoCoveragePercent(Number.NaN)
    useCreatorStore.getState().setGeoCoveragePercent(Number.NEGATIVE_INFINITY)

    expect(useCreatorStore.getState().geoCoveragePercent).toBe(72.5)
  })

  it('resets unavailable creator runtime state without changing creator defaults outside that cleanup', () => {
    useCreatorStore.setState({
      isCreatorMode: true,
      isStreaming: true,
      streamingMethod: 'rtmp',
      streamStatus: 'live',
      playTogetherViewers: 240,
      whitelistStatus: 'allowed',
      geoCoveragePercent: 40,
      isAssistantOpen: true,
    })

    useCreatorStore.getState().resetUnavailableCreatorState()

    expect(useCreatorStore.getState()).toMatchObject({
      isCreatorMode: false,
      isStreaming: false,
      streamingMethod: 'rtmp',
      streamStatus: 'offline',
      playTogetherViewers: 0,
      whitelistStatus: 'unknown',
      geoCoveragePercent: 40,
      isAssistantOpen: false,
    })
  })
})
