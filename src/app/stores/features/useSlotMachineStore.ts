/**
 * Slot Machine Control Store
 *
 * Manages slot machine outcome control for testing purposes:
 * - Win probability (0-100%)
 * - Forced outcome queue for win/lose streaks
 * - Last outcome tracking for status display
 *
 * @remarks
 * Uses Zustand 5 with useShallow for performance optimization.
 * This store allows the demo UI to control slot machine outcomes
 * for testing features that depend on wins/losses.
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/** Possible forced outcome types */
export type ForcedOutcome = 'win' | 'lose'

/** Slot machine control state interface */
interface SlotMachineControlState {
  /** Win probability percentage (0-100), default 50 */
  winProbability: number
  /** Queue of forced outcomes to apply to upcoming spins */
  forcedOutcomeQueue: ForcedOutcome[]
  /** Last spin outcome for status display */
  lastOutcome: ForcedOutcome | null
}

/** Slot machine control actions interface */
interface SlotMachineControlActions {
  /**
   * Set the win probability for random spins.
   * @param value - Probability percentage (0-100)
   */
  setWinProbability: (value: number) => void

  /**
   * Queue forced outcomes for upcoming spins.
   * Adds to the existing queue rather than replacing.
   * @param type - 'win' or 'lose'
   * @param count - Number of outcomes to queue
   */
  queueForcedOutcomes: (type: ForcedOutcome, count: number) => void

  /**
   * Consume and return the next forced outcome from the queue.
   * Returns null if queue is empty.
   * @returns The next forced outcome or null
   */
  consumeForcedOutcome: () => ForcedOutcome | null

  /**
   * Clear all forced outcomes from the queue.
   */
  clearQueue: () => void

  /**
   * Record the outcome of the last spin (for status display).
   * @param outcome - 'win' or 'lose'
   */
  setLastOutcome: (outcome: ForcedOutcome) => void
}

/** Combined store type */
type SlotMachineControlStore = SlotMachineControlState & SlotMachineControlActions

const MAX_FORCED_OUTCOME_QUEUE_ADDITION = 100

function normalizeWinProbability(value: number): number | null {
  if (!Number.isFinite(value)) return null
  return Math.max(0, Math.min(100, value))
}

function normalizeForcedOutcomeCount(count: number): number {
  if (!Number.isFinite(count)) return 0
  return Math.min(MAX_FORCED_OUTCOME_QUEUE_ADDITION, Math.max(0, Math.floor(count)))
}

/**
 * Slot Machine Control Zustand Store
 *
 * Main store for slot machine outcome control.
 * Use pre-composed hooks below for optimized subscriptions.
 */
export const useSlotMachineStore = create<SlotMachineControlStore>((set, get) => ({
  // Initial state
  winProbability: 50,
  forcedOutcomeQueue: [],
  lastOutcome: null,

  setWinProbability: (value: number) => {
    const clampedValue = normalizeWinProbability(value)
    if (clampedValue === null) return

    set({ winProbability: clampedValue })
  },

  queueForcedOutcomes: (type: ForcedOutcome, count: number) => {
    const outcomeCount = normalizeForcedOutcomeCount(count)
    if (outcomeCount <= 0) return

    const currentQueue = get().forcedOutcomeQueue
    const newOutcomes = Array.from({ length: outcomeCount }, () => type)
    set({ forcedOutcomeQueue: [...currentQueue, ...newOutcomes] })
  },

  consumeForcedOutcome: () => {
    const currentQueue = get().forcedOutcomeQueue
    if (currentQueue.length === 0) {
      return null
    }

    const [nextOutcome, ...remainingQueue] = currentQueue
    set({ forcedOutcomeQueue: remainingQueue })
    return nextOutcome ?? null
  },

  clearQueue: () => {
    set({ forcedOutcomeQueue: [] })
  },

  setLastOutcome: (outcome: ForcedOutcome) => {
    set({ lastOutcome: outcome })
  },
}))

// ============================================
// Pre-composed Hooks with useShallow
// ============================================

/**
 * Hook: Get slot machine control data for display
 *
 * Returns all control state needed for the SlotMachineSection UI.
 * Re-renders only when relevant values change.
 */
export function useSlotMachineControlData() {
  return useSlotMachineStore(
    useShallow((state) => ({
      winProbability: state.winProbability,
      queueLength: state.forcedOutcomeQueue.length,
      queueSummary: summarizeQueue(state.forcedOutcomeQueue),
      lastOutcome: state.lastOutcome,
    })),
  )
}

/**
 * Hook: Get slot machine control actions
 *
 * Returns all control action functions.
 * Never triggers re-renders since actions are stable.
 */
export function useSlotMachineControlActions() {
  return useSlotMachineStore(
    useShallow((state) => ({
      setWinProbability: state.setWinProbability,
      queueForcedOutcomes: state.queueForcedOutcomes,
      consumeForcedOutcome: state.consumeForcedOutcome,
      clearQueue: state.clearQueue,
      setLastOutcome: state.setLastOutcome,
    })),
  )
}

/**
 * Hook: Get win probability value
 *
 * Simple selector for just the win probability.
 */
export function useWinProbability(): number {
  return useSlotMachineStore((state) => state.winProbability)
}

// ============================================
// Utility Functions
// ============================================

/**
 * Summarize the forced outcome queue for display.
 * @param queue - The current queue
 * @returns Human-readable summary string
 */
function summarizeQueue(queue: ForcedOutcome[]): string {
  if (queue.length === 0) {
    return 'Empty'
  }

  const wins = queue.filter((o) => o === 'win').length
  const losses = queue.filter((o) => o === 'lose').length

  const parts: string[] = []
  if (wins > 0) parts.push(`${String(wins)} win${wins > 1 ? 's' : ''}`)
  if (losses > 0) parts.push(`${String(losses)} loss${losses > 1 ? 'es' : ''}`)

  return parts.join(', ')
}
