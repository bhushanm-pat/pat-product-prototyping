/**
 * Daily Bonus Store
 *
 * Manages state for the daily bonus/reward system.
 * Tracks streak, claim status, and provides actions for claiming.
 *
 * @example
 * ```tsx
 * import { useDailyBonusActions, useDailyBonusData } from '@/app/stores/features/useDailyBonusStore'
 *
 * const { currentStreak, canClaim, rewards } = useDailyBonusData()
 * const { claimBonus, resetStreak } = useDailyBonusActions()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'
import { getDefaultDailyBonusState } from '@/app/data/dailyBonusData'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

interface DailyBonusState {
  currentStreak: number
  lastClaimDate: string | null
  canClaim: boolean
  hasClaimed: boolean
}

interface DailyBonusActions {
  /** Claim today's bonus - increments streak and marks as claimed */
  claimBonus: (now?: Date) => void
  /** Reset the streak back to day 1 */
  resetStreak: () => void
  /** Set whether user can claim (for demo purposes) */
  setCanClaim: (canClaim: boolean) => void
  /** Reset entire store to initial state */
  reset: () => void
}

type DailyBonusStore = DailyBonusState & DailyBonusActions
type DailyBonusSet = (partial: Partial<DailyBonusStore>) => void

const STREAK_RESET_DELAY_MS = 2000

/* -----------------------------------------------------------------------------
 * Initial State
 * -------------------------------------------------------------------------- */

const initialState = getDefaultDailyBonusState()

// Store timeout ID for cleanup
let streakResetTimeoutId: ReturnType<typeof setTimeout> | null = null

function clearStreakResetTimeout() {
  if (streakResetTimeoutId !== null) {
    clearTimeout(streakResetTimeoutId)
    streakResetTimeoutId = null
  }
}

/** Formats the stored daily bonus claim date from the supplied clock. */
export function getDailyBonusClaimDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function scheduleStreakReset(set: DailyBonusSet): void {
  clearStreakResetTimeout()
  streakResetTimeoutId = setTimeout(() => {
    streakResetTimeoutId = null
    set({ currentStreak: 1, hasClaimed: false, canClaim: true })
  }, STREAK_RESET_DELAY_MS)
}

/* -----------------------------------------------------------------------------
 * Store
 * -------------------------------------------------------------------------- */

/**
 * Provides the use Daily Bonus Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useDailyBonusStore = create<DailyBonusStore>((set, get) => ({
  // State
  currentStreak: initialState.currentStreak,
  lastClaimDate: initialState.lastClaimDate,
  canClaim: initialState.canClaim,
  hasClaimed: false,

  // Actions
  claimBonus: (now = new Date()) => {
    const { currentStreak, canClaim, hasClaimed } = get()
    if (!canClaim || hasClaimed) return

    const newStreak = Math.min(currentStreak + 1, 7)
    const today = getDailyBonusClaimDate(now)

    set({
      currentStreak: newStreak,
      lastClaimDate: today,
      hasClaimed: true,
      canClaim: false,
    })

    // If streak reaches 7, reset to 1 after claiming
    if (newStreak === 7) {
      scheduleStreakReset(set)
    }
  },

  resetStreak: () => {
    clearStreakResetTimeout()
    set({
      currentStreak: 1,
      lastClaimDate: null,
      canClaim: true,
      hasClaimed: false,
    })
  },

  setCanClaim: (canClaim) => {
    set({ canClaim, hasClaimed: !canClaim })
  },

  reset: () => {
    clearStreakResetTimeout()
    set({
      currentStreak: initialState.currentStreak,
      lastClaimDate: initialState.lastClaimDate,
      canClaim: initialState.canClaim,
      hasClaimed: false,
    })
  },
}))

/* -----------------------------------------------------------------------------
 * Selectors with useShallow
 * -------------------------------------------------------------------------- */

/**
 * Hook: Get daily bonus data (re-renders on change)
 *
 * Note: `rewards` is not included here because computing derived data inside
 * a Zustand selector creates new array references on every call, causing
 * infinite re-render loops. Use `getDailyRewards()` with useMemo in your
 * component instead.
 */
export function useDailyBonusData() {
  return useDailyBonusStore(
    useShallow((state) => ({
      currentStreak: state.currentStreak,
      canClaim: state.canClaim,
      hasClaimed: state.hasClaimed,
    })),
  )
}

/**
 * Hook: Get daily bonus actions (never re-renders)
 */
export function useDailyBonusActions() {
  return useDailyBonusStore(
    useShallow((state) => ({
      claimBonus: state.claimBonus,
      resetStreak: state.resetStreak,
      setCanClaim: state.setCanClaim,
      reset: state.reset,
    })),
  )
}
