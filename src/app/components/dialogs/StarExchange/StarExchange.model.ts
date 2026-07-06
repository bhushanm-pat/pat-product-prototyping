export interface StarRecycleCopyArgs {
  displayCards: number
  displaySets: number
  displayStars: number
  hasRecycled: boolean
  isRecycling: boolean
}

/**
 * Formats event time remaining at promo granularity: "2d 4h", "5h 12m", or "12m".
 */
export function formatStarPromoRemaining(endMs: number, nowMs: number): string {
  const totalMinutes = Math.max(0, Math.floor((endMs - nowMs) / 60000))
  const days = Math.floor(totalMinutes / 1440)
  const hours = Math.floor((totalMinutes % 1440) / 60)

  if (days > 0) return `${String(days)}d ${String(hours)}h`
  if (hours > 0) return `${String(hours)}h ${String(totalMinutes % 60)}m`
  return `${String(totalMinutes)}m`
}

/**
 * Returns whether the quick recycle section should be visible.
 */
export function shouldShowStarRecycleSection(
  displayCards: number,
  isRecycling: boolean,
  hasRecycled: boolean,
): boolean {
  return displayCards > 0 || isRecycling || hasRecycled
}

/**
 * Returns summary copy for the quick recycle card.
 */
export function getStarRecycleSummaryText({
  displayCards,
  displaySets,
  hasRecycled,
}: Pick<StarRecycleCopyArgs, 'displayCards' | 'displaySets' | 'hasRecycled'>): string {
  if (hasRecycled) return `${String(displayCards)} card${displayCards !== 1 ? 's' : ''} recycled`

  return `${String(displayCards)} duplicate${displayCards !== 1 ? 's' : ''} across ${String(displaySets)} set${
    displaySets !== 1 ? 's' : ''
  }`
}

/**
 * Returns CTA copy for the quick recycle card.
 */
export function getStarRecycleButtonText({
  displayStars,
  hasRecycled,
  isRecycling,
}: Pick<StarRecycleCopyArgs, 'displayStars' | 'hasRecycled' | 'isRecycling'>): string {
  if (isRecycling) return 'Recycling...'
  if (hasRecycled) return 'All Recycled ✓'
  return `Recycle All → ${String(displayStars)} ★`
}

/**
 * Returns CTA copy for pack purchase affordance.
 */
export function getStarPackCtaText(canAfford: boolean): string {
  return canAfford ? 'Get Pack' : 'Need Stars'
}
