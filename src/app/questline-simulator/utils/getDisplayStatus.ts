/**
 * Display Status Utilities
 *
 * Maps internal quest status to UI display status based on phase.
 */

import type { QuestStatus, QuestlinePhase, QuestDisplayStatus } from '../types'

/**
 * Maps internal quest status to display status based on phase.
 *
 * During claim phase:
 * - in_progress → 'missed' (can't continue, show frozen progress)
 * - unclaimed → 'unclaimed' (can still claim)
 *
 * During expired phase:
 * - in_progress → 'missed' (forfeited)
 * - unclaimed → 'missed' (forfeited - reward lost)
 *
 * @param status - Internal quest status
 * @param phase - Current questline phase
 * @returns Display status for UI
 */
export function getDisplayStatus(status: QuestStatus, phase: QuestlinePhase): QuestDisplayStatus {
  if (phase === 'active') {
    return status
  }

  if (phase === 'claim') {
    // Time's up for earning progress, but can still claim
    if (status === 'in_progress') {
      return 'missed'
    }
    return status
  }

  // Expired phase - all incomplete quests are forfeited
  if (status === 'in_progress' || status === 'unclaimed') {
    return 'missed'
  }
  return status
}

/**
 * Checks if a quest can be claimed based on status and phase.
 *
 * @param status - Quest status
 * @param phase - Current questline phase
 * @returns True if the quest can be claimed
 */
export function isQuestClaimable(status: QuestStatus, phase: QuestlinePhase): boolean {
  return status === 'unclaimed' && phase !== 'expired'
}
