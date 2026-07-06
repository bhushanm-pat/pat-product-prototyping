import { asNumber, asString } from '@/backoffice/retool/shared/list'
import { asRecord } from '@/backoffice/retool/shared/retool'
import type { SelectOption } from '@/backoffice/retool/shared/ui'
import {
  PROMO_TYPE_LABELS,
  type AlbumPromoConfig,
  type AlbumPromoStatus,
  type AlbumPromoType,
} from '@/shared/gamification/albumPromos'

export const ALBUM_PROMO_TYPE_OPTIONS: readonly SelectOption[] = (
  Object.entries(PROMO_TYPE_LABELS) as [AlbumPromoType, string][]
).map(([value, label]) => ({ value, label }))

export const ALBUM_PROMO_STATUS_TONE: Record<AlbumPromoStatus, 'neutral' | 'warning' | 'success' | 'danger'> = {
  draft: 'warning',
  scheduled: 'neutral',
  live: 'success',
  ended: 'neutral',
}

export const ALBUM_PROMO_STATUS_LABEL: Record<AlbumPromoStatus, string> = {
  draft: 'Draft',
  scheduled: 'Scheduled',
  live: 'Live',
  ended: 'Ended',
}

/** Return true when a raw Retool value is a supported album promo type. */
export function isAlbumPromoType(value: unknown): value is AlbumPromoType {
  return value === 'pack-boom' || value === 'bonus-meter' || value === 'double-stars' || value === 'spotlight-set'
}

/** Coerce a Retool row/object payload into the album promo config shape. */
export function coerceAlbumPromoConfig(raw: unknown): AlbumPromoConfig | null {
  const r = asRecord(raw)
  const code = asString(r.code)
  if (code.length === 0 || !isAlbumPromoType(r.type)) return null
  return {
    code,
    type: r.type,
    name: asString(r.name),
    albumCode: asString(r.albumCode),
    setCode: r.setCode === undefined ? undefined : asString(r.setCode),
    param: asNumber(r.param),
    startsAt: asString(r.startsAt),
    endsAt: asString(r.endsAt),
    draft: r.draft === true,
    owner: asString(r.owner),
    modified_at: asString(r.modified_at),
  }
}
