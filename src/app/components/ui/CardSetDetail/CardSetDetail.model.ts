/** Derived progress state for one album set detail modal. */
export interface CardSetProgressModel {
  owned: number
  total: number
  isComplete: boolean
  percent: number
}

/** Build normalized set progress for display and claim gating. */
export function buildCardSetProgress(owned: number, total: number): CardSetProgressModel {
  const safeTotal = Math.max(0, total)
  const safeOwned = Math.max(0, owned)
  return {
    owned: safeOwned,
    total: safeTotal,
    isComplete: safeOwned >= safeTotal && safeTotal > 0,
    percent: safeTotal > 0 ? Math.round((safeOwned / safeTotal) * 100) : 0,
  }
}

/** Header subtitle copy for normal/recycle/complete set states. */
export function cardSetBannerSubtitle(isRecycleMode: boolean, isSetComplete: boolean): string {
  if (isRecycleMode) return 'Select cards to recycle'
  return isSetComplete ? 'Set complete!' : 'Complete set to win'
}

/** Return whether a set has any duplicate cards eligible for recycling. */
export function hasRecyclableCard(ownership: readonly { count: number }[]): boolean {
  return ownership.some(({ count }) => count > 1)
}

/** Count duplicate copies available after current recycle selections. */
export function recycleAvailableCount(count: number, selectedCount: number): number {
  const recyclable = count > 1 ? count - 1 : 0
  return Math.max(0, recyclable - selectedCount)
}

/** Reward fly-away animation length before claim mutation should apply. */
export function claimAnimationDurationMs(rewardCount: number): number {
  return Math.max(0, rewardCount) * 120 + 700
}
