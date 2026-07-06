import { asBoolean, asNullableString, asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { XpVariantRow } from '@/backoffice/retool/components/gaming-features/loyalty/xp-variants-list/model/types'

/** Coerce a raw row blob into a typed XpVariantRow or null. */
export function coerceXpVariantRow(raw: unknown): XpVariantRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    displayName: asString(r.displayName),
    abbreviation: asString(r.abbreviation),
    active: asBoolean(r.active),
    iconUrlSm: asNullableString(r.iconUrlSm),
    iconUrlLg: asNullableString(r.iconUrlLg),
    xpExpirationDays: asNumber(r.xpExpirationDays),
    tags: asNullableStringArray(r.tags),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
