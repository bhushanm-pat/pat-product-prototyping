/**
 * MegaBonanza timeboxed-loyalty tier mock data.
 *
 * MB loyalty is a recurring loop, NOT a permanent ladder:
 *  - Each period you have N days to earn the ADVANCE amount and move up a tier.
 *  - Earn at least the RETAIN amount and you keep your tier; progress resets to 0.
 *  - Fall short of RETAIN and you drop one tier at period end.
 *
 * The shared loyalty store models PlayFame's named/permanent tiers, so these
 * metal tiers + state live here as self-contained mock data for the MB sidebar
 * widget comparison alternatives. One source of truth, index-ordered, so badge
 * art can never desync from tier identity.
 *
 * @see src/app/components/layout/megabonanza/MBLoyaltyWidget{Status,Ladder,Stakes}.tsx
 */

/** Brand-scoped badge art copied from the loyalty design source. */
const TIER_IMG_PATH = '/assets/images/megabonanza/loyalty'

/** One loyalty tier: rank order is the array index (Iron lowest → Diamond highest). */
export interface MBLoyaltyTier {
  /** Tier id used for asset lookup and keys. */
  id: 'iron' | 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond'
  /** Display name, e.g. "Gold". */
  name: string
  /** Badge image path under public/. */
  image: string
}

/** All MB loyalty tiers, lowest → highest. Index IS the rank. */
export const MB_LOYALTY_TIERS: MBLoyaltyTier[] = [
  { id: 'iron', name: 'Iron', image: `${TIER_IMG_PATH}/iron.png` },
  { id: 'bronze', name: 'Bronze', image: `${TIER_IMG_PATH}/bronze.png` },
  { id: 'silver', name: 'Silver', image: `${TIER_IMG_PATH}/silver.png` },
  { id: 'gold', name: 'Gold', image: `${TIER_IMG_PATH}/gold.png` },
  { id: 'platinum', name: 'Platinum', image: `${TIER_IMG_PATH}/platinum.png` },
  { id: 'diamond', name: 'Diamond', image: `${TIER_IMG_PATH}/diamond.png` },
]

/** Abbreviation for the MB loyalty currency (matches MB_XP_VARIANT in getDemoLoyalty). */
export const MB_LOYALTY_POINTS_ABBR = 'MP'

/**
 * A resolved snapshot of the player's loyalty state for one period.
 * All three comparison widgets render this identical state so the side-by-side
 * comparison isolates layout, not scenario.
 */
export interface MBLoyaltyState {
  /** Current tier. */
  current: MBLoyaltyTier
  /** Next tier up (undefined only at max tier). */
  next?: MBLoyaltyTier
  /** Tier you drop to if you miss the retain amount (undefined only at min tier). */
  previous?: MBLoyaltyTier
  /** Points earned so far this period. */
  pointsEarned: number
  /** Points needed this period to advance to the next tier (x1). */
  advanceThreshold: number
  /** Points needed this period to keep the current tier (x2). */
  retainThreshold: number
  /** Milliseconds in a full loyalty period. */
  periodMs: number
  /** Milliseconds remaining in the current period (representative mid-period value). */
  remainingMs: number
}

const DAY_MS = 24 * 60 * 60 * 1000

/**
 * Returns the shared mock loyalty state used by all MB sidebar comparison
 * widgets: a representative mid-period, "safe and climbing" snapshot — Gold,
 * past the retain amount, ~62% of the way to Platinum, a few days left.
 *
 * @returns A deterministic {@link MBLoyaltyState} snapshot.
 */
export function getMockMBLoyaltyState(): MBLoyaltyState {
  const currentIndex = 3 // Gold
  const current = MB_LOYALTY_TIERS[currentIndex]
  if (!current) throw new Error('MB_LOYALTY_TIERS is missing the current tier')
  return {
    current,
    next: MB_LOYALTY_TIERS[currentIndex + 1],
    previous: MB_LOYALTY_TIERS[currentIndex - 1],
    pointsEarned: 620,
    advanceThreshold: 1000,
    retainThreshold: 400,
    periodMs: 7 * DAY_MS,
    remainingMs: 3 * DAY_MS + 4 * 60 * 60 * 1000, // 3d 4h
  }
}

/** Progress (0-100) toward advancing to the next tier this period. */
export function mbAdvanceProgressPercentage(state: MBLoyaltyState): number {
  if (state.advanceThreshold <= 0) return 100
  return Math.min(100, Math.max(0, (state.pointsEarned / state.advanceThreshold) * 100))
}

/** Retain amount expressed as a 0-100 position on the advance track. */
export function mbRetainMarkerPercentage(state: MBLoyaltyState): number {
  if (state.advanceThreshold <= 0) return 0
  return Math.min(100, Math.max(0, (state.retainThreshold / state.advanceThreshold) * 100))
}

/** Whether the player has already secured the current tier for this period. */
export function mbHasRetained(state: MBLoyaltyState): boolean {
  return state.pointsEarned >= state.retainThreshold
}

/** Points still needed to advance to the next tier (0 once reached). */
export function mbPointsToAdvance(state: MBLoyaltyState): number {
  return Math.max(0, state.advanceThreshold - state.pointsEarned)
}

/** Points still needed to keep the current tier (0 once secured). */
export function mbPointsToRetain(state: MBLoyaltyState): number {
  return Math.max(0, state.retainThreshold - state.pointsEarned)
}
