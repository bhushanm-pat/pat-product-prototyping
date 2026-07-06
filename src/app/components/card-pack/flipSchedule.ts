/**
 * 5★ flip schedule (Legendary Ceremony timing).
 *
 * Pure timing math for the pack-opening flip phase: each 5★ card inserts an
 * anticipation hold before its own flip, shifting later cards; under reduced
 * motion all holds are skipped so no extra waiting is added.
 */

export const FLIP_INTERVAL_MS = 300

/** Anticipation hold inserted before a 5★ card's flip. */
export const FIVE_STAR_HOLD_MS = 900

export interface FlipScheduleEntry {
  /** Offset (ms from flip-phase start) at which this card flips face-up. */
  flipAt: number
  /** Offset at which the 5★ anticipation glow starts, or null for no hold. */
  holdFrom: number | null
}

/**
 * Builds the per-card flip schedule.
 *
 * @param rarities - Card rarities in deal order.
 * @param reducedMotion - Whether `prefers-reduced-motion` is active.
 * @returns One entry per card with flip and hold offsets.
 */
export function buildFlipSchedule(rarities: readonly number[], reducedMotion: boolean): FlipScheduleEntry[] {
  const entries: FlipScheduleEntry[] = []
  let cursor = 0
  for (const rarity of rarities) {
    const hold = rarity === 5 && !reducedMotion ? FIVE_STAR_HOLD_MS : 0
    const flipAt = cursor + hold
    entries.push({ flipAt, holdFrom: hold > 0 ? cursor : null })
    cursor = flipAt + FLIP_INTERVAL_MS
  }
  return entries
}
