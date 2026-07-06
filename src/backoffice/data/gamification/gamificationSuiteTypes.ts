import type {
  AchievementFamily,
  AchievementProgressKind,
  AchievementReward,
  AchievementRuleKey,
  AchievementTone,
  AchievementVisualStyle,
} from '@/shared/gamification/achievements'

export type GamificationConfigStatus = 'active' | 'draft' | 'needs_asset'
export type GamificationConfigSystem = 'Achievements' | 'Profile Identity' | 'Audio' | 'Collections'

export interface GamificationConfigRow {
  id: string
  name: string
  system: GamificationConfigSystem
  status: GamificationConfigStatus
  owner: string
  triggerSource: string
  rewardOrOutput: string
  rule: string
  description: string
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
