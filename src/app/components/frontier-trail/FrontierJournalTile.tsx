/**
 * FrontierJournalTile
 *
 * MegaBonanza lobby check-in card for the Frontier Trail album: banner art,
 * season countdown, artifact progress, pack-waiting badge with a direct
 * "Open pack" payoff, and a near-full meter hint that routes back into play.
 * Mounts in the lobby meta block (below the first two game rows). Hidden
 * off-brand; switches to an honest "Season ended" state past the end date.
 */

import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useBrandId } from '@/app/brands'
import { buildBrandedPath, buildGameRoute } from '@/app/config/routes'
import { TRAIL_METER_NEAR_FULL_REMAINING, isFrontierTrailSupported } from '@/app/data/prototypes/frontierTrail'
import { getPlayNowGameCode } from '@/app/data/prototypes/playNowGame'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { getAlbumFont, useLoadAlbumFont } from '@/app/pages/AlbumsPage/albumFontUtils'
import { getTimeLeft } from '@/app/pages/AlbumsPage/AlbumHelpers'
import { useActiveAlbum, useAlbumProgress } from '@/app/stores/albums/useAlbumStore'
import { useCardPackActions, useCardPackQueueCount } from '@/app/stores/cards/useCardPackStore'
import { albumCodeFromAlbumId, usePromoSchedule } from '@/app/stores/features/prototypes/usePromoScheduleStore'
import { useTrailMeterData } from '@/app/stores/features/prototypes/useTrailMeterStore'
import { getLivePromos, getUpcomingPromos, selectBannerPromo } from '@/shared/gamification/albumPromos'
import { formatStart } from './promoFormat'
import { useSeasonCloseout } from './useSeasonCloseout'

const ENDING_SOON_MS = 72 * 60 * 60 * 1000

/** Renders the Frontier Trail journal check-in tile for the MegaBonanza lobby. */
export function FrontierJournalTile() {
  const brandId = useBrandId()
  const navigate = useNavigate()
  const album = useActiveAlbum()
  const supported = isFrontierTrailSupported(brandId)
  const { nowMs } = useCurrentTime({ enabled: supported })
  const progress = useAlbumProgress(album?.id ?? '')
  const packCount = useCardPackQueueCount()
  const { openNextPack } = useCardPackActions()
  const { ticks, target, isCapped } = useTrailMeterData()
  const promos = usePromoSchedule()
  useSeasonCloseout()

  useLoadAlbumFont(supported ? album : undefined)
  const endMs = useMemo(() => (album ? new Date(album.endDate).getTime() : 0), [album])

  if (!supported || !album) return null

  const titleFont = getAlbumFont(album)
  const remainingMs = endMs - nowMs
  const seasonEnded = remainingMs <= 0
  const endingSoon = !seasonEnded && remainingMs <= ENDING_SOON_MS
  const meterRemaining = target - ticks
  const showMeterHint =
    !seasonEnded && packCount === 0 && !isCapped && meterRemaining <= TRAIL_METER_NEAR_FULL_REMAINING

  // Town Events eyebrow chip: live event wins; otherwise the next scheduled
  // one. Hidden entirely once the season has ended.
  const albumCode = albumCodeFromAlbumId(album.id)
  const liveEvent = selectBannerPromo(getLivePromos(promos, albumCode, nowMs))
  const nextEvent = getUpcomingPromos(promos, albumCode, nowMs)[0]
  const eventChip = seasonEnded
    ? null
    : liveEvent
      ? `· ${liveEvent.name} live`
      : nextEvent
        ? `· Event ${formatStart(Date.parse(nextEvent.startsAt), nowMs)}`
        : null

  const goToJournal = () => {
    void navigate(buildBrandedPath('/albums', brandId))
  }

  const handleOpenPack = (event: React.MouseEvent) => {
    event.stopPropagation()
    openNextPack()
  }

  const handleKeepPlaying = (event: React.MouseEvent) => {
    event.stopPropagation()
    const gameCode = getPlayNowGameCode(brandId)
    if (gameCode) void navigate(buildGameRoute(gameCode, brandId))
  }

  return (
    <section className='frontier-tile' data-testid='frontier-journal-tile' aria-label='Frontier Trail journal'>
      <button type='button' data-testid='frontier-journal-body' className='frontier-tile__body' onClick={goToJournal}>
        <span className='frontier-tile__scrim' aria-hidden='true' />

        <span className='frontier-tile__head'>
          <span className='frontier-tile__eyebrow'>
            Trail Journal
            {eventChip !== null && (
              <span className='frontier-tile__event-chip' data-testid='journal-tile-event-chip'>
                {eventChip}
              </span>
            )}
          </span>
          {seasonEnded ? (
            <span className='frontier-tile__timer frontier-tile__timer--ended'>Season ended</span>
          ) : (
            <span
              className={`frontier-tile__timer${endingSoon ? ' frontier-tile__timer--soon' : ''}`}
              data-testid='frontier-journal-timer'
            >
              Ends in {getTimeLeft(album.endDate, nowMs)}
            </span>
          )}
        </span>

        <span className='frontier-tile__title' style={{ fontFamily: titleFont }}>
          {album.name}
        </span>

        {seasonEnded ? (
          <span className='frontier-tile__hint'>The trail has closed. Your artifacts stay in the Journal.</span>
        ) : (
          <span className='frontier-tile__progress' aria-label='Album progress'>
            <span className='frontier-tile__progress-bar' aria-hidden='true'>
              <span
                className='frontier-tile__progress-fill'
                style={{
                  inlineSize: `${String(progress.totalCards > 0 ? Math.round((progress.totalOwned / progress.totalCards) * 100) : 0)}%`,
                }}
              />
            </span>
            <span className='frontier-tile__progress-text'>
              {progress.totalOwned}/{progress.totalCards} artifacts
            </span>
          </span>
        )}

        <span className='frontier-tile__actions'>
          {!seasonEnded && packCount > 0 && (
            <>
              <span className='frontier-tile__badge' data-testid='frontier-journal-pack-badge'>
                {packCount} {packCount === 1 ? 'pack' : 'packs'} ready
              </span>
              <span
                role='button'
                tabIndex={0}
                data-testid='journal-open-pack'
                className='frontier-tile__cta frontier-tile__cta--primary'
                onClick={handleOpenPack}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.stopPropagation()
                    openNextPack()
                  }
                }}
              >
                Open pack
              </span>
            </>
          )}

          {showMeterHint && (
            <>
              <span className='frontier-tile__hint' data-testid='frontier-journal-meter-hint'>
                {meterRemaining} {meterRemaining === 1 ? 'spin' : 'spins'} to your next pack
              </span>
              <span
                role='button'
                tabIndex={0}
                data-testid='frontier-journal-keep-playing'
                className='frontier-tile__cta'
                onClick={handleKeepPlaying}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.stopPropagation()
                    const gameCode = getPlayNowGameCode(brandId)
                    if (gameCode) void navigate(buildGameRoute(gameCode, brandId))
                  }
                }}
              >
                Keep playing
              </span>
            </>
          )}

          {(seasonEnded || (packCount === 0 && !showMeterHint)) && (
            <span className='frontier-tile__cta' data-testid='journal-cta'>
              {seasonEnded ? 'See your Journal' : 'Open Journal'}
            </span>
          )}
        </span>
      </button>
    </section>
  )
}
