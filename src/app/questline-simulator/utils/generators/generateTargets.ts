/**
 * Progress Target Generators
 *
 * Generates random progress targets for each event type.
 * All generators accept an optional RNG function for deterministic testing.
 */

import type { RngFunction } from '@/app/questline-simulator/types'
import { PLAY_TARGET_RANGE, WAGER_TARGET_RANGE, WIN_TARGET_RANGE } from '@/app/questline-simulator/constants'
import { randomInt } from './createRng'

/**
 * Generates a target for PLAY events (spin count).
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns Target number of spins (20-75)
 */
export function generatePlayTarget(rng: RngFunction = Math.random): number {
  return randomInt(PLAY_TARGET_RANGE.min, PLAY_TARGET_RANGE.max, rng)
}

/**
 * Generates a target for WAGER events (SC amount).
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns Target SC to wager (200-2000)
 */
export function generateWagerTarget(rng: RngFunction = Math.random): number {
  return randomInt(WAGER_TARGET_RANGE.min, WAGER_TARGET_RANGE.max, rng)
}

/**
 * Generates a target for WIN events (SC amount).
 *
 * @param rng - RNG function (defaults to Math.random)
 * @returns Target SC to win (50-500)
 */
export function generateWinTarget(rng: RngFunction = Math.random): number {
  return randomInt(WIN_TARGET_RANGE.min, WIN_TARGET_RANGE.max, rng)
}
