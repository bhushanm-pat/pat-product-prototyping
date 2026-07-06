import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { useLivestreamStore } from '@/app/stores/features/useLivestreamStore'

describe('useLivestreamStore', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2030-01-01T12:00:00.000Z'))
    useLivestreamStore.getState().clearStream()
  })

  afterEach(() => {
    useLivestreamStore.getState().clearStream()
    vi.clearAllTimers()
    vi.restoreAllMocks()
    vi.useRealTimers()
  })

  it('loads @staceyslots with reset player and chat input state while starting chat simulation', () => {
    const setIntervalSpy = vi.spyOn(window, 'setInterval')
    const store = useLivestreamStore.getState()

    store.setPlaying(true)
    store.setMuted(false)
    store.setCurrentTime(45)
    store.setChatInput('pending chat text')
    store.focusChatInput(true)
    store.loadStream('@staceyslots')

    const loadedState = useLivestreamStore.getState()

    expect(loadedState.currentStream?.creator.handle).toBe('@staceyslots')
    expect(loadedState.chatMessages).toEqual(loadedState.currentStream?.recentMessages)
    expect(loadedState.playerState).toMatchObject({
      isPlaying: false,
      isMuted: true,
      currentTime: 0,
      isBuffering: false,
    })
    expect(loadedState.chatInput).toEqual({
      message: '',
      isSending: false,
      isFocused: false,
    })
    expect(loadedState.playTogetherJoined).toBe(false)
    expect(setIntervalSpy).toHaveBeenCalledTimes(1)
    expect(loadedState.chatSimulationId).toBe(setIntervalSpy.mock.results[0]?.value)
  })

  it('joins Play Together through the public action and appends one system message', () => {
    const store = useLivestreamStore.getState()
    store.loadStream('@staceyslots')

    const participantCount = useLivestreamStore.getState().currentStream?.playTogether?.participantCount
    const messageCount = useLivestreamStore.getState().chatMessages.length

    store.joinPlayTogether()

    const joinedState = useLivestreamStore.getState()
    const appendedMessages = joinedState.chatMessages.slice(messageCount)

    expect(joinedState.playTogetherJoined).toBe(true)
    expect(joinedState.currentStream?.playTogether?.participantCount).toBe((participantCount ?? 0) + 1)
    expect(appendedMessages).toEqual([
      {
        id: 'msg-join-1893499200000',
        type: 'system',
        senderName: 'System',
        text: 'You joined the Play Together session!',
        timestamp: 1893499200000,
      },
    ])
  })

  it('clears the stream, stops simulation, and resets stream, chat, player, and input state', () => {
    const clearIntervalSpy = vi.spyOn(window, 'clearInterval')
    const store = useLivestreamStore.getState()

    store.loadStream('@staceyslots')
    store.setPlaying(true)
    store.setCurrentTime(60)
    store.setChatInput('message before clear')
    store.focusChatInput(true)
    store.joinPlayTogether()

    const simulationId = useLivestreamStore.getState().chatSimulationId
    store.clearStream()

    const clearedState = useLivestreamStore.getState()

    expect(clearIntervalSpy).toHaveBeenCalledWith(simulationId)
    expect(clearedState.currentStream).toBeNull()
    expect(clearedState.chatMessages).toEqual([])
    expect(clearedState.playerState).toMatchObject({
      isPlaying: false,
      isMuted: true,
      currentTime: 0,
      isBuffering: false,
    })
    expect(clearedState.chatInput).toEqual({
      message: '',
      isSending: false,
      isFocused: false,
    })
    expect(clearedState.playTogetherJoined).toBe(false)
    expect(clearedState.chatSimulationId).toBeNull()
  })
})
