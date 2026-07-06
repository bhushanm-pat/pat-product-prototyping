import { describe, expect, it } from 'vitest'
import type {
  ChatInputState,
  Livestream,
  PlayerState,
  PlayTogetherSession,
  StreamChatMessage,
} from '@/app/types/livestream'
import {
  appendLivestreamChatMessage,
  createSentLivestreamChatState,
  getNextChatSimulationDelay,
  updateLivestreamPlayerVolume,
  updateLivestreamPlayTogetherParticipant,
  updateLivestreamPlayTogetherSession,
} from './livestreamStoreModel'

const playerState: PlayerState = {
  isPlaying: true,
  isMuted: false,
  volume: 0.5,
  isFullscreen: false,
  currentTime: 15,
  duration: 120,
  isBuffering: false,
}

const playTogetherSession: PlayTogetherSession = {
  id: 'pt-session-1',
  creatorCode: 'creator-1',
  status: 'active',
  gameCode: 'game-1',
  gameTitle: 'Bonus Bonanza',
  gameThumbnail: '/assets/images/game-thumbnails/game-1.webp',
  participantCount: 2,
  maxParticipants: 10,
  creatorBet: 1,
  userBet: 1,
  userRounds: 10,
  roundsPlayed: 3,
  totalBet: 3,
  totalWin: 0,
  currency: 'SC',
  startedAt: 1000,
  maxMultiplier: 1,
  multiplierHistory: [],
  allowedWagers: {
    GC: [100],
    SC: [1],
  },
}

const livestream: Livestream = {
  id: 'stream-1',
  creator: {
    code: 'creator-1',
    handle: '@creator',
    displayName: 'Creator',
    description: 'Creator stream',
    avatarImageUrl: null,
    bannerImageUrl: null,
  },
  status: 'live',
  title: 'Live slots',
  viewerCount: 50,
  peakViewerCount: 75,
  startedAt: 500,
  videoUrl: '/assets/videos/stream.mp4',
  chatEnabled: true,
  playTogether: playTogetherSession,
  recentMessages: [],
  featuredViewers: [],
}

function createChatMessage(index: number): StreamChatMessage {
  return {
    id: `msg-${String(index)}`,
    type: 'message',
    senderName: 'Viewer',
    text: `Message ${String(index)}`,
    timestamp: index,
  }
}

describe('livestreamStoreModel', () => {
  it('uses injected rng for chat simulation jitter', () => {
    expect(getNextChatSimulationDelay(() => 0)).toBe(3000)
    expect(getNextChatSimulationDelay(() => 0.5)).toBe(5000)
    expect(getNextChatSimulationDelay(() => 1)).toBe(7000)
  })

  it('appends chat messages in order and caps history at the newest 100 messages', () => {
    const messages = Array.from({ length: 100 }, (_, index) => createChatMessage(index))

    const nextMessages = appendLivestreamChatMessage(messages, createChatMessage(100))

    expect(nextMessages).toHaveLength(100)
    expect(nextMessages[0]?.id).toBe('msg-1')
    expect(nextMessages[98]?.id).toBe('msg-99')
    expect(nextMessages[99]?.id).toBe('msg-100')
    expect(nextMessages.some((message) => message.id === 'msg-0')).toBe(false)
  })

  it('clamps volume while muting only when the raw volume input is exactly zero', () => {
    expect(updateLivestreamPlayerVolume(playerState, -0.5)).toMatchObject({ volume: 0, isMuted: false })
    expect(updateLivestreamPlayerVolume(playerState, 0)).toMatchObject({ volume: 0, isMuted: true })
    expect(updateLivestreamPlayerVolume(playerState, 1.5)).toMatchObject({ volume: 1, isMuted: false })
  })

  it('resets send-specific chat input state after accepting a user message', () => {
    const chatInput: ChatInputState = {
      message: '  hello  ',
      isSending: true,
      isFocused: true,
    }
    const sentMessage = createChatMessage(1)

    expect(createSentLivestreamChatState([createChatMessage(0)], chatInput, sentMessage)).toEqual({
      chatMessages: [createChatMessage(0), sentMessage],
      chatInput: {
        message: '',
        isSending: false,
        isFocused: true,
      },
    })
  })

  it('updates Play Together participant state and clamps the participant count at zero', () => {
    const streamAtZeroParticipants: Livestream = {
      ...livestream,
      playTogether: { ...playTogetherSession, participantCount: 0 },
    }

    const nextState = updateLivestreamPlayTogetherParticipant(streamAtZeroParticipants, false, -1)

    expect(nextState.playTogetherJoined).toBe(false)
    expect(nextState.currentStream?.playTogether?.participantCount).toBe(0)
  })

  it('preserves null and no-session Play Together stream behavior', () => {
    expect(updateLivestreamPlayTogetherParticipant(null, false, -1)).toEqual({
      currentStream: null,
      playTogetherJoined: false,
    })

    const streamWithoutSession: Livestream = { ...livestream, playTogether: undefined }

    const nextState = updateLivestreamPlayTogetherParticipant(streamWithoutSession, true, 1)

    expect(nextState).toStrictEqual({
      currentStream: {
        ...streamWithoutSession,
        playTogether: undefined,
      },
      playTogetherJoined: true,
    })
  })

  it('applies Play Together session updates without replacing preserved session fields', () => {
    const updatedStream = updateLivestreamPlayTogetherSession(livestream, {
      status: 'paused',
      participantCount: 7,
      totalWin: 12.5,
    })

    expect(updatedStream).toStrictEqual({
      ...livestream,
      playTogether: {
        ...playTogetherSession,
        status: 'paused',
        participantCount: 7,
        totalWin: 12.5,
      },
    })
  })
})
