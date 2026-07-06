/**
 * TownEventsPromoSection
 *
 * "Town Events" block for the MB promotions page: every live window (with an
 * honest countdown) and every scheduled one (with its start day), each row
 * routing into the Trail Journal. Fail-closed: renders nothing off-brand,
 * without an active album, or when no window is live or scheduled — the
 * promotions page stays byte-identical to its baseline.
 */

import { useNavigate } from 'react-router-dom'
import { useBrandId } from '@/app/brands'
import { buildBrandedPath } from '@/app/config/routes'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import {
  getLivePromos,
  getPromoEffectCopy,
  getUpcomingPromos,
  type AlbumPromoConfig,
} from '@/shared/gamification/albumPromos'
import { EVENT_ART } from './eventArt'
import { formatRemaining, formatStart, promoSetName } from './promoFormat'

interface EventRowProps {
  promo: AlbumPromoConfig
  statusLabel: string
  isLive: boolean
  onOpen: () => void
}

function EventRow({ promo, statusLabel, isLive, onOpen }: EventRowProps) {
  return (
    <li>
      <button
        type='button'
        className='town-promos__row'
        data-testid='town-promos-row'
        data-live={isLive ? 'true' : 'false'}
        onClick={onOpen}
      >
        <img className='town-promos__art' src={EVENT_ART[promo.type]} alt='' draggable={false} />
        <span className='town-promos__text'>
          <span className='town-promos__name'>{promo.name}</span>
          <span className='town-promos__copy'>{getPromoEffectCopy(promo, promoSetName(promo))}</span>
        </span>
        <span className={`town-promos__status${isLive ? ' town-promos__status--live' : ''}`}>{statusLabel}</span>
      </button>
    </li>
  )
}

/** Renders the Town Events section of the MB promotions page. */
export function TownEventsPromoSection() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const album = useActiveAlbum()
  const supported = isFrontierTrailSupported(brandId)
  const promos = usePromoSchedule()
  const { nowMs } = useCurrentTime({ enabled: supported })

  if (!supported || !album) return null

  const albumCode = albumCodeFromAlbumId(album.id)
  const live = getLivePromos(promos, albumCode, nowMs)
  const upcoming = getUpcomingPromos(promos, albumCode, nowMs)
  if (live.length === 0 && upcoming.length === 0) return null

  const openJournal = () => {
    void navigate(buildBrandedPath('/albums', brandId))
  }

  return (
    <section className='town-promos' aria-label='Town Events' data-testid='town-promos-section'>
      <h2 className='mb-promotions-page__section-title'>Town Events</h2>
      <p className='town-promos__subtitle'>Limited-time boosts on the Frontier Trail Journal</p>
      <ul className='town-promos__list'>
        {live.map((promo) => (
          <EventRow
            key={promo.code}
            promo={promo}
            isLive
            statusLabel={`Live · ends in ${formatRemaining(Date.parse(promo.endsAt), nowMs)}`}
            onOpen={openJournal}
          />
        ))}
        {upcoming.map((promo) => (
          <EventRow
            key={promo.code}
            promo={promo}
            isLive={false}
            statusLabel={`Starts ${formatStart(Date.parse(promo.startsAt), nowMs)}`}
            onOpen={openJournal}
          />
        ))}
      </ul>
    </section>
  )
}
