import type { SelectOption } from '@/backoffice/retool/shared/ui'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'
import { getRewardAvatarOptions } from '@/shared/gamification/avatarCatalog'
import { getCardPackOptions } from '@/shared/gamification/cardCollections'
import { SHARED_AVATAR_FRAME_OPTIONS } from '@/shared/gamification/achievements'

/** Copy labels for the Rules section, varied by gamification system. */
export interface RulesSectionCopy {
  subtitle: string
  triggerLabel: string
  ruleLabel: string
  descriptionLabel: string
}

export const SYSTEM_OPTIONS: readonly SelectOption[] = [
  { value: 'Achievements', label: 'Achievements' },
  { value: 'Profile Identity', label: 'Profile Identity' },
  { value: 'Audio', label: 'Audio' },
  { value: 'Collections', label: 'Collections' },
]

export const ACHIEVEMENT_FAMILY_OPTIONS: readonly SelectOption[] = [
  { value: 'identity', label: 'Identity' },
  { value: 'collections', label: 'Collections' },
  { value: 'cosmetics', label: 'Cosmetics' },
  { value: 'events', label: 'Events' },
  { value: 'habits', label: 'Habits' },
  { value: 'session', label: 'Session' },
]

export const ACHIEVEMENT_TONE_OPTIONS: readonly SelectOption[] = [
  { value: 'primary', label: 'Primary' },
  { value: 'secondary', label: 'Secondary' },
  { value: 'success', label: 'Success' },
  { value: 'warning', label: 'Warning' },
]

export const ACHIEVEMENT_VISUAL_STYLE_OPTIONS: readonly SelectOption[] = [
  { value: 'emblem', label: 'Emblem' },
  { value: 'album', label: 'Album' },
  { value: 'cosmetic', label: 'Cosmetic' },
  { value: 'event', label: 'Event' },
  { value: 'ritual', label: 'Ritual' },
  { value: 'session', label: 'Session' },
]

export const PROGRESS_KIND_OPTIONS: readonly SelectOption[] = [
  { value: 'count', label: 'Count' },
  { value: 'ratio', label: 'Ratio' },
]

export const ACHIEVEMENT_RULE_OPTIONS: readonly SelectOption[] = [
  { value: 'nickname_set', label: 'Nickname saved' },
  { value: 'avatar_customized_or_frame', label: 'Avatar or frame set' },
  { value: 'pack_ready', label: 'Pack ready' },
  { value: 'collection_ratio', label: 'Collection ratio' },
  { value: 'unlocked_frame_count', label: 'Unlocked frame count' },
  { value: 'series_rank', label: 'Series rank' },
  { value: 'return_ticket', label: 'Return ticket' },
  { value: 'play_pace_unique_games', label: 'Play Pace games' },
  { value: 'lucky_drop_best_multiplier', label: 'Lucky Drop best multiplier' },
]

export const REWARD_TYPE_OPTIONS: readonly SelectOption[] = [
  { value: 'profile_badge', label: 'Profile badge' },
  { value: 'card_pack', label: 'Card pack' },
  { value: 'avatar_frame', label: 'Avatar frame' },
  { value: 'avatar', label: 'Avatar' },
]

const CARD_PACK_REWARD_CODE_OPTIONS: readonly SelectOption[] = getCardPackOptions()
const AVATAR_REWARD_CODE_OPTIONS: readonly SelectOption[] = getRewardAvatarOptions()
const AVATAR_FRAME_REWARD_CODE_OPTIONS: readonly SelectOption[] = SHARED_AVATAR_FRAME_OPTIONS

const DEFAULT_RULES_SECTION_COPY: RulesSectionCopy = {
  subtitle: 'Trigger source, operator-facing rule copy, and config notes.',
  triggerLabel: 'Trigger source',
  ruleLabel: 'Rule',
  descriptionLabel: 'Description',
}

const RULES_SECTION_COPY: Record<GamificationConfigListRow['system'], RulesSectionCopy> = {
  Achievements: DEFAULT_RULES_SECTION_COPY,
  'Profile Identity': {
    subtitle: 'Profile default source, unlock rule, and player-facing notes.',
    triggerLabel: 'Runtime source',
    ruleLabel: 'Identity rule',
    descriptionLabel: 'Profile note',
  },
  Audio: {
    subtitle: 'Sound asset, playback behavior, and operator-facing notes.',
    triggerLabel: 'Audio source',
    ruleLabel: 'Playback',
    descriptionLabel: 'Notes',
  },
  Collections: {
    subtitle: 'Collection entry point, routing rule, and economy notes.',
    triggerLabel: 'Entry / route',
    ruleLabel: 'Routing rule',
    descriptionLabel: 'Collection note',
  },
}

/** Reward-code options for the selected achievement reward type. */
export function rewardCodeOptionsFor(rewardType: GamificationConfigListRow['rewardType']): readonly SelectOption[] {
  if (rewardType === 'card_pack') return CARD_PACK_REWARD_CODE_OPTIONS
  if (rewardType === 'avatar_frame') return AVATAR_FRAME_REWARD_CODE_OPTIONS
  if (rewardType === 'avatar') return AVATAR_REWARD_CODE_OPTIONS
  return []
}

/** Rules-section copy for the selected gamification system. */
export function rulesSectionCopyFor(system: GamificationConfigListRow['system']): RulesSectionCopy {
  return RULES_SECTION_COPY[system] ?? DEFAULT_RULES_SECTION_COPY
}

/** Parse the optional achievement target field from its number input string. */
export function parseAchievementTarget(value: string): number | undefined {
  if (value.trim() === '') return undefined
  const target = Number(value)
  return Number.isFinite(target) ? target : undefined
}
