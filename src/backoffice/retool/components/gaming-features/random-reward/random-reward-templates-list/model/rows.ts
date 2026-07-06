import {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNullableStringArray,
  asNumber,
  asNumberArray,
  asString,
} from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { RandomRewardTemplateRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-templates-list/model/types'

/** Coerce a raw row blob into a typed RandomRewardTemplateRow or null. */
export function coerceRandomRewardTemplateRow(raw: unknown): RandomRewardTemplateRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    active: asBoolean(r.active),
    test: asBoolean(r.test),
    available: asBoolean(r.available),
    brandId: asNullableNumber(r.brandId),
    miniGameTypeId: asNullableNumber(r.miniGameTypeId),
    miniGameThemeId: asNullableNumber(r.miniGameThemeId),
    brandMiniGameTypeId: asNullableNumber(r.brandMiniGameTypeId),
    prizeTableId: asNullableNumber(r.prizeTableId),
    prizeTableName: asNullableString(r.prizeTableName),
    miniGameTypeName: asNullableString(r.miniGameTypeName),
    miniGameThemeName: asNullableString(r.miniGameThemeName),
    expiresAfterHours: asNumber(r.expiresAfterHours),
    expirationDurationMs: asNumber(r.expirationDurationMs),
    tags: asNullableStringArray(r.tags),
    placementTypeIds: asNumberArray(r.placementTypeIds),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
