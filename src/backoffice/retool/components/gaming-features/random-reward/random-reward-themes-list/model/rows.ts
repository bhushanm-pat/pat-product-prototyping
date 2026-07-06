import { asBoolean, asNullableString, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { RandomRewardThemeRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-themes-list/model/types'

/** Coerce a raw row blob into a typed RandomRewardThemeRow or null. */
export function coerceRandomRewardThemeRow(raw: unknown): RandomRewardThemeRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    featureKey: asString(r.featureKey),
    miniGameTypeFeatureKey: asNullableString(r.miniGameTypeFeatureKey),
    hasFigmaWheel: asBoolean(r.hasFigmaWheel),
    hasDetailsJson: asBoolean(r.hasDetailsJson),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
