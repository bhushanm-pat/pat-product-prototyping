import { asNullableStringArray, asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { RandomRewardPrizeTableRow } from '@/backoffice/retool/components/gaming-features/random-reward/random-reward-prize-tables-list/model/types'

/** Coerce a raw row blob into a typed RandomRewardPrizeTableRow or null. */
export function coerceRandomRewardPrizeTableRow(raw: unknown): RandomRewardPrizeTableRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    tags: asNullableStringArray(r.tags),
    itemCount: asNumber(r.itemCount),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
