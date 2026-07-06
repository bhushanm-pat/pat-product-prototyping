import { generateMockMessage, generateRandomChatMessage, getLivestreamByHandle } from '@/app/data/mockLivestreamData'
import {
  appendLivestreamChatMessage,
  createSentLivestreamChatState,
  getNextChatSimulationDelay,
  initialLivestreamChatInput,
  initialLivestreamPlayerState,
  patchLivestreamChatInput,
  patchLivestreamPlayerState,
  updateLivestreamPlayerVolume,
  updateLivestreamPlayTogetherParticipant,
  updateLivestreamPlayTogetherSession,
} from '@/app/stores/features/livestream/livestreamStoreModel'
import type {
  ChatInputState,
  Livestream,
  PlayerState,
  PlayTogetherSession,
  StreamChatMessage,
} from '@/app/types/livestream'

export interface LivestreamState {
  /** Current livestream being watched */
  currentStream: Livestream | null
  /** Video player state */
  playerState: PlayerState
  /** Chat messages */
  chatMessages: StreamChatMessage[]
  /** Chat input state */
  chatInput: ChatInputState
  /** Play Together session (if user has joined) */
  playTogetherJoined: boolean
  /** Is chat panel visible (mobile toggle) */
  isChatVisible: boolean
  /** Is info panel visible (mobile toggle) */
  isInfoVisible: boolean
  /** Simulated chat interval ID */
  chatSimulationId: number | null
}

export interface LivestreamActions {
  /** Load a stream by creator handle */
  loadStream: (handle: string) => void
  /** Clear the current stream */
  clearStream: () => void
  /** Toggle play/pause */
  togglePlay: () => void
  /** Set playing state */
  setPlaying: (isPlaying: boolean) => void
  /** Toggle mute */
  toggleMute: () => void
  /** Set muted state */
  setMuted: (isMuted: boolean) => void
  /** Set volume */
  setVolume: (volume: number) => void
  /** Toggle fullscreen */
  toggleFullscreen: () => void
  /** Update current time */
  setCurrentTime: (time: number) => void
  /** Set duration */
  setDuration: (duration: number) => void
  /** Set buffering state */
  setBuffering: (isBuffering: boolean) => void
  /** Add a chat message */
  addChatMessage: (message: StreamChatMessage) => void
  /** Send a chat message */
  sendChatMessage: () => void
  /** Update chat input */
  setChatInput: (message: string) => void
  /** Focus chat input */
  focusChatInput: (isFocused: boolean) => void
  /** Join Play Together */
  joinPlayTogether: () => void
  /** Leave Play Together */
  leavePlayTogether: () => void
  /** Toggle chat visibility (mobile) */
  toggleChat: () => void
  /** Toggle info panel visibility (mobile) */
  toggleInfo: () => void
  /** Start simulated chat messages */
  startChatSimulation: () => void
  /** Stop simulated chat messages */
  stopChatSimulation: () => void
  /** Update Play Together session data */
  updatePlayTogetherSession: (updates: Partial<PlayTogetherSession>) => void
}

export type LivestreamStore = LivestreamState & LivestreamActions

type LivestreamSet = (
  partial: Partial<LivestreamStore> | ((state: LivestreamStore) => Partial<LivestreamStore>),
) => void
type LivestreamGet = () => LivestreamStore

