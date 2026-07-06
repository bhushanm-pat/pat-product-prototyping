import { asString } from '@/backoffice/retool/shared/list'
import { asRecord, readNullableNumber } from '@/backoffice/retool/shared/retool'
import {
  isAchievementFamily,
  isAchievementProgressKind,
  isAchievementRewardType,
  isAchievementRuleKey,
  isAchievementTone,
  isAchievementVisualStyle,
  isGamificationConfigStatus,
  isGamificationConfigSystem,
} from '@/backoffice/retool/components/gaming-features/gamification/shared/gamificationConfigUi'
import type { GamificationConfigListRow } from '@/backoffice/retool/components/gaming-features/gamification/gamification-configs-list/model/types'

function asOptionalNumber(value: unknown): number | undefined {
  return readNullableNumber(value) ?? undefined
}

/** Coerce a Retool gamification-config object into the shared list/editor row shape. */
export function coerceGamificationConfigRow(raw: unknown): GamificationConfigListRow | null {
  const r = asRecord(raw)
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asString(r.id) || r.code,
    code: r.code,
    name: r.name,
    system: isGamificationConfigSystem(r.system) ? r.system : 'Achievements',
    status: isGamificationConfigStatus(r.status) ? r.status : 'draft',
    owner: asString(r.owner),
    triggerSource: asString(r.triggerSource),
    rewardOrOutput: asString(r.rewardOrOutput),
    rule: asString(r.rule),
    description: asString(r.description),
    modified_at: asString(r.modified_at),
    achievementFamily: isAchievementFamily(r.achievementFamily) ? r.achievementFamily : undefined,
    achievementTone: isAchievementTone(r.achievementTone) ? r.achievementTone : undefined,
    achievementVisualStyle: isAchievementVisualStyle(r.achievementVisualStyle) ? r.achievementVisualStyle : undefined,
    progressKind: isAchievementProgressKind(r.progressKind) ? r.progressKind : undefined,
    target: asOptionalNumber(r.target),
    ruleKey: isAchievementRuleKey(r.ruleKey) ? r.ruleKey : undefined,
    tierSummary: asString(r.tierSummary),
    rewardType: isAchievementRewardType(r.rewardType) ? r.rewardType : undefined,
    rewardCode: asString(r.rewardCode),
  }
}
