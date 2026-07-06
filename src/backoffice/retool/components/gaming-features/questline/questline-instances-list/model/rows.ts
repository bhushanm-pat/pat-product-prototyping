import { asNullableString, asNullableStringOrNumber, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { QuestlineInstanceRow } from '@/backoffice/retool/components/gaming-features/questline/questline-instances-list/model/types'

/** Coerce a raw row blob into a typed QuestlineInstanceRow or null. */
export function coerceQuestlineInstanceRow(raw: unknown): QuestlineInstanceRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.status !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    status: r.status,
    accountId: asNullableStringOrNumber(r.accountId),
    templateId: asNumber(r.templateId),
    templateCode: asString(r.templateCode),
    templateName: asString(r.templateName),
    templateType: asString(r.templateType),
    scheduledAt: asNullableString(r.scheduledAt),
    expiresAt: asNullableString(r.expiresAt),
    completedAt: asNullableString(r.completedAt),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
