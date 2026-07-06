import { asBoolean, asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { RewardTemplateRow } from '@/backoffice/retool/components/gaming-features/rewards/reward-templates-list/model/types'

/** Coerce a raw row blob into a typed RewardTemplateRow or null. */
export function coerceRewardTemplateRow(raw: unknown): RewardTemplateRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    active: asBoolean(r.active),
    created_at: asString(r.created_at),
    modified_at: asString(r.modified_at),
    reward_types: asNullableStringArray(r.reward_types),
    rewards_count: asNumber(r.rewards_count),
  }
}
