/**
 * Jackpota Daily Login Reward — mock data.
 *
 * Source-of-truth reward economy for the Jackpota daily-login view. The table
 * keeps the existing shop daily promise on the mock's in-flight day 3
 * (200,000 GC + 1 Free SC) and uses the same data for display and wallet
 * grants.
 *
 * Pure module: no store access, no side effects.
 */

import {
  getDailyLoginGrants,
  getDailyLoginReward,
  getDailyLoginView,
  type DailyLoginDay,
  type DailyLoginStatus,
  type DailyLoginView,
} from '@/app/data/daily-login/dailyLoginCore'
import type { DailyGrant } from '@/app/data/prototypes/streakShield'

/** A single day in the Jackpota 7-day daily-login ladder. */
export interface JackpotaDailyDay extends DailyLoginDay {
  /** Label for special rows in the prize-panel UI. */
  panelLabel?: string
}

/** Display status of a ladder day relative to the player's streak. */
export type JackpotaDailyStatus = DailyLoginStatus

/** A ladder day resolved against the current streak for rendering. */
export type JackpotaDailyView = DailyLoginView<JackpotaDailyDay>

/** Final ladder day index — the chest reveal. */
export const JACKPOTA_DAILY_MYSTERY_DAY = 7

/**
 * The escalating 7-day Jackpota reward ladder. Day 3 preserves the old
 * Jackpota shop daily reward value so claim copy and payout stay aligned.
 */
const JACKPOTA_DAILY_TABLE: readonly JackpotaDailyDay[] = [
  { day: 1, gc: 100_000, sc: 0.25 },
  { day: 2, gc: 150_000, sc: 0.5 },
  { day: 3, gc: 200_000, sc: 1, isBonus: true, panelLabel: 'Today' },
  { day: 4, gc: 250_000, sc: 1.25 },
  { day: 5, gc: 325_000, sc: 1.5 },
  { day: 6, gc: 0, sc: 0, fs: 10, isBonus: true, panelLabel: 'Power Spins' },
  { day: 7, gc: 800_000, sc: 5, isMystery: true, panelLabel: 'Chest' },
]

/** Total days in the Jackpota ladder. */
export const JACKPOTA_DAILY_TOTAL_DAYS = JACKPOTA_DAILY_TABLE.length

/** Concrete fallback so clamped lookups stay non-nullable under strict indexing. */
const JACKPOTA_DAILY_FALLBACK: JackpotaDailyDay = JACKPOTA_DAILY_TABLE[0] ?? { day: 1, gc: 100_000, sc: 0.25 }

/**
 * Returns the full read-only Jackpota reward ladder.
 *
 * @returns The 7-day reward table.
 */
export function getJackpotaDailyTable(): readonly JackpotaDailyDay[] {
  return JACKPOTA_DAILY_TABLE
}

/**
 * Returns the reward for a given ladder day, clamped to table bounds.
 *
 * @param day - 1-based ladder day.
 * @returns The reward entry for that day.
 */
export function getJackpotaDailyReward(day: number): JackpotaDailyDay {
  return getDailyLoginReward(JACKPOTA_DAILY_TABLE, day, JACKPOTA_DAILY_FALLBACK)
}

/**
 * Returns the wallet grants for claiming at a streak position.
 *
 * @param position - Host `currentStreak` at claim time.
 * @returns Ordered grant list: `[GC]` or `[GC, SC]`.
 */
export function getJackpotaDailyGrants(position: number): DailyGrant[] {
  return getDailyLoginGrants(JACKPOTA_DAILY_TABLE, position, JACKPOTA_DAILY_FALLBACK)
}

/**
 * Resolves each ladder day to a display status for the current streak.
 *
 * @param currentStreak - Player's current streak day.
 * @param hasClaimed - Whether today's reward is already claimed.
 * @returns The ladder with a resolved status per day.
 */
export function getJackpotaDailyView(currentStreak: number, hasClaimed: boolean): JackpotaDailyView[] {
  return getDailyLoginView(JACKPOTA_DAILY_TABLE, currentStreak, hasClaimed)
}
