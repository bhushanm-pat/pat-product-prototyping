import type { SelectOption } from '@/backoffice/retool/shared/ui'
import { isOneOf } from '@/backoffice/retool/shared/retool'
import type {
  GamificationConfigStatus,
  GamificationConfigListRow,
} from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'
import type {
  AchievementFamily,
  AchievementProgressKind,
  AchievementReward,
  AchievementRuleKey,
  AchievementTone,
  AchievementVisualStyle,
} from '@/shared/gamification/achievements'

/** Shared status options for gamification-config list filters and editor fields. */
export const GAMIFICATION_CONFIG_STATUS_OPTIONS: readonly SelectOption[] = [
  { value: 'active', label: 'Active' },
  { value: 'draft', label: 'Draft' },
  { value: 'needs_asset', label: 'Needs asset' },
]

/** Labels used by gamification-config status badges. */
export const GAMIFICATION_CONFIG_STATUS_LABEL: Record<GamificationConfigStatus, string> = {
  active: 'Active',
  draft: 'Draft',
  needs_asset: 'Needs asset',
}

/** Badge tones used by gamification-config status columns. */
export const GAMIFICATION_CONFIG_STATUS_TONE: Record<GamificationConfigStatus, 'neutral' | 'warning' | 'success'> = {
  active: 'success',
  draft: 'neutral',
  needs_asset: 'warning',
}

/** Return true when a raw Retool value is a supported gamification-config status. */
export function isGamificationConfigStatus(value: unknown): value is GamificationConfigStatus {
  return value === 'active' || value === 'draft' || value === 'needs_asset'
}

/** Return true when a raw Retool value is a supported gamification-config system. */
export function isGamificationConfigSystem(value: unknown): value is GamificationConfigListRow['system'] {
  return value === 'Achievements' || value === 'Profile Identity' || value === 'Audio' || value === 'Collections'
}

/** Achievement families supported by the gamification config editor. */
export const ACHIEVEMENT_FAMILY_VALUES: readonly AchievementFamily[] = [
  'identity',
  'collections',
  'cosmetics',
  'events',
  'habits',
  'session',
]

/** Achievement visual tones supported by the gamification config editor. */
export const ACHIEVEMENT_TONE_VALUES: readonly AchievementTone[] = ['primary', 'secondary', 'success', 'warning']

/** Achievement visual styles supported by the gamification config editor. */
export const ACHIEVEMENT_VISUAL_STYLE_VALUES: readonly AchievementVisualStyle[] = [
  'emblem',
  'album',
  'cosmetic',
  'event',
  'ritual',
  'session',
]

/** Achievement progress-kind values supported by the gamification config editor. */
export const ACHIEVEMENT_PROGRESS_KIND_VALUES: readonly AchievementProgressKind[] = ['count', 'ratio']

/** Achievement reward types supported by the gamification config editor. */
export const ACHIEVEMENT_REWARD_TYPE_VALUES: readonly AchievementReward['type'][] = [
  'profile_badge',
  'card_pack',
  'avatar_frame',
  'avatar',
]

/** Achievement rule keys supported by the gamification config editor. */
export const ACHIEVEMENT_RULE_KEY_VALUES: readonly AchievementRuleKey[] = [
  'nickname_set',
  'avatar_customized_or_frame',
  'pack_ready',
  'collection_ratio',
  'unlocked_frame_count',
  'series_rank',
  'return_ticket',
  'play_pace_unique_games',
  'lucky_drop_best_multiplier',
]

/** Return true when a raw Retool value is a supported achievement family. */
export function isAchievementFamily(value: unknown): value is AchievementFamily {
  return isOneOf(value, ACHIEVEMENT_FAMILY_VALUES)
}

/** Return true when a raw Retool value is a supported achievement tone. */
export function isAchievementTone(value: unknown): value is AchievementTone {
  return isOneOf(value, ACHIEVEMENT_TONE_VALUES)
}

/** Return true when a raw Retool value is a supported achievement visual style. */
export function isAchievementVisualStyle(value: unknown): value is AchievementVisualStyle {
  return isOneOf(value, ACHIEVEMENT_VISUAL_STYLE_VALUES)
}

/** Return true when a raw Retool value is a supported achievement progress kind. */
export function isAchievementProgressKind(value: unknown): value is AchievementProgressKind {
  return isOneOf(value, ACHIEVEMENT_PROGRESS_KIND_VALUES)
}

/** Return true when a raw Retool value is a supported achievement reward type. */
export function isAchievementRewardType(value: unknown): value is AchievementReward['type'] {
  return isOneOf(value, ACHIEVEMENT_REWARD_TYPE_VALUES)
}

/** Return true when a raw Retool value is a supported achievement rule key. */
export function isAchievementRuleKey(value: unknown): value is AchievementRuleKey {
  return isOneOf(value, ACHIEVEMENT_RULE_KEY_VALUES)
}
