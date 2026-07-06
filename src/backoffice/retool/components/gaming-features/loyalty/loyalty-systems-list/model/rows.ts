import { asBoolean, asNullableString, asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type {
  LoyaltySystemRow,
  LoyaltySystemsTagOption,
} from '@/backoffice/retool/components/gaming-features/loyalty/loyalty-systems-list/model/types'

/** Coerce a raw row blob into a typed LoyaltySystemRow or null. */
export function coerceLoyaltySystemRow(raw: unknown): LoyaltySystemRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    levelType: asString(r.levelType),
    active: asBoolean(r.active),
    testOnly: asBoolean(r.testOnly),
    locked: asBoolean(r.locked),
    variantId: r.variantId === null || r.variantId === undefined ? null : asNumber(r.variantId),
    variantName: asNullableString(r.variantName),
    levelsCount: asNumber(r.levelsCount),
    tags: asNullableStringArray(r.tags),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}

/** Coerce a raw tag-option row into a list filter option or null. */
export function coerceLoyaltySystemTagOption(raw: unknown): LoyaltySystemsTagOption | null {
  if (!isRecord(raw)) return null
  const r = raw
  const tag = asString(r.tag)
  if (tag.length === 0) return null
  return { value: tag, label: tag }
}
