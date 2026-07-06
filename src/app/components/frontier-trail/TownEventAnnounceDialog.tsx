/**
 * TownEventAnnounceDialog
 *
 * Marketing announce popup for live Town Events, shown once per promo code
 * per app session on MB lobby entry. Self-gated and fail-closed: renders
 * nothing off-brand, without an active album, with no live windows, or when
 * every live window was already announced. Defers its auto-open briefly and
 * yields to any dialog that is already open (deep-linked dialogs win the
 * entry moment); unannounced codes simply retry on the next lobby visit.
 *
 * Honesty contract: the countdown derives from the authored window (HC-8),
 * effect copy comes only from `getPromoEffectCopy` (authors cannot
 * overstate), and both Later and the backdrop close are first-class
 * dismissals that count as "seen" — no nag loop (HC-9).
 */

import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrandId } from '@/app/brands'
import { Button } from '@/app/components/ui/Button'
import { Modal } from '@/app/components/ui/Modal'
import { buildBrandedPath } from '@/app/config/routes'
import { isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { getAlbumFont, useLoadAlbumFont } from '@/app/pages/AlbumsPage/albumFontUtils'
import { useActiveAlbum } from '@/app/stores/albums/useAlbumStore'
import {
  albumCodeFromAlbumId,
  useAnnouncedCodes,
  usePromoSchedule,
  usePromoScheduleActions,
} from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { getLivePromos, getPromoEffectCopy, selectBannerPromo } from '@/shared/gamification/albumPromos'
import { useTimeoutRegistry } from '@/shared/hooks/useTimeoutRegistry'
import { EVENT_ART } from './eventArt'
import { formatRemaining, promoSetName } from './promoFormat'

/** Defer before auto-open so a deep-linked dialog can claim the entry moment. */
const ANNOUNCE_DELAY_MS = 650

/** Renders the once-per-session Town Event announce popup on the MB lobby. */
export function TownEventAnnounceDialog() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const album = useActiveAlbum()
  const supported = isFrontierTrailSupported(brandId)
  const promos = usePromoSchedule()
  const announced = useAnnouncedCodes()
  const { markAnnounced } = usePromoScheduleActions()
  const { nowMs } = useCurrentTime({ enabled: supported })
  const [openCodes, setOpenCodes] = useState<readonly string[] | null>(null)
  const { clearTimeouts: clearAnnounceTimer, scheduleTimeout: scheduleAnnounceTimer } = useTimeoutRegistry()

  useLoadAlbumFont(supported ? album : undefined)

  useEffect(() => {
    if (!supported || !album || openCodes !== null) return
    const live = getLivePromos(promos, albumCodeFromAlbumId(album.id), Date.now())
    const fresh = live.filter((promo) => !announced.includes(promo.code))
    if (fresh.length === 0) return
    clearAnnounceTimer()
    scheduleAnnounceTimer(() => {
      // Another dialog (deep-link, drawer) owns the moment — skip this visit;
      // the codes stay unannounced and retry on the next lobby mount. The MB
      // drawer keeps a closed role="dialog" in the DOM, so hidden ones are
      // not counted.
      if (document.querySelector('[role="dialog"]:not([aria-hidden="true"])') !== null) return
      setOpenCodes(live.map((promo) => promo.code))
    }, ANNOUNCE_DELAY_MS)
    return () => {
      clearAnnounceTimer()
    }
  }, [supported, album, promos, announced, openCodes, clearAnnounceTimer, scheduleAnnounceTimer])

  if (!supported || !album || openCodes === null) return null

  const albumCode = albumCodeFromAlbumId(album.id)
  const live = getLivePromos(promos, albumCode, nowMs)
  const banner = selectBannerPromo(live)
  if (!banner) return null

  const others = live.filter((promo) => promo !== banner)
  const font = getAlbumFont(album)

  const dismiss = () => {
    markAnnounced(openCodes)
    setOpenCodes(null)
  }

  const goToJournal = () => {
    dismiss()
    void navigate(buildBrandedPath('/albums', brandId))
  }

  return (
    <Modal isOpen onClose={dismiss} size='sm' showCloseButton closeOnBackdropClick>
      <Modal.Content className='town-announce' data-testid='town-event-announce'>
        <div className='town-announce__hero'>
          <img className='town-announce__art' src={EVENT_ART[banner.type]} alt='' draggable={false} />
          <span className='town-announce__scrim' aria-hidden='true' />
          <span className='town-announce__eyebrow'>Town Event · Live now</span>
          <h2 className='town-announce__name' style={{ fontFamily: font }}>
            {banner.name}
          </h2>
        </div>

        <div className='town-announce__body'>
          <p className='town-announce__copy'>{getPromoEffectCopy(banner, promoSetName(banner))}</p>
          <p className='town-announce__countdown' data-testid='town-event-announce-countdown'>
            Ends in {formatRemaining(Date.parse(banner.endsAt), nowMs)}
          </p>
          {others.length > 0 && (
            <p className='town-announce__others'>Also on: {others.map((promo) => promo.name).join(' · ')}</p>
          )}
        </div>

        <div className='town-announce__actions'>
          <Button variant='cta' fullWidth data-testid='town-event-announce-cta' onClick={goToJournal}>
            Open Trail Journal
          </Button>
          <Button variant='ghost' fullWidth data-testid='town-event-announce-later' onClick={dismiss}>
            Later
          </Button>
        </div>
      </Modal.Content>
    </Modal>
  )
}
