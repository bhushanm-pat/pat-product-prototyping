import { asNullableString, asNullableStringOrNumber, asNumber, asString } from '@/backoffice/retool/shared/list'
import { readFallbackField } from '@/backoffice/retool/shared/retool'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { ChainOfferInstanceRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-instances-list/model/types'

/** Read an optional numeric row field from camelCase or prod snake_case. */
function readNullableNumber(row: Record<string, unknown>, camelKey: string, snakeKey: string): number | null {
  const value = readFallbackField(row, camelKey, snakeKey)
  return value === null || value === undefined ? null : asNumber(value)
}

/** Read an optional string row field from camelCase or prod snake_case. */
function readNullableString(row: Record<string, unknown>, camelKey: string, snakeKey: string): string | null {
  const value = readFallbackField(row, camelKey, snakeKey)
  return asNullableString(value)
}

/** Coerce a raw row blob into a typed ChainOfferInstanceRow or null. */
export function coerceChainOfferInstanceRow(raw: unknown): ChainOfferInstanceRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.status !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    status: r.status,
    accountId: asNumber(readFallbackField(r, 'accountId', 'account_id')),
    remoteId: readRemoteId(r),
    templateId: asNumber(readFallbackField(r, 'templateId', 'offer_chain_template_id')),
    templateName: asString(readFallbackField(r, 'templateName', 'template_name')),
    mapItemId: readNullableNumber(r, 'mapItemId', 'map_item_id'),
    availableFrom: readNullableString(r, 'availableFrom', 'available_from'),
    expiresAt: readNullableString(r, 'expiresAt', 'expires_at'),
    createdAt: asString(readFallbackField(r, 'createdAt', 'created_at')),
    modifiedAt: asString(readFallbackField(r, 'modifiedAt', 'modified_at')),
  }
}

/** Read the account remote id from camelCase or prod snake_case. */
function readRemoteId(row: Record<string, unknown>): string | null {
  const value = readFallbackField(row, 'remoteId', 'remote_id')
  return asNullableStringOrNumber(value)
}
