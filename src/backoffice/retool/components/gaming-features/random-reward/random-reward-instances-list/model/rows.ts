import { asNullableString, asNullableStringOrNumber, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { RandomRewardInstanceRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-instances-list/model/types'

/** Coerce a raw row blob into a typed RandomRewardInstanceRow or null. */
export function coerceRandomRewardInstanceRow(raw: unknown): RandomRewardInstanceRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.status !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    status: r.status,
    accountId: asNumber(r.accountId),
    remoteId: asNullableStringOrNumber(r.remoteId),
    templateId: asNumber(r.templateId),
    templateName: asString(r.templateName),
    expiresAt: asNullableString(r.expiresAt),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
