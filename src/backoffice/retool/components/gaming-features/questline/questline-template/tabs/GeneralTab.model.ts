import {
  PROGRESS_DISPLAY_MODE_VALUES,
  START_TRIGGER_VALUES,
  type ProgressDisplayMode,
  type QuestlineType,
  type StartTrigger,
} from '@/backoffice/retool/components/gaming-features/questline/questline-template/model/types'
import { dedupeTags, normalizeTagText } from '@/backoffice/retool/shared/tags/tagText'
export { readNullableString as emptyToNull } from '@/backoffice/retool/shared/retool'

/** Questline types surfaced by prod's template editor. */
export const PROD_QUESTLINE_TYPES: readonly QuestlineType[] = [
  'SIMPLE_QUEST',
  'SIMPLE_LIST_WITH_BONUS',
  'SEQUENTIAL_QUEST',
  'SEQUENTIAL_SLIM_QUEST',
]

const QUESTLINE_TYPE_LABELS: Record<QuestlineType, string> = {
  SIMPLE_QUEST: 'Simple Quest (1 quest, 1 milestone)',
  MULTIREWARD_QUEST: 'Multi-Reward Quest',
  MULTIPLE_QUESTS: 'Multiple Quests',
  SIMPLE_LIST_WITH_BONUS: 'Simple List with Bonus',
  SEQUENTIAL_QUEST: 'Sequential Quest',
  SEQUENTIAL_SLIM_QUEST: 'Sequential (Slim — max 3 rewards/quest)',
}

const START_TRIGGER_LABELS: Record<StartTrigger, string> = {
  ASSIGNED: 'Assigned by admin',
  USER_MAKES_ANY_PROGRESS: 'Starts on any user progress',
}

const PROGRESS_DISPLAY_LABELS: Record<ProgressDisplayMode, string> = {
  PERCENTAGE: 'Percentage',
  ABSOLUTE: 'Absolute',
}

/** Normalize a questline tag using the prod-compatible tag alphabet. */
export function normalizeQuestlineTag(tag: string): string {
  return normalizeTagText(tag, { trim: true })
}

/** Deduplicate normalized questline tags while preserving first occurrence order. */
export function dedupeQuestlineTags(tags: readonly string[]): string[] {
  return dedupeTags(tags)
}

/** Select options for questline type. */
export const QUESTLINE_TYPE_OPTIONS = PROD_QUESTLINE_TYPES.map((value) => ({
  value,
  label: QUESTLINE_TYPE_LABELS[value],
}))

/** Select options for start trigger. */
export const START_TRIGGER_OPTIONS = START_TRIGGER_VALUES.map((value) => ({
  value,
  label: START_TRIGGER_LABELS[value],
}))

/** Select options for progress-display mode. */
export const PROGRESS_DISPLAY_OPTIONS = PROGRESS_DISPLAY_MODE_VALUES.map((value) => ({
  value,
  label: PROGRESS_DISPLAY_LABELS[value],
}))
