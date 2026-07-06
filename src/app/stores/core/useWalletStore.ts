/**
 * Wallet Store
 *
 * Manages the user's wallet balances for GC (Gold Coins) and SC (Sweepstake Coins).
 * - GC: Whole numbers only (integers)
 * - SC: Two decimal precision
 *
 * @remarks
 * Uses Zustand 5 with useShallow for performance optimization.
 * Pre-composed hooks provide optimized subscriptions for specific use cases.
 *
 * @example
 * ```tsx
 * import { useWalletBalance, useWalletActions, useWalletSC } from '@/stores'
 *
 * // Get both balances (re-renders on either change)
 * const { gc, sc } = useWalletBalance()
 *
 * // Get actions only (never re-renders)
 * const { addGC, addSC, subtractSC } = useWalletActions()
 *
 * // Get SC balance + actions for slot machine
 * const { sc, addSC, subtractSC } = useWalletSC()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/** Initial wallet balances */
const INITIAL_GC = 10000
/** Set high enough for testing redeem (redeemable = 11% of total, need >= 75 for cash) */
const INITIAL_SC = 1000.0

/** Wallet state interface */
interface WalletState {
  /** Gold Coins balance - whole numbers only */
  gc: number
  /** Sweepstake Coins balance - 2 decimal precision */
  sc: number
}

/** Wallet actions interface */
interface WalletActions {
  /** Add Gold Coins (rounds to integer) */
  addGC: (amount: number) => void
  /** Add Sweepstake Coins (maintains 2 decimal precision) */
  addSC: (amount: number) => void
  /**
   * Subtract Sweepstake Coins from balance
   * @param amount - Amount to subtract
   * @returns true if successful, false if insufficient balance
   */
  subtractSC: (amount: number) => boolean
  /** Set Gold Coins to specific value (rounds to integer) */
  setGC: (amount: number) => void
  /** Set Sweepstake Coins to specific value (maintains 2 decimal precision) */
  setSC: (amount: number) => void
  /** Reset wallet to initial values */
  reset: () => void
}

/** Combined store type */
type WalletStore = WalletState & WalletActions

/**
 * Round to 2 decimal places for SC precision
 */
function roundSC(value: number): number {
  return Math.round(value * 100) / 100
}

/**
 * Round to integer for GC
 */
function roundGC(value: number): number {
  return Math.round(value)
}

function isPositiveFiniteAmount(amount: number): boolean {
  return Number.isFinite(amount) && amount > 0
}

/**
 * Wallet Zustand Store
 *
 * Main store for wallet state management.
 * Use pre-composed hooks below for optimized subscriptions.
 */
export const useWalletStore = create<WalletStore>((set, get) => ({
  // Initial state
  gc: INITIAL_GC,
  sc: INITIAL_SC,

  // Actions
  addGC: (amount: number) => {
    if (!isPositiveFiniteAmount(amount)) return
    set((state) => ({
      gc: roundGC(state.gc + amount),
    }))
  },

  addSC: (amount: number) => {
    if (!isPositiveFiniteAmount(amount)) return
    set((state) => ({
      sc: roundSC(state.sc + amount),
    }))
  },

  subtractSC: (amount: number) => {
    // Validate amount is positive and finite
    if (!isPositiveFiniteAmount(amount)) return false

    const currentSC = get().sc
    const roundedAmount = roundSC(amount)

    if (currentSC < roundedAmount) {
      return false
    }

    set((state) => ({
      sc: roundSC(state.sc - roundedAmount),
    }))
    return true
  },

  setGC: (amount: number) => {
    // Validate amount is finite and non-negative
    if (!Number.isFinite(amount) || amount < 0) return
    set({ gc: roundGC(amount) })
  },

  setSC: (amount: number) => {
    // Validate amount is finite and non-negative
    if (!Number.isFinite(amount) || amount < 0) return
    set({ sc: roundSC(amount) })
  },

  reset: () => {
    set({
      gc: INITIAL_GC,
      sc: INITIAL_SC,
    })
  },
}))

/**
 * Hook: Get wallet balances
 *
 * Returns both GC and SC balances with shallow comparison.
 * Re-renders only when either balance changes.
 *
 * @example
 * ```tsx
 * const { gc, sc } = useWalletBalance()
 * return <div>GC: {gc.toLocaleString()} | SC: {sc.toFixed(2)}</div>
 * ```
 */
export function useWalletBalance() {
  return useWalletStore(
    useShallow((state) => ({
      gc: state.gc,
      sc: state.sc,
    })),
  )
}

/**
 * Hook: Get wallet actions
 *
 * Returns all wallet action functions.
 * Never triggers re-renders since actions are stable.
 *
 * @example
 * ```tsx
 * const { addGC, addSC, subtractSC, reset } = useWalletActions()
 * ```
 */
export function useWalletActions() {
  return useWalletStore(
    useShallow((state) => ({
      addGC: state.addGC,
      addSC: state.addSC,
      subtractSC: state.subtractSC,
      setGC: state.setGC,
      setSC: state.setSC,
      reset: state.reset,
    })),
  )
}

/**
 * Hook: Get SC balance and actions for slot machine
 *
 * Optimized hook for slot machine integration.
 * Returns SC balance and SC-related actions only.
 *
 * @example
 * ```tsx
 * const { sc, addSC, subtractSC } = useWalletSC()
 *
 * // On spin
 * if (!subtractSC(betAmount)) {
 *   console.log('Insufficient SC balance')
 *   return
 * }
 *
 * // On win
 * addSC(winAmount)
 * ```
 */
export function useWalletSC() {
  return useWalletStore(
    useShallow((state) => ({
      sc: state.sc,
      addSC: state.addSC,
      subtractSC: state.subtractSC,
    })),
  )
}
