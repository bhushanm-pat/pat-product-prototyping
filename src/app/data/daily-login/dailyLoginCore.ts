/**
 * Brand daily-login reward helpers.
 *
 * Pure utilities shared by brand-owned daily-login views. Brand modules own
 * their tables and copy; this module owns common clamp, status, grant, and
 * currency formatting behavior.
 */

/** A single day in a brand-owned daily-login ladder. */
export interface DailyLoginDay {
  /** 1-based ladder day. */
  day: number
  /** Gold Coins granted on claim. */
  gc: number
  /** Free Sweepstake Coins granted on claim. */
  sc: number
  /** Optional Free Spins granted on claim. */
  fs?: number
  /** Pre-bonus GC, shown as the "normally" baseline on bonus days. */
  baseGc?: number
  /** Marks an enhanced / bonus day. */
  isBonus?: boolean
  /** Marks the final mystery-style reveal. */
  isMystery?: boolean
}

/** Display status of a ladder day relative to the player's streak. */
export type DailyLoginStatus = 'claimed' | 'today' | 'locked'

/** A ladder day resolved against the current streak for rendering. */
export type DailyLoginView<TDay extends DailyLoginDay = DailyLoginDay> = TDay & {
  status: DailyLoginStatus
}

/** Wallet grant emitted by a daily-login reward table. */
export interface DailyLoginGrant {
  type: 'GC' | 'SC' | 'FS'
  amount: number
}

/**
 * Returns the reward for a given ladder day, clamped to table bounds.
 *
 * @param table - Brand reward ladder.
 * @param day - 1-based ladder day.
 * @param fallback - Non-null fallback used when a table is unexpectedly empty.
 * @returns The clamped reward entry.
 */
export function getDailyLoginReward<TDay extends DailyLoginDay>(
  table: readonly TDay[],
  day: number,
  fallback: TDay,
): TDay {
  const index = Math.min(Math.max(day, 1), table.length) - 1
  return table[index] ?? fallback
}

/**
 * Returns wallet grants for claiming at a streak position.
 *
 * @param table - Brand reward ladder.
 * @param position - Host `currentStreak` at claim time.
 * @param fallback - Non-null fallback used when a table is unexpectedly empty.
 * @returns Ordered grant list: `[GC]` or `[GC, SC]`.
 */
export function getDailyLoginGrants<TDay extends DailyLoginDay>(
  table: readonly TDay[],
  position: number,
  fallback: TDay,
): DailyLoginGrant[] {
  const reward = getDailyLoginReward(table, position, fallback)
  const grants: DailyLoginGrant[] = []
  if (reward.gc > 0) grants.push({ type: 'GC', amount: reward.gc })
  if (reward.sc > 0) grants.push({ type: 'SC', amount: reward.sc })
  if ((reward.fs ?? 0) > 0) grants.push({ type: 'FS', amount: reward.fs ?? 0 })
  return grants
}

/**
 * Resolves each ladder day to a display status for the current streak.
 *
 * @param table - Brand reward ladder.
 * @param currentStreak - Player's current streak day.
 * @param hasClaimed - Whether today's reward is already claimed.
 * @returns The ladder with a resolved status per day.
 */
export function getDailyLoginView<TDay extends DailyLoginDay>(
  table: readonly TDay[],
  currentStreak: number,
  hasClaimed: boolean,
): Array<DailyLoginView<TDay>> {
  const total = table.length
  return table.map((entry) => {
    const isClaimed =
      entry.day < currentStreak || (entry.day === currentStreak && hasClaimed && currentStreak === total)
    const isToday = entry.day === currentStreak && !hasClaimed
    const status: DailyLoginStatus = isClaimed ? 'claimed' : isToday ? 'today' : 'locked'
    return { ...entry, status }
  })
}

/**
 * Formats a Gold Coin amount with locale separators.
 *
 * @param amount - Raw GC amount.
 * @returns Grouped string.
 */
export function formatDailyLoginGc(amount: number): string {
  return amount.toLocaleString('en-US')
}

/**
 * Formats a Free SC amount to two decimals.
 *
 * @param amount - Raw SC amount.
 * @returns Fixed two-decimal string.
 */
export function formatDailyLoginSc(amount: number): string {
  return amount.toFixed(2)
}
