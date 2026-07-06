/**
 * Configuration Validator
 *
 * Validates questline configuration before starting a simulation.
 */

import type { QuestlineConfig, ValidationResult } from '../types'
import {
  MIN_QUESTS,
  MAX_QUESTS,
  MAX_QUESTS_FIGMA,
  MAX_SEQUENTIAL_SLIM_REWARDS_PER_QUEST,
  DURATION_OPTIONS,
} from '../constants'
import { countEnabledRewards, hasEnabledReward, isPositiveFiniteNumber } from '@/app/simulator-shared'

function validateQuestRewards(config: QuestlineConfig, errors: string[]): void {
  if (config.quests.length <= 1) return

  config.quests.forEach((quest, index) => {
    if (!hasEnabledReward(quest.rewards)) {
      errors.push(`Quest ${String(index + 1)} must have at least one reward type`)
    }
  })
}

function validateQuestTargets(config: QuestlineConfig, errors: string[]): void {
  config.quests.forEach((quest, index) => {
    if (!isPositiveFiniteNumber(quest.target)) {
      errors.push(`Quest ${String(index + 1)} target must be greater than 0`)
    }
  })
}

function validateSequentialSlim(config: QuestlineConfig, errors: string[]): void {
  if (config.visualStyle !== 'sequential_slim') return

  if (config.quests.length < 2) {
    errors.push('Sequential Slim questlines require at least 2 quests')
  }

  const initialUnlockedCount = config.initialUnlockedCount ?? 1
  if (
    !isPositiveFiniteNumber(initialUnlockedCount) ||
    initialUnlockedCount < 1 ||
    initialUnlockedCount > Math.max(config.quests.length, 1)
  ) {
    errors.push('Initial unlocked count must be between 1 and the quest count')
  }

  config.quests.forEach((quest, index) => {
    const rewardCount = countEnabledRewards(quest.rewards)
    if (rewardCount > MAX_SEQUENTIAL_SLIM_REWARDS_PER_QUEST) {
      errors.push(
        `Sequential Slim Quest items cannot have more than ${String(
          MAX_SEQUENTIAL_SLIM_REWARDS_PER_QUEST,
        )} rewards. Quest #${String(index + 1)} has ${String(rewardCount)}.`,
      )
    }
  })
}

/**
 * Validates a questline configuration.
 *
 * Validation rules:
 * - At least 1 quest required
 * - Maximum 10 quests allowed (4 for Figma style)
 * - Duration must be one of: 5, 15, 30, 60 minutes
 * - Bonus reward must have at least one type selected
 * - For questlines (2+ quests), each quest must have at least one reward type
 *
 * @param config - Questline configuration to validate
 * @returns Validation result with success flag and error messages
 *
 * @example
 * ```ts
 * const result = validateConfig(config)
 * if (!result.success) {
 *   console.log('Errors:', result.errors)
 * }
 * ```
 */
export function validateConfig(config: QuestlineConfig): ValidationResult {
  const errors: string[] = []

  // Quest count validation
  if (config.quests.length < MIN_QUESTS) {
    errors.push('At least one quest is required')
  }

  // Figma style has a stricter limit (theme only has 4 quest icons)
  const maxQuests = config.visualStyle === 'figma' ? MAX_QUESTS_FIGMA : MAX_QUESTS
  if (config.quests.length > maxQuests) {
    errors.push(
      `Maximum ${String(maxQuests)} quests allowed${config.visualStyle === 'figma' ? ' for Figma style' : ''}`,
    )
  }

  // Duration validation
  if (!DURATION_OPTIONS.includes(config.durationMinutes as (typeof DURATION_OPTIONS)[number])) {
    errors.push(`Duration must be one of: ${DURATION_OPTIONS.join(', ')} minutes`)
  }

  // Bonus reward validation
  if (!hasEnabledReward(config.bonusReward)) {
    errors.push('Bonus reward must have at least one type selected')
  }

  validateQuestRewards(config, errors)
  validateQuestTargets(config, errors)
  validateSequentialSlim(config, errors)

  return {
    success: errors.length === 0,
    errors,
  }
}

/**
 * Checks if a configuration is for a simple quest (1 quest only).
 *
 * @param config - Questline configuration
 * @returns True if this is a simple quest
 */
export function isSimpleQuest(config: QuestlineConfig): boolean {
  return config.quests.length === 1
}
