import {
  asBoolean,
  asNullableNumber,
  asNullableString,
  asNullableStringArray,
  asNumber,
  asPriceString,
  asString,
} from '@/backoffice/retool/shared/list'
import { isRecord, toPositiveInteger } from '@/backoffice/retool/shared/retool'
import type { JackpotPreferenceRow } from '@/backoffice/retool/components/gaming-features/jackpot/jackpot-preferences-list/model/types'

/** Coerce a raw row blob into a typed JackpotPreferenceRow or null. */
export function coerceJackpotPreferenceRow(raw: unknown): JackpotPreferenceRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  const id = toPositiveInteger(r.id)
  if (id === null) return null
  const currency = asString(r.currency)
  if (currency !== 'GC' && currency !== 'SC') return null
  return {
    id,
    optional: asBoolean(r.optional),
    duration: asNumber(r.duration),
    version: asNumber(r.version),
    createdAt: asString(r.created_at ?? r.createdAt),
    modifiedAt: asString(r.modified_at ?? r.modifiedAt),
    chance: asNullableString(r.chance),
    minContribution: asPriceString(r.min_contribution ?? r.minContribution),
    maxContribution: asNullableString(r.max_contribution ?? r.maxContribution),
    currency,
    enabled: asBoolean(r.enabled),
    oldLogic: asBoolean(r.old_logic ?? r.oldLogic),
    tags: asNullableStringArray(r.tags),
    suppliers: asNullableStringArray(r.suppliers),
    minMultiplier: asNullableString(r.min_multiplier ?? r.minMultiplier),
    maxMultiplier: asNullableString(r.max_multiplier ?? r.maxMultiplier),
    title: asNullableString(r.title),
    name: asNullableString(r.name),
    rank: asNullableNumber(r.rank),
    type: asNullableString(r.type),
    gamePreviewTag: asNullableString(r.game_preview_tag ?? r.gamePreviewTag),
    promotionUrl: asNullableString(r.promotion_url ?? r.promotionUrl),
    count: asNumber(r.count),
    stringAgg: asNullableString(r.string_agg ?? r.stringAgg),
    boolOr:
      r.bool_or === null || r.bool_or === undefined
        ? r.boolOr === null || r.boolOr === undefined
          ? null
          : asBoolean(r.boolOr)
        : asBoolean(r.bool_or),
  }
}
