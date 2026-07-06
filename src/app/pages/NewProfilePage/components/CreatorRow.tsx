import { CreatorCard } from '@/app/components/lobby/CreatorsSwimlane/CreatorCard'
import { ProductTile } from '@/app/components/lobby/ProductTile'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { Link } from 'react-router-dom'
import { toCreatorStreamInfo } from './profileHelpers'
import type { CreatorEntry, MediaEntry } from './profileTypes'

/**
 * Horizontally scrollable row of game tiles for the profile page.
 *
 * @param props.title - Section heading text
 * @param props.entries - Game entries to display
 */
export function GamesRow({ title, entries }: { title: string; entries: ReadonlyArray<MediaEntry> }) {
  const { ref: dragScrollRef } = useDragScroll()

  if (entries.length === 0) {
    return (
      <section className='new-profile-section-card'>
        <div className='new-profile-section-header-row'>
          <h3 className='new-profile-section-title'>{title}</h3>
        </div>
        <p className='new-profile-empty-state'>No games yet.</p>
      </section>
    )
  }

  return (
    <section data-testid='profile-games-row' className='new-profile-section-card'>
      <div className='new-profile-section-header-row'>
        <h3 className='new-profile-section-title'>{title}</h3>
      </div>
      <div className='game-row__swimlane new-profile-games-swimlane'>
        <div ref={dragScrollRef} className='game-row__tiles new-profile-game-tiles'>
          {entries.map((entry) => (
            <ProductTile
              key={entry.code}
              code={entry.code}
              title={entry.title}
              supplierCode={entry.supplierCode}
              tags={entry.tags}
              styleVariant='default'
            />
          ))}
        </div>
      </div>
    </section>
  )
}

/**
 * Horizontally scrollable row of creator cards for the profile page.
 *
 * @param props.title - Section heading text
 * @param props.entries - Creator entries to display
 * @param props.showFollowAction - Whether to show the follow button on each card
 */
export function CreatorRow({
  title,
  entries,
  showFollowAction = false,
}: {
  title: string
  entries: ReadonlyArray<CreatorEntry>
  showFollowAction?: boolean
}) {
  const { ref: dragScrollRef } = useDragScroll()

  if (entries.length === 0) {
    return (
      <section className='new-profile-section-card'>
        <div className='new-profile-section-header-row'>
          <h3 className='new-profile-section-title'>{title}</h3>
        </div>
        <div className='new-profile-empty-state'>
          <p className='new-profile-empty-state__text'>You don&apos;t follow anybody yet.</p>
          <Link data-testid='creator-row-card-link' to='/' className='new-profile-empty-state__action'>
            View Creators
          </Link>
        </div>
      </section>
    )
  }

  return (
    <section data-testid='profile-creators-row' className='new-profile-section-card'>
      <div className='new-profile-section-header-row'>
        <h3 className='new-profile-section-title'>{title}</h3>
        <Link data-testid='creator-row-more-link' to='/' className='new-profile-section-more-link'>
          More
        </Link>
      </div>
      <div className='creators-row__swimlane new-profile-creators-swimlane'>
        <div ref={dragScrollRef} className='creators-row__cards new-profile-creators-cards'>
          {entries.map((entry) => (
            <CreatorCard
              key={entry.creatorCode}
              streamInfo={toCreatorStreamInfo(entry)}
              isLoggedIn={showFollowAction}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
