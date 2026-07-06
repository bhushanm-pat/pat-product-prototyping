/**
 * FollowingSwimlane Component
 *
 * Horizontal scrolling row of creator avatars displayed in the sidebar drawer.
 * This is a web-only feature (not available in native app) that shows creators
 * the user is following, or suggested creators if not following any.
 *
 * Visual structure:
 * - Header with title ("Following" or "Creators") and "See all" link
 * - Horizontally scrollable row of circular avatar images
 * - Each avatar shows the creator's handle below
 *
 * @returns Swimlane component with creator avatars, or null if no creators
 *
 * @example
 * ```tsx
 * // Basic usage in sidebar
 * <FollowingSwimlane />
 *
 * // With close handler (passed from drawer)
 * <FollowingSwimlane onCreatorClick={() => drawer.close()} />
 * ```
 *
 * @see frontend/patrianna-ui-features/packages/creators-core/src/components/FollowingSwimlane/
 */

import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { getCreatorsData } from '@/app/data/getCreatorsData'
import { useDragScroll } from '@/app/hooks/useDragScroll'

interface FollowingSwimlaneProps {
  /** Callback when a creator is clicked (useful for closing drawer) */
  onCreatorClick?: () => void
}

/**
 * Get fallback avatar image path for creators without avatars
 */
function getFallbackAvatar(): string {
  return '/assets/images/creators/creator.avif'
}

/**
 * Renders the Following Swimlane mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function FollowingSwimlane({ onCreatorClick }: FollowingSwimlaneProps) {
  const { ref: dragScrollRef } = useDragScroll()

  // Get creators from mock data - use same data as lobby swimlane
  const rawCreators = getCreatorsData()

  // Show max 5 creators in the sidebar swimlane
  const creators = useMemo(() => rawCreators.slice(0, 5), [rawCreators])

  // Don't render if no creators
  if (creators.length === 0) {
    return null
  }

  const handleCreatorClick = () => {
    onCreatorClick?.()
  }

  return (
    <div className='following-swimlane'>
      {/* Header with title and See All link */}
      <div className='following-swimlane__header'>
        <h3 className='following-swimlane__title'>Following</h3>
        <Link
          data-testid='following-swimlane-creators-link'
          to='/creators'
          className='following-swimlane__link'
          onClick={handleCreatorClick}
        >
          See all
        </Link>
      </div>

      {/* Horizontal scroll container */}
      <div className='following-swimlane__wrapper'>
        <div ref={dragScrollRef} className='following-swimlane__scroll'>
          {creators.map((creator) => (
            <Link
              data-testid='following-swimlane-link'
              key={creator.creatorCode}
              to={`/${creator.handle.replace('@', '')}/hub`}
              className='following-swimlane__item'
              onClick={handleCreatorClick}
            >
              <img
                src={creator.avatarImageUrl || getFallbackAvatar()}
                alt={creator.displayName}
                className='following-swimlane__avatar'
                loading='lazy'
              />
              <span className='following-swimlane__handle'>{creator.handle}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}

FollowingSwimlane.displayName = 'FollowingSwimlane'

export default FollowingSwimlane
