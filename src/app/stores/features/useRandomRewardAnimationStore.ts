/**
 * Random Reward Animation Store
 *
 * Global store for default animation timing settings.
 * These values are used as defaults when creating new random rewards.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useShallow } from 'zustand/react/shallow'

/** Default timing values in milliseconds */
export const DEFAULT_SPIN_DURATION_MS = 3000
export const DEFAULT_REVEAL_DELAY_MS = 200

/** Allowed spin-duration range in milliseconds */
const SPIN_DURATION_MIN_MS = 1000
const SPIN_DURATION_MAX_MS = 6000
/** Allowed reveal-delay range in milliseconds */
const REVEAL_DELAY_MIN_MS = 0
const REVEAL_DELAY_MAX_MS = 1000

/** Clamp a timing value into [min, max], rounding to whole ms; fall back when non-finite. */
function normalizeTimingMs(value: unknown, fallback: number, min: number, max: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback
  return Math.min(max, Math.max(min, Math.round(value)))
}

function normalizeSpinDuration(value: unknown): number {
  return normalizeTimingMs(value, DEFAULT_SPIN_DURATION_MS, SPIN_DURATION_MIN_MS, SPIN_DURATION_MAX_MS)
}

function normalizeRevealDelay(value: unknown): number {
  return normalizeTimingMs(value, DEFAULT_REVEAL_DELAY_MS, REVEAL_DELAY_MIN_MS, REVEAL_DELAY_MAX_MS)
}

interface RandomRewardAnimationState {
  /** Default spin duration in milliseconds */
  spinDurationMs: number
  /** Default reveal delay in milliseconds */
  revealDelayMs: number
  /** Whether spin animation is enabled by default */
  showSpinAnimation: boolean
}

interface RandomRewardAnimationActions {
  /** Set spin duration */
  setSpinDuration: (ms: number) => void
  /** Set reveal delay */
  setRevealDelay: (ms: number) => void
  /** Toggle spin animation */
  setShowSpinAnimation: (show: boolean) => void
  /** Reset to defaults */
  resetToDefaults: () => void
}

type RandomRewardAnimationStore = RandomRewardAnimationState & RandomRewardAnimationActions

const initialState: RandomRewardAnimationState = {
  spinDurationMs: DEFAULT_SPIN_DURATION_MS,
  revealDelayMs: DEFAULT_REVEAL_DELAY_MS,
  showSpinAnimation: false,
}

/**
 * Provides the use Random Reward Animation Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useRandomRewardAnimationStore = create<RandomRewardAnimationStore>()(
  persist(
    (set) => ({
      ...initialState,

      setSpinDuration: (ms) => {
        set({ spinDurationMs: normalizeSpinDuration(ms) })
      },
      setRevealDelay: (ms) => {
        set({ revealDelayMs: normalizeRevealDelay(ms) })
      },
      setShowSpinAnimation: (show) => {
        set({ showSpinAnimation: show })
      },
      resetToDefaults: () => {
        set(initialState)
      },
    }),
    {
      name: 'random-reward-animation-storage',
      merge: (persistedState, currentState) => {
        if (typeof persistedState !== 'object' || persistedState === null) return currentState
        const persisted = persistedState as Partial<RandomRewardAnimationState>
        return {
          ...currentState,
          spinDurationMs: normalizeSpinDuration(persisted.spinDurationMs),
          revealDelayMs: normalizeRevealDelay(persisted.revealDelayMs),
          showSpinAnimation: persisted.showSpinAnimation === true,
        }
      },
    },
  ),
)

/**
 * Hook: Get animation settings for display
 */
export function useRandomRewardAnimationSettings() {
  return useRandomRewardAnimationStore(
    useShallow((state) => ({
      spinDurationMs: state.spinDurationMs,
      revealDelayMs: state.revealDelayMs,
      showSpinAnimation: state.showSpinAnimation,
    })),
  )
}

/**
 * Hook: Get animation actions
 */
export function useRandomRewardAnimationActions() {
  return useRandomRewardAnimationStore(
    useShallow((state) => ({
      setSpinDuration: state.setSpinDuration,
      setRevealDelay: state.setRevealDelay,
      setShowSpinAnimation: state.setShowSpinAnimation,
      resetToDefaults: state.resetToDefaults,
    })),
  )
}
