/**
 * Loyalty Store
 *
 * Manages the user's loyalty program state:
 * - Current XP
 * - Current level (derived from XP)
 * - Level-up animation state
 *
 * XP is earned from slot machine wagering (1 XP per 1 SC wagered).
 *
 * @remarks
 * Uses Zustand 5 with useShallow for performance optimization.
 * Level is always derived from XP using getLevelByXP().
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

import type { LoyaltyLevel } from '@/app/types/loyalty.d'
import {
  LOYALTY_LEVELS,
  getLevelByXP,
  getNextLevel,
  calculateProgressPercentage,
  getLevelByRank,
} from '@/app/data/loyaltyLevels'
import { XP_VARIANT, LEVEL_UP_ANIMATION_DURATION_MS, XP_PER_SC_WAGERED } from '@/app/config/loyalty'

// Re-export config constants for backwards compatibility
export { XP_VARIANT, LEVEL_UP_ANIMATION_DURATION_MS, XP_PER_SC_WAGERED }

/** Loyalty state interface */
interface LoyaltyState {
  /** Current XP amount */
  xp: number
  /** Whether level-up animation is active */
  isLevelingUp: boolean
  /** Previous level rank (for detecting level changes) */
  previousLevelRank: number
  /** Timeout ID for clearing level-up animation (prevents memory leaks) */
  _levelUpTimeoutId: ReturnType<typeof setTimeout> | null
}

/** Loyalty actions interface */
interface LoyaltyActions {
  /**
   * Add XP to the user's total.
   * Triggers level-up animation if level changes.
   * @param amount - XP to add (typically equals SC wagered)
   */
  addXP: (amount: number) => void

  /**
   * Set user to a specific level.
   * Sets XP to exactly the threshold for that level.
   * @param rank - Level rank (1-7)
   */
  setLevel: (rank: number) => void

  /**
   * Set XP to a specific value.
   * @param xp - New XP value
   */
  setXP: (xp: number) => void

  /**
   * Reset to initial state (Newcomer, 0 XP).
   */
  reset: () => void

  /**
   * Clear the level-up animation state.
   * Called after animation completes.
   */
  clearLevelingUp: () => void

  /**
   * Trigger level-up animation manually (for testing in editor).
   */
  triggerLevelUpAnimation: () => void
}

/** Combined store type */
type LoyaltyStore = LoyaltyState & LoyaltyActions

/**
 * Loyalty Zustand Store
 *
 * Main store for loyalty state management.
 * Use pre-composed hooks below for optimized subscriptions.
 */
/**
 * Helper to schedule level-up animation timeout with cleanup.
 * Clears any existing timeout before scheduling a new one.
 */
function scheduleLevelUpTimeout(get: () => LoyaltyStore, set: (partial: Partial<LoyaltyState>) => void): void {
  const currentState = get()

  // Clear existing timeout to prevent memory leaks
  if (currentState._levelUpTimeoutId !== null) {
    clearTimeout(currentState._levelUpTimeoutId)
  }

  const timeoutId = setTimeout(() => {
    // Only clear if still in leveling-up state
    if (get().isLevelingUp) {
      set({ isLevelingUp: false, _levelUpTimeoutId: null })
    }
  }, LEVEL_UP_ANIMATION_DURATION_MS)

  set({ _levelUpTimeoutId: timeoutId })
}

