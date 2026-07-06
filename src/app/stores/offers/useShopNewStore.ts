/**
 * Shop New Store
 *
 * Manages state for the redesigned shop page (/shop-new):
 * daily reward claims, purchase history, and active offer timers.
 *
 * @remarks
 * Uses Zustand 5 with useShallow for performance optimization.
 * Pre-composed hooks provide optimized subscriptions for specific use cases.
 *
 * @example
 * ```tsx
 * import {
 *   useShopNewActions,
 *   useShopNewDailyReward,
 * } from '@/app/stores/offers/useShopNewStore'
 *
 * const { dailyRewardClaimed } = useShopNewDailyReward()
 * const { claimDailyReward, recordPurchase } = useShopNewActions()
 * ```
 */

import { create } from 'zustand'
import { useShallow } from 'zustand/react/shallow'

/** Daily reward amounts */
const DAILY_REWARD_GC = 500
const DAILY_REWARD_SC = 1

/** Shop new state interface */
interface ShopNewState {
  /** Whether the daily reward has been claimed today */
  dailyRewardClaimed: boolean
  /** Timestamp of last daily reward claim */
  dailyRewardClaimedAt: number | null

  /** Total number of purchases made */
  purchaseCount: number
  /** Total amount spent in dollars */
  totalSpent: number
  /** Timestamp of most recent purchase */
  lastPurchaseAt: number | null

  /** Expiry timestamp for the hero banner offer */
  heroBannerExpiresAt: number | null
  /** Expiry timestamp for the daily deal */
  dailyDealExpiresAt: number | null
}

/** Shop new actions interface */
interface ShopNewActions {
  /** Claim the daily reward. Returns { gc, sc } awarded. */
  claimDailyReward: () => { gc: number; sc: number }
  /** Record a purchase. */
  recordPurchase: (amount: number) => void
  /** Set hero banner expiry timestamp. */
  setHeroBannerExpiry: (expiresAt: number) => void
  /** Set daily deal expiry timestamp. */
  setDailyDealExpiry: (expiresAt: number) => void
  /** Check if daily reward should reset (new UTC day). */
  checkDailyReset: () => void
  /** Reset all shop state. */
  reset: () => void
}

/** Combined store type */
type ShopNewStore = ShopNewState & ShopNewActions

/** Check if a timestamp is from the current UTC day */
function isToday(timestamp: number): boolean {
  const now = new Date()
  const claimed = new Date(timestamp)
  return (
    now.getUTCFullYear() === claimed.getUTCFullYear() &&
    now.getUTCMonth() === claimed.getUTCMonth() &&
    now.getUTCDate() === claimed.getUTCDate()
  )
}

const INITIAL_STATE: ShopNewState = {
  dailyRewardClaimed: false,
  dailyRewardClaimedAt: null,
  purchaseCount: 0,
  totalSpent: 0,
  lastPurchaseAt: null,
  heroBannerExpiresAt: null,
  dailyDealExpiresAt: null,
}

/**
 * Shop New Zustand Store
 *
 * Main store for the redesigned shop page state.
 * Use pre-composed hooks below for optimized subscriptions.
 */
export const useShopNewStore = create<ShopNewStore>((set, get) => ({
  ...INITIAL_STATE,

  claimDailyReward: () => {
    const state = get()
    if (state.dailyRewardClaimed) return { gc: 0, sc: 0 }

    set({
      dailyRewardClaimed: true,
      dailyRewardClaimedAt: Date.now(),
    })

    return { gc: DAILY_REWARD_GC, sc: DAILY_REWARD_SC }
  },

  recordPurchase: (amount: number) => {
    if (!Number.isFinite(amount) || amount <= 0) return

    set((state) => ({
      purchaseCount: state.purchaseCount + 1,
      totalSpent: Math.round((state.totalSpent + amount) * 100) / 100,
      lastPurchaseAt: Date.now(),
    }))
  },

  setHeroBannerExpiry: (expiresAt: number) => {
    set({ heroBannerExpiresAt: expiresAt })
  },

  setDailyDealExpiry: (expiresAt: number) => {
    set({ dailyDealExpiresAt: expiresAt })
  },

  checkDailyReset: () => {
    const { dailyRewardClaimedAt } = get()
    if (dailyRewardClaimedAt != null && !isToday(dailyRewardClaimedAt)) {
      set({
        dailyRewardClaimed: false,
        dailyRewardClaimedAt: null,
      })
    }
  },

  reset: () => {
    set(INITIAL_STATE)
  },
}))

/**
 * Hook: Get daily reward state
 *
 * @example
 * ```tsx
 * const { dailyRewardClaimed, dailyRewardClaimedAt } = useShopNewDailyReward()
 * ```
 */
export function useShopNewDailyReward() {
  return useShopNewStore(
    useShallow((state) => ({
      dailyRewardClaimed: state.dailyRewardClaimed,
      dailyRewardClaimedAt: state.dailyRewardClaimedAt,
    })),
  )
}

/**
 * Hook: Get purchase history
 *
 * @example
 * ```tsx
 * const { purchaseCount, totalSpent } = useShopNewPurchaseHistory()
 * ```
 */
export function useShopNewPurchaseHistory() {
  return useShopNewStore(
    useShallow((state) => ({
      purchaseCount: state.purchaseCount,
      totalSpent: state.totalSpent,
      lastPurchaseAt: state.lastPurchaseAt,
    })),
  )
}

/**
 * Hook: Get all shop new actions
 *
 * Never triggers re-renders since actions are stable.
 *
 * @example
 * ```tsx
 * const { claimDailyReward, recordPurchase } = useShopNewActions()
 * ```
 */
export function useShopNewActions() {
  return useShopNewStore(
    useShallow((state) => ({
      claimDailyReward: state.claimDailyReward,
      recordPurchase: state.recordPurchase,
      setHeroBannerExpiry: state.setHeroBannerExpiry,
      setDailyDealExpiry: state.setDailyDealExpiry,
      checkDailyReset: state.checkDailyReset,
      reset: state.reset,
    })),
  )
}
