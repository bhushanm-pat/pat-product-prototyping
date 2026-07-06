import { useBrandId } from '@/app/brands'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import {
  getLivePromos,
  getPromoEffectCopy,
  selectBannerPromo,
  type AlbumPromoConfig,
} from '@/shared/gamification/albumPromos'
import { formatRemaining, promoSetName } from './promoFormat'

export interface LiveTownEvent {
  promo: AlbumPromoConfig
  /** Generated single-source effect copy. */
  copy: string
  /** Honest countdown label derived from the authored window. */
  endsLabel: string
}

/**
 * Resolves the banner-priority live Town Event for the active album.
 * Fail-closed: null off-brand, without an album, or with no live window.
 *
 * @returns The live event with display strings, or null.
 */
export function useLiveTownEvent(): LiveTownEvent | null {
  const brandId = useBrandId()
  const album = useActiveAlbum()
  const supported = isFrontierTrailSupported(brandId)
  const promos = usePromoSchedule()
  const { nowMs } = useCurrentTime({ enabled: supported })

  if (!supported || !album) return null

  const albumCode = albumCodeFromAlbumId(album.id)
  const banner = selectBannerPromo(getLivePromos(promos, albumCode, nowMs))
  if (!banner) return null

  return {
    promo: banner,
    copy: getPromoEffectCopy(banner, promoSetName(banner)),
    endsLabel: `Ends in ${formatRemaining(Date.parse(banner.endsAt), nowMs)}`,
  }
}
