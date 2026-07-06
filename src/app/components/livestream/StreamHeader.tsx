/**
 * StreamHeader Component
 *
 * Header section for the creator livestream page.
 * Shows creator info, follow button, and stream title.
 *
 * @module livestream/StreamHeader
 */

import { useState, useCallback } from 'react'
import { m } from 'motion/react'
import { logger } from '@/shared/logger'
import { useCurrentStream } from '@/app/stores/features/useLivestreamStore'
import { formatFollowerCount } from '@/app/data/creatorProfileData'
import { Button } from '@/app/components/ui'
import { writeClipboardText } from '@/app/utils/clipboard'

/* -----------------------------------------------------------------------------
 * Icons
 * -------------------------------------------------------------------------- */

function BackIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M20 11H7.83l5.59-5.59L12 4l-8 8 8 8 1.41-1.41L7.83 13H20v-2z' />
    </svg>
  )
}

function ShareIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.65 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z' />
    </svg>
  )
}

function HeartIcon({ className, filled }: { className?: string; filled?: boolean }) {
  if (filled) {
    return (
      <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
        <path d='M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z' />
      </svg>
    )
  }
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M16.5 3c-1.74 0-3.41.81-4.5 2.09C10.91 3.81 9.24 3 7.5 3 4.42 3 2 5.42 2 8.5c0 3.78 3.4 6.86 8.55 11.54L12 21.35l1.45-1.32C18.6 15.36 22 12.28 22 8.5 22 5.42 19.58 3 16.5 3zm-4.4 15.55l-.1.1-.1-.1C7.14 14.24 4 11.39 4 8.5 4 6.5 5.5 5 7.5 5c1.54 0 3.04.99 3.57 2.36h1.87C13.46 5.99 14.96 5 16.5 5c2 0 3.5 1.5 3.5 3.5 0 2.89-3.14 5.74-7.9 10.05z' />
    </svg>
  )
}

function VerifiedIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox='0 0 24 24' fill='currentColor' aria-hidden='true'>
      <path d='M12 1L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-4zm-2 16l-4-4 1.41-1.41L10 14.17l6.59-6.59L18 9l-8 8z' />
    </svg>
  )
}

/* -----------------------------------------------------------------------------
 * Main Component
 * -------------------------------------------------------------------------- */

interface StreamHeaderProps {
  onBack?: () => void
}

/**
 * Renders the Stream Header mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export function StreamHeader({ onBack }: StreamHeaderProps) {
  const currentStream = useCurrentStream()
  const [isFollowing, setIsFollowing] = useState(false)

  const handleFollow = useCallback(() => {
    setIsFollowing((prev) => !prev)
  }, [])

  const handleShare = useCallback(() => {
    const url = window.location.href
    void writeClipboardText(url)
    // In production, would show a toast notification
    logger.warn('Stream link copied to clipboard')
  }, [])

  if (!currentStream) {
    return null
  }

  const { creator, title, category } = currentStream

  return (
    <m.header
      className='stream-header'
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Top row - back button and actions */}
      <div className='stream-header__top'>
        {onBack && (
          <m.button
            data-testid='stream-header-back'
            type='button'
            className='stream-header__back'
            onClick={onBack}
            aria-label='Go back'
          >
            <BackIcon className='stream-header__back-icon' />
          </m.button>
        )}

        <div className='stream-header__actions'>
          <m.button
            data-testid='stream-header-share'
            type='button'
            className='stream-header__action-btn'
            onClick={handleShare}
            aria-label='Share stream'
          >
            <ShareIcon className='stream-header__action-icon' />
          </m.button>
        </div>
      </div>

      {/* Creator info */}
      <div className='stream-header__creator'>
        <img
          src={creator.avatarImageUrl ?? '/assets/images/creators/creator.avif'}
          alt={creator.displayName}
          className='stream-header__avatar'
        />

        <div className='stream-header__creator-info'>
          <div className='stream-header__creator-name'>
            <span>{creator.displayName}</span>
            {creator.visible && <VerifiedIcon className='stream-header__verified' />}
          </div>
          <span className='stream-header__creator-handle'>{creator.handle}</span>
          <span className='stream-header__creator-followers'>
            {formatFollowerCount(creator.followersCount ?? 0)} followers
          </span>
        </div>

        <Button
          data-testid='stream-header-follow'
          variant={isFollowing ? 'outline' : 'action'}
          size='sm'
          onClick={handleFollow}
          className='stream-header__follow-btn'
        >
          <HeartIcon className='stream-header__follow-icon' filled={isFollowing} />
          {isFollowing ? 'Following' : 'Follow'}
        </Button>
      </div>

      {/* Stream title */}
      <div className='stream-header__title-section'>
        <h1 className='stream-header__title'>{title}</h1>
        {category && <span className='stream-header__category'>{category}</span>}
      </div>
    </m.header>
  )
}
