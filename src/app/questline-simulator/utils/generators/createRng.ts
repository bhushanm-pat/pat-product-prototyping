/**
 * Seeded Random Number Generator Factory
 *
 * Creates a deterministic RNG function for testable random generation.
 * Uses a linear congruential generator (LCG) algorithm.
 */

import type { RngFunction } from '@/app/questline-simulator/types'

/**
 * Creates a seeded random number generator.
 *
 * @param seed - Initial seed value. Defaults to current timestamp.
 * @returns A function that returns a random number between 0 and 1.
 *
 * @example
 * ```ts
 * // For deterministic tests
 * const rng = createRng(12345)
 * const value1 = rng() // Always same value with same seed
 *
 * // For production (random seed)
 * const rng = createRng()
 * const value2 = rng() // Random value
 * ```
 */
export function createRng(seed: number = Date.now()): RngFunction {
  let state = seed

  return (): number => {
    // LCG parameters (same as glibc)
    state = (state * 1103515245 + 12345) & 0x7fffffff
    return state / 0x7fffffff
  }
}

/**
 * Generates a random integer within a range (inclusive).
 *
 * @param min - Minimum value (inclusive)
 * @param max - Maximum value (inclusive)
 * @param rng - RNG function to use
 * @returns Random integer between min and max
 */
export function randomInt(min: number, max: number, rng: RngFunction = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min
}
