/**
 * Creator Store
 *
 * Manages creator mode state for the mock UI.
 * When enabled, shows the Creator Bar in place of regular header elements.
 *
 * Based on production behavior where creators see a special bar while streaming.
 *
 * @module stores/useCreatorStore
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

/**
 * Streaming method type
 */
export type StreamingMethod = 'webrtc' | 'rtmp'

/**
 * Stream status
 */
export type StreamStatus = 'offline' | 'connecting' | 'live'

/**
 * Play Together whitelist status for a game
 */
export type WhitelistStatus = 'loading' | 'allowed' | 'blocked' | 'unknown'

/**
 * Creator state
 */
interface CreatorState {
  /** Whether creator mode is enabled (shows creator bar) */
  isCreatorMode: boolean
  /** Whether creator is currently streaming */
  isStreaming: boolean
  /** Current streaming method */
  streamingMethod: StreamingMethod
  /** Stream status */
  streamStatus: StreamStatus
  /** Number of viewers in Play Together */
  playTogetherViewers: number
  /** Current game's Play Together whitelist status */
  whitelistStatus: WhitelistStatus
  /** Mock geo-coverage percentage for current game */
  geoCoveragePercent: number
  /** Whether the Play Together Assistant dialog is open */
  isAssistantOpen: boolean
}

/**
 * Creator actions
 */
interface CreatorActions {
  /** Toggle creator mode on/off */
  toggleCreatorMode: () => void
  /** Set creator mode directly */
  setCreatorMode: (enabled: boolean) => void
  /** Toggle streaming state */
  toggleStreaming: () => void
  /** Set streaming state */
  setStreaming: (streaming: boolean) => void
  /** Set streaming method */
  setStreamingMethod: (method: StreamingMethod) => void
  /** Set stream status */
  setStreamStatus: (status: StreamStatus) => void
  /** Set Play Together viewer count */
  setPlayTogetherViewers: (count: number) => void
  /** Set whitelist status */
  setWhitelistStatus: (status: WhitelistStatus) => void
  /** Set geo-coverage percentage */
  setGeoCoveragePercent: (percent: number) => void
  /** Start streaming (sets streaming to true and status to live) */
  startStreaming: () => void
  /** Stop streaming (sets streaming to false and status to offline) */
  stopStreaming: () => void
  /** Toggle the Play Together Assistant dialog */
  toggleAssistant: () => void
  /** Open the Play Together Assistant dialog */
  openAssistant: () => void
  /** Close the Play Together Assistant dialog */
  closeAssistant: () => void
  /** Reset creator-only runtime state when creator features are unavailable */
  resetUnavailableCreatorState: () => void
}

type CreatorStore = CreatorState & CreatorActions

/** Upper bound for Play Together viewer count, matching the editor slider range. */
const MAX_PLAY_TOGETHER_VIEWERS = 1000

function normalizeViewerCount(count: number): number | null {
  if (!Number.isFinite(count)) return null
  return Math.min(MAX_PLAY_TOGETHER_VIEWERS, Math.max(0, Math.floor(count)))
}

function normalizeGeoCoveragePercent(percent: number): number | null {
  if (!Number.isFinite(percent)) return null
  return Math.min(100, Math.max(0, percent))
}

const STREAMING_METHODS: readonly StreamingMethod[] = ['webrtc', 'rtmp']

function isStreamingMethod(value: unknown): value is StreamingMethod {
  return typeof value === 'string' && STREAMING_METHODS.includes(value as StreamingMethod)
}

const WHITELIST_STATUSES: readonly WhitelistStatus[] = ['loading', 'allowed', 'blocked', 'unknown']

