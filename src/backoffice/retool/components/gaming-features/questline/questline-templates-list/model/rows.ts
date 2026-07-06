import { asBoolean, asNullableString, asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { QuestlineTemplateRow } from '@/backoffice/retool/components/gaming-features/questline/questline-templates-list/model/types'

/** Coerce a raw row blob into a typed QuestlineTemplateRow or null. */
export function coerceQuestlineTemplateRow(raw: unknown): QuestlineTemplateRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    displayName: asString(r.displayName),
    questlineType: asString(r.questlineType),
    active: asBoolean(r.active),
    test: asBoolean(r.test),
    tags: asNullableStringArray(r.tags),
    availableFrom: asNullableString(r.availableFrom),
    availableTo: asNullableString(r.availableTo),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
