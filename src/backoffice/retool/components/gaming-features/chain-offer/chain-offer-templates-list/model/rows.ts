import { asBoolean, asNullableString, asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { ChainOfferTemplateRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-templates-list/model/types'

/** Coerce a raw row blob into a typed ChainOfferTemplateRow or null. */
export function coerceChainOfferTemplateRow(raw: unknown): ChainOfferTemplateRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    displayName: asString(r.displayName),
    displayNameShort: asString(r.displayNameShort),
    isActive: asBoolean(r.isActive),
    isTest: asBoolean(r.isTest),
    isHidden: asBoolean(r.isHidden),
    isTimeLimited: asBoolean(r.isTimeLimited),
    mapTypeId: r.mapTypeId === null || r.mapTypeId === undefined ? null : asNumber(r.mapTypeId),
    mapTypeName: asNullableString(r.mapTypeName),
    mapTheme: asNullableString(r.mapTheme),
    steps: asNumber(r.steps),
    expiresAfterHours: asNumber(r.expiresAfterHours),
    expirationDurationMs: asNumber(r.expirationDurationMs),
    tags: asNullableStringArray(r.tags),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
