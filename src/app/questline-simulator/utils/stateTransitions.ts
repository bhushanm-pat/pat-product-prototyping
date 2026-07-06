/**
 * State Transitions
 *
 * Pure functions for quest status state machine transitions.
 */

import type { QuestStatus, ActiveQuest } from '../types'

/**
 * Initializes quest statuses for a new questline.
 *
 * - Simple quest (1 quest): First quest is immediately `in_progress`
 * - Multi-quest (2+ quests): First N quests are `in_progress`, rest are `locked`
 *
 * @param questCount - Number of quests in the questline
 * @param initialUnlockedCount - Number of quests initially available
 * @returns Array of initial statuses
 *
 * @example
 * ```ts
 * initializeQuestStatuses(1) // ['in_progress']
 * initializeQuestStatuses(3) // ['in_progress', 'locked', 'locked']
 * initializeQuestStatuses(3, 2) // ['in_progress', 'in_progress', 'locked']
 * ```
 */
export function initializeQuestStatuses(questCount: number, initialUnlockedCount = 1): QuestStatus[] {
  if (questCount <= 0) return []

  const unlockedCount = Math.min(Math.max(1, Math.floor(initialUnlockedCount)), questCount)

  return Array.from({ length: questCount }, (_, index) => (index < unlockedCount ? 'in_progress' : 'locked'))
}

/**
 * Determines the next status for a quest based on completion.
 *
 * State machine:
 * - locked: stays locked (unlocked by previous quest claim)
 * - in_progress: becomes unclaimed when progress reaches 100%
 * - unclaimed: becomes completed when claimed
 * - completed: stays completed
 *
 * @param currentStatus - Current quest status
 * @param isComplete - Whether progress has reached 100%
 * @returns Next quest status
 */
export function getNextQuestStatus(currentStatus: QuestStatus, isComplete: boolean): QuestStatus {
  switch (currentStatus) {
    case 'locked':
      // Stays locked until explicitly unlocked
      return 'locked'
    case 'in_progress':
      // Becomes unclaimed when complete
      return isComplete ? 'unclaimed' : 'in_progress'
    case 'unclaimed':
      // Stays unclaimed until claimed (handled by store action)
      return 'unclaimed'
    case 'completed':
      // Terminal state
      return 'completed'
    default:
      return currentStatus
  }
}

/**
 * Determines if the next quest should be unlocked after claiming.
 *
 * @param quests - Array of all quests
 * @param claimedQuestIndex - Index of the quest that was just claimed
 * @returns True if next quest exists and should be unlocked
 */
export function shouldUnlockNextQuest(quests: ActiveQuest[], claimedQuestIndex: number): boolean {
  const nextIndex = claimedQuestIndex + 1

  // Check if next quest exists
  if (nextIndex >= quests.length) {
    return false
  }

  const nextQuest = quests[nextIndex]
  if (nextQuest === undefined) {
    return false
  }
  return nextQuest.status === 'locked'
}

/**
 * Checks if all quests in the questline are completed.
 *
 * @param quests - Array of all quests
 * @returns True if all quests have status 'completed'
 */
export function areAllQuestsCompleted(quests: ActiveQuest[]): boolean {
  return quests.every((quest) => quest.status === 'completed')
}

/**
 * Finds the index of the first in_progress quest.
 *
 * @param quests - Array of all quests
 * @returns Index of first in_progress quest, or null if none
 */
export function findActiveQuestIndex(quests: ActiveQuest[]): number | null {
  const index = quests.findIndex((quest) => quest.status === 'in_progress')
  return index >= 0 ? index : null
}