/** Creates the action implementation for the livestream Zustand store. */
export function createLivestreamActions(set: LivestreamSet, get: LivestreamGet): LivestreamActions {
  return {
    loadStream: createLoadStreamAction(set, get),
    clearStream: createClearStreamAction(set, get),
    togglePlay: () => {
      patchPlayerState(set, (playerState) => ({ isPlaying: !playerState.isPlaying }))
    },
    setPlaying: (isPlaying) => {
      patchPlayerState(set, () => ({ isPlaying }))
    },
    toggleMute: () => {
      patchPlayerState(set, (playerState) => ({ isMuted: !playerState.isMuted }))
    },
    setMuted: (isMuted) => {
      patchPlayerState(set, () => ({ isMuted }))
    },
    setVolume: (volume) => {
      replacePlayerState(set, (playerState) => updateLivestreamPlayerVolume(playerState, volume))
    },
    toggleFullscreen: () => {
      patchPlayerState(set, (playerState) => ({ isFullscreen: !playerState.isFullscreen }))
    },
    setCurrentTime: (currentTime) => {
      patchPlayerState(set, () => ({ currentTime }))
    },
    setDuration: (duration) => {
      patchPlayerState(set, () => ({ duration }))
    },
    setBuffering: (isBuffering) => {
      patchPlayerState(set, () => ({ isBuffering }))
    },
    addChatMessage: (message) => {
      set((state) => ({ chatMessages: appendLivestreamChatMessage(state.chatMessages, message) }))
    },
    sendChatMessage: createSendChatMessageAction(set, get),
    setChatInput: (message) => {
      updateChatInput(set, { message })
    },
    focusChatInput: (isFocused) => {
      updateChatInput(set, { isFocused })
    },
    joinPlayTogether: createJoinPlayTogetherAction(set, get),
    leavePlayTogether: () => {
      set((state) => updateLivestreamPlayTogetherParticipant(state.currentStream, false, -1))
    },
    toggleChat: () => {
      set((state) => ({ isChatVisible: !state.isChatVisible }))
    },
    toggleInfo: () => {
      set((state) => ({ isInfoVisible: !state.isInfoVisible }))
    },
    startChatSimulation: createStartChatSimulationAction(set, get),
    stopChatSimulation: createStopChatSimulationAction(set, get),
    updatePlayTogetherSession: (updates) => {
      set((state) => ({ currentStream: updateLivestreamPlayTogetherSession(state.currentStream, updates) }))
    },
  }
}

function createLoadStreamAction(set: LivestreamSet, get: LivestreamGet): LivestreamActions['loadStream'] {
  return (handle) => {
    const stream = getLivestreamByHandle(handle)
    if (!stream) return

    set({
      currentStream: stream,
      chatMessages: stream.recentMessages,
      playerState: initialLivestreamPlayerState,
      chatInput: initialLivestreamChatInput,
      playTogetherJoined: false,
    })
    get().startChatSimulation()
  }
}

function createClearStreamAction(set: LivestreamSet, get: LivestreamGet): LivestreamActions['clearStream'] {
  return () => {
    get().stopChatSimulation()
    set({
      currentStream: null,
      chatMessages: [],
      playerState: initialLivestreamPlayerState,
      chatInput: initialLivestreamChatInput,
      playTogetherJoined: false,
    })
  }
}

function patchPlayerState(set: LivestreamSet, getPatch: (playerState: PlayerState) => Partial<PlayerState>): void {
  set((state) => ({
    playerState: patchLivestreamPlayerState(state.playerState, getPatch(state.playerState)),
  }))
}

function replacePlayerState(set: LivestreamSet, getNextState: (playerState: PlayerState) => PlayerState): void {
  set((state) => ({
    playerState: getNextState(state.playerState),
  }))
}

function updateChatInput(set: LivestreamSet, patch: Partial<ChatInputState>): void {
  set((state) => ({
    chatInput: patchLivestreamChatInput(state.chatInput, patch),
  }))
}

function createSendChatMessageAction(set: LivestreamSet, get: LivestreamGet): LivestreamActions['sendChatMessage'] {
  return () => {
    const { chatInput, currentStream } = get()
    const message = chatInput.message.trim()
    if (!message || !currentStream) return

    const newMessage = generateMockMessage('You', message)
    set((state) => createSentLivestreamChatState(state.chatMessages, state.chatInput, newMessage))
  }
}

function createJoinPlayTogetherAction(set: LivestreamSet, get: LivestreamGet): LivestreamActions['joinPlayTogether'] {
  return () => {
    const { currentStream } = get()
    if (!currentStream?.playTogether) return

    set((state) => updateLivestreamPlayTogetherParticipant(state.currentStream, true, 1))
    get().addChatMessage({
      id: `msg-join-${String(Date.now())}`,
      type: 'system',
      senderName: 'System',
      text: 'You joined the Play Together session!',
      timestamp: Date.now(),
    })
  }
}

function createStartChatSimulationAction(
  set: LivestreamSet,
  get: LivestreamGet,
): LivestreamActions['startChatSimulation'] {
  return () => {
    if (get().chatSimulationId != null) return

    const intervalId = window.setInterval(() => {
      get().addChatMessage(generateRandomChatMessage())
    }, getNextChatSimulationDelay())

    set({ chatSimulationId: intervalId })
  }
}

function createStopChatSimulationAction(
  set: LivestreamSet,
  get: LivestreamGet,
): LivestreamActions['stopChatSimulation'] {
  return () => {
    const { chatSimulationId } = get()
    if (chatSimulationId == null) return

    window.clearInterval(chatSimulationId)
    set({ chatSimulationId: null })
  }
}