/**
 * Provides the use Loyalty Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useLoyaltyStore = create<LoyaltyStore>((set, get) => ({
  // Initial state - start at Newcomer (level 1) with 0 XP
  xp: 0,
  isLevelingUp: false,
  previousLevelRank: 1,
  _levelUpTimeoutId: null,

  addXP: (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return

    const currentState = get()
    const currentLevel = getLevelByXP(currentState.xp)
    const newXP = Math.max(0, currentState.xp + amount)
    const newLevel = getLevelByXP(newXP)

    // Check if level changed
    const didLevelUp = newLevel.rank > currentLevel.rank

    set({
      xp: newXP,
      isLevelingUp: didLevelUp,
      previousLevelRank: currentLevel.rank,
    })

    // Auto-clear level-up animation after duration
    if (didLevelUp) {
      scheduleLevelUpTimeout(get, set)
    }
  },

  setLevel: (rank: number) => {
    const targetLevel = getLevelByRank(rank)
    if (!targetLevel) return

    const currentState = get()
    const currentLevel = getLevelByXP(currentState.xp)

    // Clear any pending animation timeout
    if (currentState._levelUpTimeoutId !== null) {
      clearTimeout(currentState._levelUpTimeoutId)
    }

    set({
      xp: targetLevel.xpRequired ?? 0,
      isLevelingUp: false,
      previousLevelRank: currentLevel.rank,
      _levelUpTimeoutId: null,
    })
  },

  setXP: (xp: number) => {
    if (!Number.isFinite(xp)) return

    const currentState = get()
    const currentLevel = getLevelByXP(currentState.xp)
    const newXP = Math.max(0, xp)
    const newLevel = getLevelByXP(newXP)

    const didLevelUp = newLevel.rank > currentLevel.rank

    set({
      xp: newXP,
      isLevelingUp: didLevelUp,
      previousLevelRank: currentLevel.rank,
    })

    if (didLevelUp) {
      scheduleLevelUpTimeout(get, set)
    }
  },

  reset: () => {
    const currentState = get()

    // Clear any pending animation timeout
    if (currentState._levelUpTimeoutId !== null) {
      clearTimeout(currentState._levelUpTimeoutId)
    }

    set({
      xp: 0,
      isLevelingUp: false,
      previousLevelRank: 1,
      _levelUpTimeoutId: null,
    })
  },

  clearLevelingUp: () => {
    const currentState = get()

    // Clear any pending animation timeout
    if (currentState._levelUpTimeoutId !== null) {
      clearTimeout(currentState._levelUpTimeoutId)
    }

    set({ isLevelingUp: false, _levelUpTimeoutId: null })
  },

  triggerLevelUpAnimation: () => {
    set({ isLevelingUp: true })
    scheduleLevelUpTimeout(get, set)
  },
}))

// ============================================
// Derived State Selectors
// ============================================

/**
 * Get the current level based on XP
 */
export function selectCurrentLevel(state: LoyaltyStore): LoyaltyLevel {
  return getLevelByXP(state.xp)
}

/**
 * Get the next level (or current level if at max)
 */
export function selectNextLevel(state: LoyaltyStore): LoyaltyLevel {
  const current = getLevelByXP(state.xp)
  const next = getNextLevel(current)
  // If at max level, return current level (both icons show same)
  return next ?? current
}

/**
 * Get progress percentage toward next level
 */
export function selectProgressPercentage(state: LoyaltyStore): number {
  const current = getLevelByXP(state.xp)
  return calculateProgressPercentage(state.xp, current)
}

/**
 * Check if user is at max level
 */
export function selectIsMaxLevel(state: LoyaltyStore): boolean {
  const current = getLevelByXP(state.xp)
  return getNextLevel(current) === undefined
}

// ============================================
// Pre-composed Hooks with useShallow
// ============================================

/**
 * Hook: Get current loyalty data for display
 *
 * Returns raw state values to avoid creating new object references.
 * Derived values (currentLevel, nextLevel, etc.) should be computed
 * in your component using useMemo with the exported selector functions.
 *
 * @example
 * ```tsx
 * const { xp, isLevelingUp } = useLoyaltyData()
 * const currentLevel = useMemo(() => getLevelByXP(xp), [xp])
 * ```
 */
export function useLoyaltyData() {
  return useLoyaltyStore(
    useShallow((state) => ({
      xp: state.xp,
      isLevelingUp: state.isLevelingUp,
      previousLevelRank: state.previousLevelRank,
    })),
  )
}

/**
 * Hook: Get loyalty actions
 *
 * Returns all loyalty action functions.
 * Never triggers re-renders since actions are stable.
 */
export function useLoyaltyActions() {
  return useLoyaltyStore(
    useShallow((state) => ({
      addXP: state.addXP,
      setLevel: state.setLevel,
      setXP: state.setXP,
      reset: state.reset,
      clearLevelingUp: state.clearLevelingUp,
      triggerLevelUpAnimation: state.triggerLevelUpAnimation,
    })),
  )
}

/**
 * Hook: Detect if level-up animation is active
 *
 * Returns true when the level-up animation should be displayed.
 * Simplified hook that directly subscribes to the animation state.
 */
export function useLevelChange(): boolean {
  return useLoyaltyStore((state) => state.isLevelingUp)
}

// Export levels for convenience
export { LOYALTY_LEVELS }
