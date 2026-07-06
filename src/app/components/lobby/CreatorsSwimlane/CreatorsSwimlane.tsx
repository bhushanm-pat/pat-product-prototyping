/**
 * CreatorsSwimlane
 *
 * Horizontal scrolling row of creator cards showing live streams
 * and upcoming scheduled streams. Displays creators sorted by status:
 * live streams first, then by scheduled time.
 *
 * @param props - Component props
 * @param props.className - Optional CSS class for the container element
 * @param props.title - Title displayed in the swimlane header (default: "Live Streams")
 * @param props.showViewAll - Whether to show the "View all" link (default: true)
 *
 * @returns Swimlane component with horizontally scrollable creator cards, or null if no creators
 *
 * @example
 * ```tsx
 * // Basic usage with defaults
 * <CreatorsSwimlane />
 *
 * // Custom title and no "View all" link
 * <CreatorsSwimlane title="Featured Creators" showViewAll={false} />
 *
 * // With custom className
 * <CreatorsSwimlane className="mt-4" />
 * ```
 *
 * @see frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorsSwimlane/
 */

import { useMemo, useState } from 'react'

import { getCreatorsData } from '@/app/data/getCreatorsData'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import { useDragScroll } from '@/app/hooks/useDragScroll'
import { CreatorCard } from './CreatorCard'
import { enhanceCreatorSwimlaneMockData, orderCreatorSwimlaneEntries } from './creatorSwimlaneData'

interface CreatorsSwimlaneProps {
  /** Optional CSS class for container */
  className?: string
  /** Title for the swimlane header */
  title?: string
  /** Whether to show the "View all" link */
  showViewAll?: boolean
}

/**
 * Renders the Creators Swimlane mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CreatorsSwimlane({ className, title = 'Live Streams', showViewAll = true }: CreatorsSwimlaneProps) {
  // Enable mouse drag-to-scroll for the swimlane
  const { ref: dragScrollRef } = useDragScroll()
  const [scheduleAnchorMs] = useState(() => Date.now())
  const { nowMs } = useCurrentTime({ intervalMs: 60_000 })

  // Get creators from mock data and enhance with dynamic timestamps
  const rawCreators = useMemo(() => getCreatorsData(), [])
  const creators = useMemo(
    () => enhanceCreatorSwimlaneMockData(rawCreators, scheduleAnchorMs),
    [rawCreators, scheduleAnchorMs],
  )

  // Sort creators: live first, then starting soon, then by scheduled time
  // Memoized to prevent re-sorting on every render
  const sortedCreators = useMemo(() => orderCreatorSwimlaneEntries(creators), [creators])

  // Don't render if no creators
  if (sortedCreators.length === 0) {
    return null
  }

  return (
    <div className={className}>
      <div className='creators-row'>
        {/* Header with title and View All link */}
        <div className='creators-row__header'>
          <h3 className='creators-row__title'>{title}</h3>
          {showViewAll && (
            <a className='creators-row__link' href='#' title='View all creators'>
              View all
            </a>
          )}
        </div>

        {/* Horizontal scroll container */}
        <div className='creators-row__swimlane'>
          <div ref={dragScrollRef} className='creators-row__cards'>
            {sortedCreators.map((creator) => (
              <CreatorCard key={creator.creatorCode} streamInfo={creator} nowMs={nowMs} />
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
