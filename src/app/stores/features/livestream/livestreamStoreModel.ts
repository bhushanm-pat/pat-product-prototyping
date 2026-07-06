import type {
  ChatInputState,
  Livestream,
  PlayerState,
  PlayTogetherSession,
  StreamChatMessage,
} from '@/app/types/livestream'

type RngFunction = () => number

const MIN_CHAT_SIMULATION_DELAY_MS = 3000
const CHAT_SIMULATION_JITTER_MS = 4000
const MAX_CHAT_MESSAGES = 100

interface SentLivestreamChatState {
  chatMessages: StreamChatMessage[]
  chatInput: ChatInputState
}

/** Initial video player state for a loaded livestream. */
export const initialLivestreamPlayerState: PlayerState = {
  isPlaying: false,
  isMuted: true,
  volume: 0.8,
  isFullscreen: false,
  currentTime: 0,
  duration: 0,
  isBuffering: false,
}

/** Initial chat input state for a loaded livestream. */
export const initialLivestreamChatInput: ChatInputState = {
  message: '',
  isSending: false,
  isFocused: false,
}

/** Returns the next mock chat simulation interval delay. */
export function getNextChatSimulationDelay(rng: RngFunction = Math.random): number {
  return MIN_CHAT_SIMULATION_DELAY_MS + rng() * CHAT_SIMULATION_JITTER_MS
}

/** Applies a partial player-state patch without mutating the current state. */
export function patchLivestreamPlayerState(playerState: PlayerState, patch: Partial<PlayerState>): PlayerState {
  return { ...playerState, ...patch }
}

/** Applies volume changes while preserving the store's current raw-zero mute semantics. */
export function updateLivestreamPlayerVolume(playerState: PlayerState, volume: number): PlayerState {
  return patchLivestreamPlayerState(playerState, {
    volume: Math.max(0, Math.min(1, volume)),
    isMuted: volume === 0,
  })
}

/** Appends a chat message and keeps only the newest 100 messages. */
export function appendLivestreamChatMessage(
  chatMessages: StreamChatMessage[],
  message: StreamChatMessage,
): StreamChatMessage[] {
  return [...chatMessages.slice(-(MAX_CHAT_MESSAGES - 1)), message]
}

/** Resets the send-specific chat input state after a message is accepted. */
export function resetSentLivestreamChatInput(chatInput: ChatInputState): ChatInputState {
  return { ...chatInput, message: '', isSending: false }
}

/** Builds the chat state after sending a user-authored message. */
export function createSentLivestreamChatState(
  chatMessages: StreamChatMessage[],
  chatInput: ChatInputState,
  message: StreamChatMessage,
): SentLivestreamChatState {
  return {
    chatMessages: [...chatMessages, message],
    chatInput: resetSentLivestreamChatInput(chatInput),
  }
}

/** Applies a partial chat-input patch without mutating the current state. */
export function patchLivestreamChatInput(chatInput: ChatInputState, patch: Partial<ChatInputState>): ChatInputState {
  return { ...chatInput, ...patch }
}

/** Updates participant membership and clamps the stored participant count to zero or above. */
export function updateLivestreamPlayTogetherParticipant(
  stream: Livestream | null,
  playTogetherJoined: boolean,
  delta: number,
): LivestreamPlayTogetherState {
  return {
    playTogetherJoined,
    currentStream: updateStreamPlayTogether(stream, (session) => ({
      ...session,
      participantCount: Math.max(0, session.participantCount + delta),
    })),
  }
}

/** Applies Play Together session updates while preserving the rest of the stream. */
export function updateLivestreamPlayTogetherSession(
  stream: Livestream | null,
  updates: Partial<PlayTogetherSession>,
): Livestream | null {
  return updateStreamPlayTogether(stream, (session) => ({ ...session, ...updates }))
}

interface LivestreamPlayTogetherState {
  currentStream: Livestream | null
  playTogetherJoined: boolean
}

function updateStreamPlayTogether(
  stream: Livestream | null,
  updater: (session: PlayTogetherSession) => PlayTogetherSession,
): Livestream | null {
  if (!stream) return null
  return { ...stream, playTogether: stream.playTogether ? updater(stream.playTogether) : undefined }
}
