/**
 * Progress Calculator
 *
 * Pure functions for calculating quest progress based on spin results.
 */

import type { ProgressEvent, SpinResult } from '../types'

/**
 * Calculates the raw increment from a spin result based on progress event type.
 * Does NOT cap at any target - returns the raw increment value.
 *
 * @param progressEvent - Type of progress event
 * @param spinResult - Result from the slot machine
 * @returns Raw increment value (not capped)
 *
 * @example
 * ```ts
 * calculateSpinIncrement('PLAY', { bet: 10, win: 0 }) // 1
 * calculateSpinIncrement('WAGER', { bet: 25, win: 0 }) // 25
 * calculateSpinIncrement('WIN', { bet: 10, win: 75 }) // 75
 * calculateSpinIncrement('WIN', { bet: 10, win: 0 }) // 0 (no win)
 * ```
 */
export function calculateSpinIncrement(progressEvent: ProgressEvent, spinResult: SpinResult): number {
  if (!isValidSpinResult(spinResult)) return 0

  switch (progressEvent) {
    case 'PLAY':
      return 1
    case 'WAGER':
      return spinResult.bet
    case 'WIN':
      return spinResult.win > 0 ? spinResult.win : 0
  }
}

/** Returns whether a spin result contains finite, non-negative values. */
export function isValidSpinResult(spinResult: SpinResult): boolean {
  return (
    Number.isFinite(spinResult.bet) && Number.isFinite(spinResult.win) && spinResult.bet >= 0 && spinResult.win >= 0
  )
}

/**
 * Calculates the new progress value after a spin.
 *
 * @param currentProgress - Current progress value
 * @param progressTarget - Target progress value (cap)
 * @param progressEvent - Type of progress event
 * @param spinResult - Result from the slot machine
 * @returns New progress value (capped at target)
 *
 * @example
 * ```ts
 * // PLAY: increments by 1
 * calculateProgress(5, 50, 'PLAY', { bet: 10, win: 0 }) // 6
 *
 * // WAGER: increments by bet amount
 * calculateProgress(100, 500, 'WAGER', { bet: 25, win: 0 }) // 125
 *
 * // WIN: increments by win amount (only if > 0)
 * calculateProgress(50, 200, 'WIN', { bet: 10, win: 30 }) // 80
 * calculateProgress(50, 200, 'WIN', { bet: 10, win: 0 }) // 50 (no change)
 * ```
 */
export function calculateProgress(
  currentProgress: number,
  progressTarget: number,
  progressEvent: ProgressEvent,
  spinResult: SpinResult,
): number {
  const increment = calculateSpinIncrement(progressEvent, spinResult)
  // Cap at target (no overflow)
  return Math.min(currentProgress + increment, progressTarget)
}

/**
 * Calculates progress as a percentage.
 *
 * @param current - Current progress value
 * @param target - Target progress value
 * @returns Percentage (0-100)
 */
export function calculateProgressPercent(current: number, target: number): number {
  if (target <= 0) return 0
  return Math.min(Math.round((current / target) * 100), 100)
}

/**
 * Checks if progress has reached the target.
 *
 * @param current - Current progress value
 * @param target - Target progress value
 * @returns True if progress >= target
 */
export function isProgressComplete(current: number, target: number): boolean {
  return current >= target
}
