/**
 * SeasonRecapCard — the once-only season sendoff over the closed journal.
 *
 * Peak-end beat: facts from the player's own settled season (artifacts,
 * sets, what auto-credited, what the vault banked, what expired as
 * disclosed) plus the next-season line. Interactive dialog: Done and Escape
 * both dismiss permanently. Everything shown was already settled before
 * this mounts — the card reports, it never decides (HC-9).
 */

import { m } from 'motion/react'
import { useEffect } from 'react'
import { Button } from '@/app/components/ui/Button'
import { getNextSeasonConfig } from '@/app/data/prototypes/frontierTrail'
import type { SeasonRecap } from '@/app/stores/albums/albumSeasonActions'
import { useAlbumStore } from '@/app/stores/albums/useAlbumStore'

interface SeasonRecapCardProps {
  recap: SeasonRecap
}

/** Formats an ISO date as a short opener line date ("Aug 1"), timezone-stable. */
function formatOpensOn(isoDate: string): string {
  return new Date(`${isoDate}T00:00:00Z`).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  })
}

/** Renders the once-only season recap over the closed journal. */
export function SeasonRecapCard({ recap }: SeasonRecapCardProps) {
  const nextSeason = getNextSeasonConfig(recap.albumId)
  const dismiss = () => {
    useAlbumStore.getState().markRecapSeen(recap.albumId)
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') useAlbumStore.getState().markRecapSeen(recap.albumId)
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
    }
  }, [recap.albumId])

  return (
    <div className='season-recap__backdrop'>
      <m.section
        className='season-recap'
        data-testid='season-recap'
        role='dialog'
        aria-modal='true'
        aria-labelledby='season-recap-title'
        initial={{ opacity: 0, y: 18, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 300, damping: 26 }}
      >
        <p className='season-recap__eyebrow'>{recap.albumName} — season closed</p>
        <h2 className='season-recap__title' id='season-recap-title'>
          Your trail, settled
        </h2>

        <ul className='season-recap__stats'>
          <li className='season-recap__stat'>
            <span className='season-recap__stat-value'>
              {recap.owned}/{recap.total}
            </span>
            <span className='season-recap__stat-label'>artifacts collected</span>
          </li>
          <li className='season-recap__stat'>
            <span className='season-recap__stat-value'>
              {recap.setsCompleted}/{recap.setsTotal}
            </span>
            <span className='season-recap__stat-label'>sets completed</span>
          </li>
        </ul>

        {recap.autoCredited && (
          <p className='season-recap__line season-recap__line--credit' data-testid='season-recap-credited'>
            Your completed album rewards were credited automatically.
          </p>
        )}
        {recap.bankedPacks > 0 && (
          <p className='season-recap__line' data-testid='season-recap-vault'>
            Trail Vault: {recap.starsConverted}★ banked {recap.bankedPacks}{' '}
            {recap.bankedPacks === 1 ? 'Trail Pack' : 'Trail Packs'} for next season
            {recap.starsExpired > 0 ? ` · ${String(recap.starsExpired)}★ expired` : ''}
          </p>
        )}
        {recap.bankedPacks === 0 && recap.starsExpired > 0 && (
          <p className='season-recap__line'>{recap.starsExpired}★ expired with the season.</p>
        )}

        {nextSeason ? (
          <div className='season-recap__next-tease' data-testid='season-recap-next'>
            <img className='season-recap__next-art' src={nextSeason.bannerImage} alt='' />
            <div className='season-recap__next-copy'>
              <p className='season-recap__next-kicker'>
                Season {nextSeason.season} opens {formatOpensOn(nextSeason.startDate)}
              </p>
              <p className='season-recap__line season-recap__line--next'>
                {nextSeason.teaser ?? 'A new trail opens.'} Your journal stays yours.
              </p>
            </div>
          </div>
        ) : (
          <p className='season-recap__line season-recap__line--next'>
            Your journal stays yours. A new trail opens next season.
          </p>
        )}

        <Button variant='cta' fullWidth data-testid='season-recap-done' onClick={dismiss}>
          Done
        </Button>
      </m.section>
    </div>
  )
}
