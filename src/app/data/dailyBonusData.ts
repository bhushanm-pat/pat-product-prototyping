/**
 * Daily Bonus Mock Data
 *
 * Provides mock data for the daily bonus/reward system.
 * Generates a realistic 7-day reward streak with escalating rewards.
 */

import type { DailyReward } from '@/app/components/dialogs/DailyBonusDialog'
import { getDailyLoginView } from '@/app/data/daily-login/dailyLoginCore'

/**
 * Default daily bonus rewards for a 7-day streak.
 * Rewards increase as the streak progresses.
 */
export const defaultDailyRewards: DailyReward[] = [
  { day: 1, type: 'GC', amount: 5000, claimed: false, isToday: false, isLocked: false },
  { day: 2, type: 'GC', amount: 7500, claimed: false, isToday: false, isLocked: false },
  { day: 3, type: 'GC', amount: 10000, claimed: false, isToday: false, isLocked: false },
  { day: 4, type: 'SC', amount: 1, claimed: false, isToday: false, isLocked: false },
  { day: 5, type: 'GC', amount: 15000, claimed: false, isToday: false, isLocked: false },
  { day: 6, type: 'FS', amount: 10, claimed: false, isToday: false, isLocked: false },
  { day: 7, type: 'SC', amount: 5, claimed: false, isToday: false, isLocked: false },
]

/**
 * Generates daily rewards based on the current streak.
 *
 * @param currentStreak - The user's current daily login streak (0-7)
 * @param hasClaimed - Whether today's reward has been claimed
 * @returns Array of daily rewards with correct states
 */
export function getDailyRewards(currentStreak: number, hasClaimed: boolean): DailyReward[] {
  // Delegate the claimed/today classification to getDailyLoginView in
  // dailyLoginCore, which owns the identical formula — including the cap
  // clause (see dailyLoginCore: "claimed" is `day < currentStreak` except at
  // the streak cap, where the post-claim day stays on the table). The view's
  // status is mutually exclusive, so `claimed`/`isToday` map straight from it.
  //
  // `isLocked` is intentionally NOT taken from the view's `locked` status:
  // this dialog (DailyBonusDialog) needs a third "timer" state for the
  // already-claimed current day (day === currentStreak && hasClaimed below the
  // cap), which it derives when none of claimed/today/locked is set. So
  // `isLocked` keeps its original independent `day > currentStreak` rule,
  // which leaves that day's three flags all false → "timer".
  const ladder = defaultDailyRewards.map((reward, index) => ({ day: index + 1, gc: 0, sc: 0, reward }))
  return getDailyLoginView(ladder, currentStreak, hasClaimed).map(({ reward, day, status }) => ({
    ...reward,
    claimed: status === 'claimed',
    isToday: status === 'today',
    isLocked: day > currentStreak,
  }))
}

/**
 * Mock user daily bonus state
 */
export interface DailyBonusState {
  currentStreak: number
  lastClaimDate: string | null
  canClaim: boolean
}

/**
 * Get default daily bonus state for a new session
 */
export function getDefaultDailyBonusState(): DailyBonusState {
  // For mock purposes, start with a streak of 3 and allow claiming
  return {
    currentStreak: 3,
    lastClaimDate: null,
    canClaim: true,
  }
}
