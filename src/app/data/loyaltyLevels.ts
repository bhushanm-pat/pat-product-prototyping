/**
 * Loyalty Levels Configuration
 *
 * Defines the 7 loyalty levels with XP thresholds.
 * XP is earned from slot machine wagering (1 XP per 1 SC wagered).
 *
 * Design rationale:
 * - ~500 spins at 20 SC = 10,000 XP for max level
 * - Exponential scaling for progression feel
 */

import type { LoyaltyLevel } from '../types/loyalty.d'

/** Local image path prefix for level icons */
const LEVELS_IMG_PATH = '/assets/images/loyalty/levels'

/**
 * All 7 loyalty levels in order.
 * XP thresholds are cumulative (total XP needed to reach that level).
 */
export const LOYALTY_LEVELS: LoyaltyLevel[] = [
  {
    rank: 1,
    name: 'Newcomer',
    icon: `${LEVELS_IMG_PATH}/newcomer.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/newcomer.webp`,
    xpRequired: 0,
  },
  {
    rank: 2,
    name: 'Rising Star',
    icon: `${LEVELS_IMG_PATH}/rising_star.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/rising_star.webp`,
    xpRequired: 10,
  },
  {
    rank: 3,
    name: 'Local Celebrity',
    icon: `${LEVELS_IMG_PATH}/local_celeb.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/local_celeb.webp`,
    xpRequired: 100,
  },
  {
    rank: 4,
    name: 'State Showstopper',
    icon: `${LEVELS_IMG_PATH}/showstopper.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/showstopper.webp`,
    xpRequired: 500,
  },
  {
    rank: 5,
    name: 'American Superstar',
    icon: `${LEVELS_IMG_PATH}/american_superstar.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/american_superstar.webp`,
    xpRequired: 2000,
  },
  {
    rank: 6,
    name: 'Global Sensation',
    icon: `${LEVELS_IMG_PATH}/global_sensation.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/global_sensation.webp`,
    xpRequired: 5000,
  },
  {
    rank: 7,
    name: 'Hall of Fame Icon',
    icon: `${LEVELS_IMG_PATH}/hall_of_fame.webp`,
    iconSmall: `${LEVELS_IMG_PATH}/hall_of_fame.webp`,
    xpRequired: 10000,
  },
]

/**
 * Get a level by its rank (1-7)
 */
export function getLevelByRank(rank: number): LoyaltyLevel | undefined {
  return LOYALTY_LEVELS.find((level) => level.rank === rank)
}

/**
 * Get the level for a given XP amount.
 * Returns the highest level the user qualifies for.
 */
export function getLevelByXP(xp: number): LoyaltyLevel {
  // Find the highest level where xpRequired <= xp
  for (let i = LOYALTY_LEVELS.length - 1; i >= 0; i--) {
    const level = LOYALTY_LEVELS[i]
    if (!level) continue
    const xpRequired = level.xpRequired ?? 0
    if (xp >= xpRequired) {
      return level
    }
  }
  // Fallback to first level — LOYALTY_LEVELS is a non-empty constant array
  const fallback = LOYALTY_LEVELS[0]
  if (fallback === undefined) {
    throw new Error('LOYALTY_LEVELS is empty')
  }
  return fallback
}

/**
 * Get the next level after the given level.
 * Returns undefined if already at max level.
 */
export function getNextLevel(currentLevel: LoyaltyLevel): LoyaltyLevel | undefined {
  const currentIndex = LOYALTY_LEVELS.findIndex((l) => l.rank === currentLevel.rank)
  if (currentIndex === -1 || currentIndex === LOYALTY_LEVELS.length - 1) {
    return undefined
  }
  return LOYALTY_LEVELS[currentIndex + 1]
}

/**
 * Calculate progress percentage toward the next level.
 * Returns 100 if at max level.
 */
export function calculateProgressPercentage(xp: number, currentLevel: LoyaltyLevel): number {
  const nextLevel = getNextLevel(currentLevel)

  // At max level - show 100%
  if (!nextLevel) {
    return 100
  }

  const currentXpRequired = currentLevel.xpRequired ?? 0
  const nextXpRequired = nextLevel.xpRequired ?? 0

  const xpIntoCurrentLevel = xp - currentXpRequired
  const xpNeededForNextLevel = nextXpRequired - currentXpRequired

  if (xpNeededForNextLevel <= 0) {
    return 100
  }

  const progress = (xpIntoCurrentLevel / xpNeededForNextLevel) * 100
  return Math.min(100, Math.max(0, progress))
}

/** Total number of levels */
export const TOTAL_LEVELS = LOYALTY_LEVELS.length

/** Maximum level rank — LOYALTY_LEVELS is a non-empty constant array */
const lastLevel = LOYALTY_LEVELS[LOYALTY_LEVELS.length - 1]
if (lastLevel === undefined) {
  throw new Error('LOYALTY_LEVELS is empty')
}
export const MAX_LEVEL_RANK = lastLevel.rank

/** Minimum level rank — LOYALTY_LEVELS is a non-empty constant array */
const firstLevel = LOYALTY_LEVELS[0]
if (firstLevel === undefined) {
  throw new Error('LOYALTY_LEVELS is empty')
}
export const MIN_LEVEL_RANK = firstLevel.rank
