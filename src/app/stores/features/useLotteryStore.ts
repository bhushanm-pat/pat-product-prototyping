/**
 * Lottery Store
 *
 * Manages state for the lottery promotional feature.
 * Uses Zustand 5 with useShallow for performance optimization.
 */

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { INITIAL_LOTTERY_STATE } from './lotteryHelpers'
import type { LotteryStore } from './lotteryHelpers'
import { createLotteryActions } from './lotteryStoreActions'

// Re-export all selectors for backward compatibility
export {
  useUIState,
  useCurrentPeriod,
  usePendingDraw,
  useUnclaimedReward,
  useTicketBalance,
  useDrawHistory,
  useLotteryDialogState,
  useDrawViewingState,
  useLotteryActions,
  usePeriodCountdown,
  useFormattedCountdown,
  useRewardExpirationCountdown,
  useFormattedExpirationCountdown,
} from './lotterySelectors'

/**
 * Provides the use Lottery Store store or hook API for the mock runtime.
 *
 * @returns Store selector, action API, or hook result consumed by mock views.
 */
export const useLotteryStore = create<LotteryStore>()(
  persist(
    (set, get) => ({
      ...INITIAL_LOTTERY_STATE,
      ...createLotteryActions(set, get),
    }),
    {
      name: 'playfame-lottery-store',
      version: 6,
      partialize: (state) => ({
        tickets: state.tickets,
        drawHistory: state.drawHistory,
        pendingDraw: state.pendingDraw,
        unclaimedReward: state.unclaimedReward,
      }),
    },
  ),
)
