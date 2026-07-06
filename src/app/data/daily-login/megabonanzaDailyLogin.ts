/**
 * MegaBonanza Daily Login Reward — mock data.
 *
 * Source-of-truth reward economy for the MegaBonanza daily-login view
 * (`MBDailyLoginRewardDialog`). The 7-day escalating table drives BOTH the
 * on-screen display AND the wallet grant on claim, so "what you see is what
 * you get". The brand-neutral streak state machine lives in
 * `useDailyBonusStore` (currentStreak / canClaim / hasClaimed); this module
 * only maps a streak day to its MegaBonanza reward and view status.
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

/** A single day in the MegaBonanza 7-day daily-login ladder. */
export interface MegaBonanzaDailyDay extends DailyLoginDay {
  /** Pre-bonus GC, shown as the "Normally GC N" strike line on 2x days. */
  baseGc?: number
  /** Marks a doubled / bonus day (amber pill + badge). */
  isBonus?: boolean
  /** Day 7 mystery reveal — amount hidden behind a gift until claimed. */
  isMystery?: boolean
}

/** Display status of a ladder day relative to the player's streak. */
export type MegaBonanzaDailyStatus = DailyLoginStatus

/** A ladder day resolved against the current streak for rendering. */
export type MegaBonanzaDailyView = DailyLoginView<MegaBonanzaDailyDay>

/** Personalized greeting name shown in the headline (mock player). */
export const MEGABONANZA_DAILY_PLAYER_NAME = 'Sarah'

/** Final ladder day index — the mystery reveal. */
export const MEGABONANZA_DAILY_MYSTERY_DAY = 7

/**
 * The escalating 7-day reward ladder. Day 3 is the in-flight "today" anchor
 * for the mock (matches the design's 2x bonus day); Day 7 is the mystery.
 */
const MEGABONANZA_DAILY_TABLE: readonly MegaBonanzaDailyDay[] = [
  { day: 1, gc: 250, sc: 0.1 },
  { day: 2, gc: 375, sc: 0.1 },
  { day: 3, gc: 500, sc: 0.25, baseGc: 250, isBonus: true },
  { day: 4, gc: 500, sc: 0.15 },
  { day: 5, gc: 750, sc: 0.3 },
  { day: 6, gc: 1_000, sc: 0.5, isBonus: true },
  { day: 7, gc: 2_500, sc: 1, isMystery: true },
]

/** Total days in the MegaBonanza ladder. */
export const MEGABONANZA_DAILY_TOTAL_DAYS = MEGABONANZA_DAILY_TABLE.length

/** Concrete fallback so clamped lookups stay non-nullable under strict indexing. */
const MEGABONANZA_DAILY_FALLBACK: MegaBonanzaDailyDay = MEGABONANZA_DAILY_TABLE[0] ?? { day: 1, gc: 250, sc: 0.1 }

/**
 * Returns the full read-only MegaBonanza reward ladder.
 *
 * @returns The 7-day reward table.
 */
export function getMegaBonanzaDailyTable(): readonly MegaBonanzaDailyDay[] {
  return MEGABONANZA_DAILY_TABLE
}

/**
 * Returns the reward for a given ladder day, clamped to table bounds.
 *
 * @param day - 1-based ladder day (clamped to 1..7).
 * @returns The reward entry for that day.
 */
export function getMegaBonanzaDailyReward(day: number): MegaBonanzaDailyDay {
  return getDailyLoginReward(MEGABONANZA_DAILY_TABLE, day, MEGABONANZA_DAILY_FALLBACK)
}

/**
 * Returns the wallet grants for claiming at a streak position.
 *
 * Read BEFORE the host store increments — position N pays the day-N entry
 * (the day whose CLAIM NOW button the player just pressed). Always grants GC
 * first (headline currency, used for the streak-shield confirm line), then SC.
 *
 * @param position - Host `currentStreak` at claim time (1-7).
 * @returns Ordered grant list: `[GC]` or `[GC, SC]`.
 */
export function getMegaBonanzaDailyGrants(position: number): DailyGrant[] {
  return getDailyLoginGrants(MEGABONANZA_DAILY_TABLE, position, MEGABONANZA_DAILY_FALLBACK)
}

/**
 * Resolves each ladder day to a display status for the current streak.
 *
 * Mirrors the shared daily-bonus semantics: a day is `claimed` once the
 * streak has moved past it (or on the day-7 cap after the final claim),
 * `today` only while it is the current, unclaimed day, otherwise `locked`.
 *
 * @param currentStreak - Player's current streak day (1-7).
 * @param hasClaimed - Whether today's reward is already claimed.
 * @returns The ladder with a resolved status per day.
 */
export function getMegaBonanzaDailyView(currentStreak: number, hasClaimed: boolean): MegaBonanzaDailyView[] {
  return getDailyLoginView(MEGABONANZA_DAILY_TABLE, currentStreak, hasClaimed)
}
