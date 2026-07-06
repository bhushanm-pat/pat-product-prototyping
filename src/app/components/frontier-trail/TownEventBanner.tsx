/**
 * TownEventBanner
 *
 * Compact live-event banner for the Trail Journal plus one combined events
 * line (other live events + the next upcoming one). The banner shows the
 * highest-priority live promo window with its art, generated effect copy,
 * and an honest countdown derived from the authored window. Renders nothing
 * when no window is live or scheduled for the active album — the journal
 * stays byte-identical to its baseline.
 */

import { m } from 'motion/react'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { getAlbumFont } from '@/app/pages/AlbumsPage/albumFontUtils'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import {
  getLivePromos,
  getPromoEffectCopy,
  getUpcomingPromos,
  selectBannerPromo,
} from '@/shared/gamification/albumPromos'
import { EVENT_ART } from './eventArt'
import { formatRemaining, formatStart, promoSetName } from './promoFormat'

/** Renders the Trail Journal's live Town Event banner and combined events line. */
export function TownEventBanner() {
  const album = useActiveAlbum()
  const promos = usePromoSchedule()
  const { nowMs } = useCurrentTime()

  if (!album) return null
  // A closed journal advertises nothing (S7) — the season is over.
  if (nowMs >= Date.parse(album.endDate)) return null

  const albumCode = albumCodeFromAlbumId(album.id)
  const live = getLivePromos(promos, albumCode, nowMs)
  const upcoming = getUpcomingPromos(promos, albumCode, nowMs)
  const banner = selectBannerPromo(live)

  if (!banner && upcoming.length === 0) return null

  const font = getAlbumFont(album)
  const lineParts: string[] = []
  for (const promo of live) {
    if (promo === banner) continue
    lineParts.push(`${promo.name} · ends in ${formatRemaining(Date.parse(promo.endsAt), nowMs)}`)
  }
  const nextUp = upcoming[0]
  if (nextUp) {
    lineParts.push(`${nextUp.name} starts ${formatStart(Date.parse(nextUp.startsAt), nowMs)}`)
  }

  return (
    <div className='town-events'>
      {banner && (
        <m.div
          className='town-events__banner'
          data-testid='town-event-banner'
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <img className='town-events__art' src={EVENT_ART[banner.type]} alt='' draggable={false} />
          <span className='town-events__scrim' aria-hidden='true' />
          <span className='town-events__text'>
            <span className='town-events__name' style={{ fontFamily: font }}>
              {banner.name}
            </span>
            <span className='town-events__copy'>{getPromoEffectCopy(banner, promoSetName(banner))}</span>
          </span>
          <span className='town-events__countdown' data-testid='town-event-countdown'>
            Ends in {formatRemaining(Date.parse(banner.endsAt), nowMs)}
          </span>
        </m.div>
      )}

      {lineParts.length > 0 && (
        <p className='town-events__line' data-testid='town-event-line'>
          {lineParts.join(' — ')}
        </p>
      )}
    </div>
  )
}
