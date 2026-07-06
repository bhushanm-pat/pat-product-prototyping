/**
 * CreatorCard
 *
 * Displays a single creator in the creators swimlane. Shows the creator's
 * avatar as a background image, their display name, live status badge,
 * and scheduled stream time if applicable.
 *
 * Visual states:
 * - **Live**: Green border, "LIVE" badge with play icon
 * - **Starting Soon**: Accent border, "NEXT" badge with play icon
 * - **Upcoming**: Muted border, "UPCOMING" badge
 * - **Offline**: Default border, "NOT PLANNED" badge
 *
 * @param props - Component props
 * @param props.streamInfo - Creator stream information containing handle,
 *   display name, avatar URL, live status, and optional scheduled time
 *
 * @returns Interactive card element with creator avatar, status badge, and info
 *
 * @example
 * ```tsx
 * // Live creator
 * <CreatorCard
 *   streamInfo={{
 *     handle: '@staceyslots',
 *     displayName: "Stacey's High Limit Slots",
 *     creatorCode: 'abc-123',
 *     avatarImageUrl: '/assets/images/creators/stacey.jpg',
 *     live: true,
 *   }}
 * />
 *
 * // Upcoming scheduled stream
 * <CreatorCard
 *   streamInfo={{
 *     handle: '@slothopper',
 *     displayName: 'Slot Hopper',
 *     creatorCode: 'xyz-789',
 *     avatarImageUrl: '/assets/images/creators/slothopper.jpg',
 *     startAt: Date.now() + 3600000, // 1 hour from now
 *     live: false,
 *   }}
 * />
 * ```
 *
 * @see frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorsSwimlane/components/CreatorCard/
 */

import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'

import { useCurrentTime } from '@/app/hooks/useCurrentTime'
import type { StreamingCreatorInfo } from '@/app/types/creator'
import { isStreamStartingSoon, isStreamUpcoming as checkStreamUpcoming } from '@/app/types/creator'
import { CreatorStreamStatus } from './CreatorStreamStatus'
import { FollowButton } from './FollowButton'

interface CreatorCardProps {
  /** Creator stream information */
  streamInfo: StreamingCreatorInfo
  /** Whether the user is logged in (shows follow button) */
  isLoggedIn?: boolean
  /** Current timestamp from parent when rendering many cards */
  nowMs?: number
}

/**
 * Format a timestamp for display in 12-hour format.
 *
 * @param timestamp - Unix timestamp in milliseconds
 * @returns Formatted time string (e.g., "3:30 PM")
 */
function formatStreamTime(timestamp: number): string {
  const date = new Date(timestamp)
  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  })
}

/**
 * Renders the Creator Card mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function CreatorCard({ streamInfo, isLoggedIn = true, nowMs: nowMsProp }: CreatorCardProps) {
  const { nowMs: fallbackNowMs } = useCurrentTime({ enabled: nowMsProp == null, intervalMs: 60_000 })
  const nowMs = nowMsProp ?? fallbackNowMs
  const isStartingSoon = isStreamStartingSoon(streamInfo, nowMs)
  const isLive = streamInfo.live
  const isUpcoming = checkStreamUpcoming(streamInfo, isLive, isStartingSoon, nowMs)
  const isLivePageAvailable = isLive || isStartingSoon

  // Mock follow state - in production this would come from a store
  const [isFollowing, setIsFollowing] = useState(streamInfo.isFollowing ?? false)

  // Build card class names based on state
  const cardClasses = [
    'creator-card',
    isLive && 'creator-card--live',
    isStartingSoon && 'creator-card--starting-soon',
    isUpcoming && 'creator-card--upcoming',
  ]
    .filter(Boolean)
    .join(' ')

  const navigate = useNavigate()

  // Handle card click - navigates to creator homepage or live stream page
  const handleClick = useCallback(() => {
    const path = isLivePageAvailable ? `/creator/${streamInfo.handle}/live` : `/creator/${streamInfo.handle}`
    void navigate(path)
  }, [isLivePageAvailable, streamInfo.handle, navigate])

  // Handle keyboard navigation for accessibility
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        handleClick()
      }
    },
    [handleClick],
  )

  // Handle follow toggle
  const handleFollowClick = useCallback((e: React.MouseEvent) => {
    e.stopPropagation() // Prevent card click
    setIsFollowing((prev) => !prev)
  }, [])

  // Show follow button only when logged in and not in live/starting-soon state
  const showFollowButton = isLoggedIn && !isLivePageAvailable

  return (
    <div
      data-testid='creator-card-click'
      className={cardClasses}
      onClick={handleClick}
      role='button'
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={`${streamInfo.displayName}${isLive ? ' - Live now' : isStartingSoon ? ' - Starting soon' : ''}`}
    >
      {/* Background image */}
      <img
        src={streamInfo.avatarImageUrl || '/assets/images/creators/creator.avif'}
        alt={streamInfo.displayName}
        className={`creator-card__image${!streamInfo.avatarImageUrl ? ' creator-card__image--fallback' : ''}`}
        loading='lazy'
      />

      {/* Gradient overlay for text readability */}
      <div className='creator-card__overlay' aria-hidden='true' />

      {/* Status badge */}
      <CreatorStreamStatus isStartingSoon={isStartingSoon} streamInfo={streamInfo} isLive={isLive} nowMs={nowMs} />

      {/* Content area */}
      <div className='creator-card__content'>
        <p className='creator-card__title'>{streamInfo.displayName}</p>
        {!isLivePageAvailable && Boolean(streamInfo.startAt) && (
          <p className='creator-card__date'>{formatStreamTime(streamInfo.startAt ?? 0)}</p>
        )}
      </div>

      {/* Footer area - follow button shown for logged-in users when not live */}
      <div className='creator-card__footer'>
        {showFollowButton && (
          <FollowButton data-testid='creator-card-follow-click' isFollowing={isFollowing} onClick={handleFollowClick} />
        )}
      </div>
    </div>
  )
}
