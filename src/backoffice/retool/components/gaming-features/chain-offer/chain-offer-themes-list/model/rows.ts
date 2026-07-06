import { asNumber, asString } from '@/backoffice/retool/shared/list'
import { isRecord } from '@/backoffice/retool/shared/retool'
import type { ChainOfferThemeRow } from '@/backoffice/retool/components/gaming-features/chain-offer/chain-offer-themes-list/model/types'

/** Coerce a raw row blob into a typed ChainOfferThemeRow or null. */
export function coerceChainOfferThemeRow(raw: unknown): ChainOfferThemeRow | null {
  if (!isRecord(raw)) return null
  const r = raw
  if (typeof r.code !== 'string' || typeof r.name !== 'string') return null
  return {
    id: asNumber(r.id),
    code: r.code,
    name: r.name,
    offersCount: asNumber(r.offersCount),
    createdAt: asString(r.createdAt),
    modifiedAt: asString(r.modifiedAt),
  }
}
