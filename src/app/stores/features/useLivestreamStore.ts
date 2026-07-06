/**
 * Livestream Store
 *
 * Manages state for the creator livestream feature including:
 * - Stream player state (play, pause, mute, volume)
 * - Chat messages and input
 * - Play Together session state
 * - Viewer interactions
 *
 * @module stores/useLivestreamStore
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { createLivestreamActions, type LivestreamStore } from '@/app/stores/features/livestream/livestreamStoreActions'
import {
  initialLivestreamChatInput,
  initialLivestreamPlayerState,
} from '@/app/stores/features/livestream/livestreamStoreModel'

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the use Livestream Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useLivestreamStore = create<LivestreamStore>((set, get) => ({
  // Initial state
  currentStream: null,
  playerState: initialLivestreamPlayerState,
  chatMessages: [],
  chatInput: initialLivestreamChatInput,
  playTogetherJoined: false,
  isChatVisible: true,
  isInfoVisible: false,
  chatSimulationId: null,
  ...createLivestreamActions(set, get),
}))

/* -----------------------------------------------------------------------------
 * Pre-composed Hooks
 * -------------------------------------------------------------------------- */

/**
 * Hook: Get current stream data
 */
export function useCurrentStream() {
  return useLivestreamStore((state) => state.currentStream)
}

/**
 * Hook: Get player state
 */
export function usePlayerState() {
  return useLivestreamStore(useShallow((state) => state.playerState))
}

/**
 * Hook: Get player controls
 */
export function usePlayerControls() {
  return useLivestreamStore(
    useShallow((state) => ({
      togglePlay: state.togglePlay,
      setPlaying: state.setPlaying,
      toggleMute: state.toggleMute,
      setMuted: state.setMuted,
      setVolume: state.setVolume,
      toggleFullscreen: state.toggleFullscreen,
      setCurrentTime: state.setCurrentTime,
      setDuration: state.setDuration,
      setBuffering: state.setBuffering,
    })),
  )
}

/**
 * Hook: Get chat messages
 */
export function useChatMessages() {
  return useLivestreamStore((state) => state.chatMessages)
}

/**
 * Hook: Get chat input state
 */
export function useChatInput() {
  return useLivestreamStore(
    useShallow((state) => ({
      message: state.chatInput.message,
      isSending: state.chatInput.isSending,
      isFocused: state.chatInput.isFocused,
      setChatInput: state.setChatInput,
      sendChatMessage: state.sendChatMessage,
      focusChatInput: state.focusChatInput,
    })),
  )
}

/**
 * Hook: Get Play Together state
 */
export function usePlayTogetherState() {
  return useLivestreamStore(
    useShallow((state) => ({
      session: state.currentStream?.playTogether,
      isJoined: state.playTogetherJoined,
      joinPlayTogether: state.joinPlayTogether,
      leavePlayTogether: state.leavePlayTogether,
      updateSession: state.updatePlayTogetherSession,
    })),
  )
}

/**
 * Hook: Get stream actions
 */
export function useStreamActions() {
  return useLivestreamStore(
    useShallow((state) => ({
      loadStream: state.loadStream,
      clearStream: state.clearStream,
      toggleChat: state.toggleChat,
      toggleInfo: state.toggleInfo,
      startChatSimulation: state.startChatSimulation,
      stopChatSimulation: state.stopChatSimulation,
    })),
  )
}

/**
 * Hook: Get mobile visibility toggles
 */
export function useMobileVisibility() {
  return useLivestreamStore(
    useShallow((state) => ({
      isChatVisible: state.isChatVisible,
      isInfoVisible: state.isInfoVisible,
      toggleChat: state.toggleChat,
      toggleInfo: state.toggleInfo,
    })),
  )
}
