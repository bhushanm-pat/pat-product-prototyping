/**
 * Streak Shield prototype data
 *
 * Pure helpers for the daily-bonus protection mechanic: honest-clock day
 * keys, calendar gap math, and the claim grant table lookup. The shield
 * itself is account-wide (the host daily bonus streak is account-wide);
 * brand support only gates the UI strip and the date-brain reconcile.
 */

import type { BrandId } from '@/app/brands/_types'
import { defaultDailyRewards } from '@/app/data/dailyBonusData'
import { PROTOTYPE_TARGET_BRAND_LIST } from '@/app/data/prototypes/targetBrands'
import { getJackpotaDailyGrants } from '@/app/data/daily-login/jackpotaDailyLogin'
import { getMegaBonanzaDailyGrants } from '@/app/data/daily-login/megabonanzaDailyLogin'

export const STREAK_SHIELD_BRANDS: readonly BrandId[] = PROTOTYPE_TARGET_BRAND_LIST

/** Consecutive observed claims required to forge a shield. */
export const FORGE_TARGET = 3

export const DAY_MS = 86_400_000

/** Seconds the post-claim confirmation line owns the strip status slot. */
export const CONFIRM_SWAP_MS = 4_000

/**
 * Returns whether the shield strip and date brain run for a brand.
 *
 * @param brandId - Active brand id.
 * @returns True for the four target brands; false for production mirrors.
 */
export function isStreakShieldSupported(brandId: BrandId): boolean {
  return STREAK_SHIELD_BRANDS.includes(brandId)
}

/**
 * Returns the calendar day key (YYYY-MM-DD, local time) for a timestamp.
 *
 * @param nowMs - Epoch ms, already including any demo clock offset.
 * @returns Day key string used for gap math.
 */
export function dayKey(nowMs: number): string {
  const d = new Date(nowMs)
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${String(d.getFullYear())}-${month}-${day}`
}

/**
 * Returns the whole-day calendar distance between two day keys.
 *
 * Gap semantics for the brain: 0 = same day, 1 = consecutive days (no
 * miss), 2 = exactly one missed day (shield territory), ≥3 = break.
 *
 * @param fromKey - Earlier day key.
 * @param toKey - Later day key.
 * @returns Day count from `fromKey` to `toKey` (negative if reversed).
 */
export function dayGap(fromKey: string, toKey: string): number {
  const from = new Date(`${fromKey}T00:00:00`)
  const to = new Date(`${toKey}T00:00:00`)
  return Math.round((to.getTime() - from.getTime()) / DAY_MS)
}

export interface DailyGrant {
  type: 'GC' | 'SC' | 'FS'
  amount: number
}

/**
 * Returns the reward granted for claiming at a streak position.
 *
 * Read BEFORE the host store increments: position N pays the table's
 * day-N entry (the card whose Claim button the player just pressed).
 *
 * @param position - Host `currentStreak` at claim time (1-7).
 * @returns Grant type and amount from the daily reward table.
 */
export function grantForPosition(position: number): DailyGrant {
  const index = Math.min(Math.max(position, 1), defaultDailyRewards.length) - 1
  const reward = defaultDailyRewards[index] ?? { type: 'GC' as const, amount: 0 }
  return { type: reward.type === 'XP' ? 'GC' : reward.type, amount: reward.amount }
}

/**
 * Resolves the ordered wallet grants for a claim, brand-aware.
 *
 * MegaBonanza and Jackpota pay their own daily-login ladders; every other
 * brand keeps the shared single-grant daily reward table. The first grant is
 * always the headline currency used for the shield confirm line.
 *
 * @param brandId - Active brand id at claim time.
 * @param position - Host `currentStreak` at claim time.
 * @returns Ordered grants to apply to the wallet.
 */
export function resolveDailyGrants(brandId: BrandId, position: number): DailyGrant[] {
  if (brandId === 'megabonanza') return getMegaBonanzaDailyGrants(position)
  if (brandId === 'jackpota') return getJackpotaDailyGrants(position)
  return [grantForPosition(position)]
}
