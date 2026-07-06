/**
 * CreatorStreamStatus
 *
 * Badge component displaying the creator's current streaming status.
 * Shows different visual states based on stream availability:
 *
 * - **LIVE**: Green badge with play icon for active streams
 * - **NEXT**: Accent badge with play icon for streams starting within 15 minutes
 * - **UPCOMING**: Muted badge for scheduled future streams
 * - **NOT PLANNED**: Default badge for creators with no scheduled stream
 *
 * The badge uses CSS custom properties for theming and includes a backdrop
 * pseudo-element for improved visibility over varied backgrounds.
 *
 * @param props - Component props
 * @param props.streamInfo - Creator stream information containing schedule data
 * @param props.isStartingSoon - Whether the stream starts within 15 minutes
 * @param props.isLive - Whether the creator is currently streaming live
 *
 * @returns Status badge element with appropriate styling and text
 *
 * @example
 * ```tsx
 * // Live creator
 * <CreatorStreamStatus
 *   streamInfo={creator}
 *   isLive={true}
 *   isStartingSoon={false}
 * />
 *
 * // Creator starting soon
 * <CreatorStreamStatus
 *   streamInfo={creator}
 *   isLive={false}
 *   isStartingSoon={true}
 * />
 * ```
 *
 * @see frontend/patrianna-ui-features/packages/creators-core/src/containers/CreatorsSwimlane/components/CreatorStreamStatus/
 */

import type { StreamingCreatorInfo } from '@/app/types/creator'
import { isStreamUpcoming as checkStreamUpcoming } from '@/app/types/creator'

interface CreatorStreamStatusProps {
  /** Creator stream information */
  streamInfo: StreamingCreatorInfo
  /** Whether the stream is starting soon (within 15 minutes) */
  isStartingSoon: boolean
  /** Whether the creator is currently live streaming */
  isLive: boolean
  /** Current timestamp used for upcoming-state derivation */
  nowMs: number
}

/**
 * Play triangle icon for live/starting states.
 * SVG rendered at 6x8 viewport, styled via CSS custom properties.
 *
 * @returns SVG play icon element
 */
function PlayIcon() {
  return (
    <svg className='creator-status__icon' viewBox='0 0 6 8' fill='currentColor' aria-hidden='true'>
      <path d='M0 0L6 4L0 8V0Z' />
    </svg>
  )
}

/**
 * Renders a status badge for a creator's stream state.
 * Determines display text and CSS classes based on live/schedule status.
 */
export function CreatorStreamStatus({ isStartingSoon, streamInfo, isLive, nowMs }: CreatorStreamStatusProps) {
  const isUpcoming = checkStreamUpcoming(streamInfo, isLive, isStartingSoon, nowMs)

  const getStatusText = (): string => {
    if (isLive) return 'Live'
    if (isStartingSoon) return 'Next'
    if (isUpcoming) return 'Upcoming'
    return 'Not Planned'
  }

  // Build status class names based on state
  const statusClasses = [
    'creator-status',
    isLive && 'creator-status--live',
    isStartingSoon && 'creator-status--starting-soon',
    isUpcoming && !isStartingSoon && 'creator-status--upcoming',
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <div className={statusClasses}>
      {(isLive || isStartingSoon) && <PlayIcon />}
      {getStatusText()}
    </div>
  )
}
