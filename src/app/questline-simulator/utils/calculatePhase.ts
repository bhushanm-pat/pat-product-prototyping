/**
 * Phase Calculation Utilities
 *
 * Pure functions for determining questline lifecycle phase.
 */

import type { QuestlinePhase } from '../types'

/**
 * Determines the current questline phase based on timestamps.
 *
 * Phase transitions:
 * 1. active → claim: When expiresAt reached OR all quests completed
 * 2. claim → expired: When claim deadline reached
 *
 * @param expiresAt - Original completion deadline (ms timestamp)
 * @param allQuestsCompletedAt - When all quests finished (0 if not yet)
 * @param claimWindowMinutes - Grace period duration in minutes
 * @param now - Current timestamp (injectable for testing)
 * @returns Current questline phase
 */
export function calculatePhase(
  expiresAt: number,
  allQuestsCompletedAt: number,
  claimWindowMinutes: number,
  now: number = Date.now(),
): QuestlinePhase {
  // If all quests completed early, use that as the claim phase start
  // Otherwise use the original expiry time
  const claimPhaseStart = allQuestsCompletedAt > 0 ? Math.min(allQuestsCompletedAt, expiresAt) : expiresAt

  // Still in active phase?
  if (now < claimPhaseStart) {
    return 'active'
  }

  // No claim window = skip directly to expired
  if (claimWindowMinutes <= 0) {
    return 'expired'
  }

  // Calculate claim deadline
  const claimDeadline = claimPhaseStart + claimWindowMinutes * 60 * 1000

  // In claim phase?
  if (now <= claimDeadline) {
    return 'claim'
  }

  // Past all deadlines
  return 'expired'
}

/**
 * Gets the appropriate timer target timestamp based on current phase.
 *
 * - Active phase: Shows countdown to expiresAt
 * - Claim phase: Shows countdown to claim deadline
 * - Expired phase: Returns 0 (no timer needed)
 *
 * @param expiresAt - Original completion deadline
 * @param allQuestsCompletedAt - When all quests finished (0 if not yet)
 * @param claimWindowMinutes - Grace period duration in minutes
 * @param phase - Current phase
 * @returns Timer target timestamp
 */
export function getTimerTarget(
  expiresAt: number,
  allQuestsCompletedAt: number,
  claimWindowMinutes: number,
  phase: QuestlinePhase,
): number {
  if (phase === 'active') {
    return expiresAt
  }

  if (phase === 'claim') {
    const claimPhaseStart = allQuestsCompletedAt > 0 ? Math.min(allQuestsCompletedAt, expiresAt) : expiresAt
    return claimPhaseStart + claimWindowMinutes * 60 * 1000
  }

  // Expired - no timer needed
  return 0
}

/**
 * Gets the timer label text based on current phase.
 *
 * @param phase - Current phase
 * @returns Human-readable timer label
 */
export function getTimerLabel(phase: QuestlinePhase): string {
  switch (phase) {
    case 'active':
      return 'Time left'
    case 'claim':
      return 'Claim by'
    case 'expired':
      return 'Expired'
  }
}
