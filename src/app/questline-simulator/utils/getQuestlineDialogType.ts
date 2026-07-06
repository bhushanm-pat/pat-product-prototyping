import type { QuestlineConfig, VisualStyle } from '@/app/questline-simulator/types'

export type QuestlineDialogType = 'simpleQuest' | 'questline' | 'figmaQuest' | 'sequentialSlimQuest'

/**
 * Maps questline visual style and quest count to the selected-offer dialog type.
 *
 * @param visualStyle - Questline visual style from configuration.
 * @param questCount - Number of configured quests.
 * @returns Dialog type used by the selected-offer dialog host.
 */
export function getQuestlineDialogType(visualStyle: VisualStyle, questCount: number): QuestlineDialogType {
  if (visualStyle === 'figma') return 'figmaQuest'
  if (visualStyle === 'sequential_slim') return 'sequentialSlimQuest'
  if (questCount === 1) return 'simpleQuest'
  return 'questline'
}

/**
 * Maps a questline config object to the selected-offer dialog type.
 *
 * @param config - Questline config with visual style and quest list.
 * @returns Dialog type used by the selected-offer dialog host.
 */
export function getQuestlineConfigDialogType(
  config: Pick<QuestlineConfig, 'quests' | 'visualStyle'>,
): QuestlineDialogType {
  return getQuestlineDialogType(config.visualStyle, config.quests.length)
}
