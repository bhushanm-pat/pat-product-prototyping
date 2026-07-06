/**
 * Shared display helpers for Town Event surfaces (journal banner, lobby
 * announce dialog, lobby hero slide, promotions-page section). All time
 * values derive from authored promo windows — honest countdowns by
 * construction.
 */

import type { AlbumPromoConfig } from '@/shared/gamification/albumPromos'
import { CARD_COLLECTION_CONFIGS } from '@/shared/gamification/cardCollections'

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/**
 * Formats remaining time at event granularity.
 *
 * @param endMs - Window end in epoch milliseconds.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Compact remaining-time string ("2d 4h", "5h 12m", "12m").
 */
export function formatRemaining(endMs: number, nowMs: number): string {
  const totalMinutes = Math.max(0, Math.floor((endMs - nowMs) / 60000))
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)
  const minutes = totalMinutes % 60
  if (days > 0) return `${String(days)}d ${String(hours)}h`
  if (hours > 0) return `${String(hours)}h ${String(minutes)}m`
  return `${String(minutes)}m`
}

/**
 * Formats an upcoming start as a weekday within a week, else "Jun 16".
 *
 * @param startMs - Window start in epoch milliseconds.
 * @param nowMs - Current time in epoch milliseconds.
 * @returns Short start descriptor.
 */
export function formatStart(startMs: number, nowMs: number): string {
  const start = new Date(startMs)
  const daysAway = Math.floor((startMs - nowMs) / 86400000)
  if (daysAway < 7) return WEEKDAYS[start.getDay()] ?? ''
  return `${MONTHS[start.getMonth()] ?? ''} ${String(start.getDate())}`
}

/**
 * Resolves a spotlight promo's set display name. Promos are authored against
 * config set codes (not album-model set ids), so the lookup stays in the
 * config domain.
 *
 * @param promo - Promo to resolve.
 * @returns The set's display name, or undefined for non-spotlight promos.
 */
export function promoSetName(promo: AlbumPromoConfig): string | undefined {
  if (promo.setCode === undefined) return undefined
  return CARD_COLLECTION_CONFIGS.find((c) => c.code === promo.albumCode)?.sets.find((s) => s.code === promo.setCode)
    ?.name
}

/**
 * Formats a season end date as "Jul 31".
 *
 * @param endDateIso - Album end date (ISO date string).
 * @returns Short month-day descriptor.
 */
export function formatSeasonEnd(endDateIso: string): string {
  const end = new Date(endDateIso)
  return `${MONTHS[end.getMonth()] ?? ''} ${String(end.getDate())}`
}