function isWhitelistStatus(value: unknown): value is WhitelistStatus {
  return typeof value === 'string' && WHITELIST_STATUSES.includes(value as WhitelistStatus)
}

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the use Creator Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useCreatorStore = create<CreatorStore>()(
  persist(
    (set) => ({
      // Initial state
      isCreatorMode: false,
      isStreaming: false,
      streamingMethod: 'webrtc',
      streamStatus: 'offline',
      playTogetherViewers: 0,
      whitelistStatus: 'unknown',
      geoCoveragePercent: 85,
      isAssistantOpen: false,

      // Actions
      toggleCreatorMode: () => {
        set((state) => ({ isCreatorMode: !state.isCreatorMode }))
      },

      setCreatorMode: (enabled) => {
        set({ isCreatorMode: enabled })
      },

      toggleStreaming: () => {
        set((state) => {
          const newStreaming = !state.isStreaming
          return {
            isStreaming: newStreaming,
            streamStatus: newStreaming ? 'live' : 'offline',
            // Reset viewers when stopping
            playTogetherViewers: newStreaming ? state.playTogetherViewers : 0,
          }
        })
      },

      setStreaming: (streaming) => {
        set({
          isStreaming: streaming,
          streamStatus: streaming ? 'live' : 'offline',
        })
      },

      setStreamingMethod: (method) => {
        if (!isStreamingMethod(method)) return
        set({ streamingMethod: method })
      },

      setStreamStatus: (status) => {
        set({ streamStatus: status })
      },

      setPlayTogetherViewers: (count) => {
        const nextCount = normalizeViewerCount(count)
        if (nextCount == null) return

        set({ playTogetherViewers: nextCount })
      },

      setWhitelistStatus: (status) => {
        if (!isWhitelistStatus(status)) return
        set({ whitelistStatus: status })
      },

      setGeoCoveragePercent: (percent) => {
        const nextPercent = normalizeGeoCoveragePercent(percent)
        if (nextPercent == null) return

        set({ geoCoveragePercent: nextPercent })
      },

      startStreaming: () => {
        set({
          isStreaming: true,
          streamStatus: 'live',
        })
      },

      stopStreaming: () => {
        set({
          isStreaming: false,
          streamStatus: 'offline',
          playTogetherViewers: 0,
        })
      },

      toggleAssistant: () => {
        set((state) => ({ isAssistantOpen: !state.isAssistantOpen }))
      },

      openAssistant: () => {
        set({ isAssistantOpen: true })
      },

      closeAssistant: () => {
        set({ isAssistantOpen: false })
      },

      resetUnavailableCreatorState: () => {
        set({
          isCreatorMode: false,
          isStreaming: false,
          streamStatus: 'offline',
          playTogetherViewers: 0,
          whitelistStatus: 'unknown',
          isAssistantOpen: false,
        })
      },
    }),
    {
      name: 'playfame-creator-store',
      partialize: (state) => ({
        // Only persist these fields
        isCreatorMode: state.isCreatorMode,
        streamingMethod: state.streamingMethod,
        geoCoveragePercent: state.geoCoveragePercent,
      }),
      merge: (persistedState, currentState) => {
        if (typeof persistedState !== 'object' || persistedState === null) return currentState
        const persisted = persistedState as Partial<CreatorState>
        return {
          ...currentState,
          isCreatorMode: persisted.isCreatorMode === true,
          streamingMethod: isStreamingMethod(persisted.streamingMethod)
            ? persisted.streamingMethod
            : currentState.streamingMethod,
          geoCoveragePercent:
            normalizeGeoCoveragePercent(persisted.geoCoveragePercent as number) ?? currentState.geoCoveragePercent,
        }
      },
    },
  ),
)

/* -----------------------------------------------------------------------------
 * Pre-composed Hooks
 * -------------------------------------------------------------------------- */

/**
 * Hook to get creator mode state
 */
export function useCreatorMode() {
  return useCreatorStore((state) => state.isCreatorMode)
}

/**
 * Hook to get streaming state
 */
export function useIsStreaming() {
  return useCreatorStore((state) => state.isStreaming)
}

/**
 * Hook to get creator bar state (for display)
 */
export function useCreatorBarState() {
  return useCreatorStore(
    useShallow((state) => ({
      isCreatorMode: state.isCreatorMode,
      isStreaming: state.isStreaming,
      streamStatus: state.streamStatus,
      streamingMethod: state.streamingMethod,
      playTogetherViewers: state.playTogetherViewers,
      whitelistStatus: state.whitelistStatus,
      geoCoveragePercent: state.geoCoveragePercent,
      isAssistantOpen: state.isAssistantOpen,
    })),
  )
}

/**
 * Hook to get Play Together Assistant dialog state
 */
export function useAssistantState() {
  return useCreatorStore(
    useShallow((state) => ({
      isAssistantOpen: state.isAssistantOpen,
      toggleAssistant: state.toggleAssistant,
      openAssistant: state.openAssistant,
      closeAssistant: state.closeAssistant,
    })),
  )
}

/**
 * Hook to get creator actions
 */
export function useCreatorActions() {
  return useCreatorStore(
    useShallow((state) => ({
      toggleCreatorMode: state.toggleCreatorMode,
      setCreatorMode: state.setCreatorMode,
      toggleStreaming: state.toggleStreaming,
      setStreaming: state.setStreaming,
      setStreamingMethod: state.setStreamingMethod,
      setStreamStatus: state.setStreamStatus,
      setPlayTogetherViewers: state.setPlayTogetherViewers,
      setWhitelistStatus: state.setWhitelistStatus,
      setGeoCoveragePercent: state.setGeoCoveragePercent,
      startStreaming: state.startStreaming,
      stopStreaming: state.stopStreaming,
      toggleAssistant: state.toggleAssistant,
      openAssistant: state.openAssistant,
      closeAssistant: state.closeAssistant,
      resetUnavailableCreatorState: state.resetUnavailableCreatorState,
    })),
  )
}
