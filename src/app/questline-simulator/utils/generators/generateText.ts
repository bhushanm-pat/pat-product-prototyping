/**
 * Quest Text Generators
 *
 * Generates quest titles, descriptions, and progress labels.
 * These are template-based and deterministic (no randomness).
 */

import type { ProgressEvent } from '@/app/questline-simulator/types'
import { QUEST_TITLE_TEMPLATES, QUEST_DESCRIPTION_TEMPLATES, PROGRESS_UNITS } from '@/app/questline-simulator/constants'

/**
 * Generates a quest title based on progress event type and quest index.
 *
 * @param progressEvent - The type of progress event
 * @param questIndex - Zero-based quest index (for numbering)
 * @returns Quest title string
 *
 * @example
 * ```ts
 * generateQuestTitle('PLAY', 0) // "Quest 1: Spin Master"
 * generateQuestTitle('WAGER', 2) // "Quest 3: High Roller"
 * ```
 */
export function generateQuestTitle(progressEvent: ProgressEvent, questIndex: number): string {
  const baseTitle = QUEST_TITLE_TEMPLATES[progressEvent]
  return `Quest ${String(questIndex + 1)}: ${baseTitle}`
}

/**
 * Generates a quest description based on progress event type and target.
 *
 * @param progressEvent - The type of progress event
 * @param target - The target value to reach
 * @returns Quest description string
 *
 * @example
 * ```ts
 * generateQuestDescription('PLAY', 50) // "Spin 50 times on any slot game"
 * generateQuestDescription('WAGER', 1000) // "Wager 1000 SC on any slot game"
 * ```
 */
export function generateQuestDescription(progressEvent: ProgressEvent, target: number): string {
  const template = QUEST_DESCRIPTION_TEMPLATES[progressEvent]
  return template.replace('{target}', String(target))
}

/**
 * Generates a human-readable progress label.
 *
 * @param current - Current progress value
 * @param target - Target progress value
 * @param progressEvent - The type of progress event (for unit)
 * @returns Progress label string
 *
 * @example
 * ```ts
 * generateProgressLabel(23, 50, 'PLAY') // "23/50 spins"
 * generateProgressLabel(500, 1000, 'WAGER') // "500/1000 SC"
 * ```
 */
export function generateProgressLabel(current: number, target: number, progressEvent: ProgressEvent): string {
  const unit = PROGRESS_UNITS[progressEvent]
  return `${String(Math.floor(current))}/${String(target)} ${unit}`
}
