import type {
  GamificationConfigStatus as ConfigStatus,
  GamificationConfigSystem as ConfigSystem,
} from '@/backoffice/data'
import type {
  AchievementFamily,
  AchievementProgressKind,
  AchievementReward,
  AchievementRuleKey,
  AchievementTone,
  AchievementVisualStyle,
} from '@/shared/gamification/achievements'

export type GamificationConfigStatus = ConfigStatus

/**
 * Row shape consumed by the Retool-backed Gamification Suite lists.
 */
export interface GamificationConfigListRow {
  id: string
  code: string
  name: string
  system: ConfigSystem
  status: ConfigStatus
  owner: string
  triggerSource: string
  rewardOrOutput: string
  rule: string
  description: string
  modified_at: string
  achievementFamily?: AchievementFamily
  achievementTone?: AchievementTone
  achievementVisualStyle?: AchievementVisualStyle
  progressKind?: AchievementProgressKind
  target?: number
  ruleKey?: AchievementRuleKey
  tierSummary?: string
  rewardType?: AchievementReward['type']
  rewardCode?: string
}

/** Filter shape for all Gamification Suite config lists. */
export interface GamificationConfigFilters {
  search: string
  status: '' | ConfigStatus
}
