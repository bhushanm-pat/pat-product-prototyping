/**
 * CreatorProfileBanner Component
 *
 * Displays the creator's banner image with an optional edit button overlay.
 * Used at the top of the creator profile page.
 *
 * @example
 * ```tsx
 * <CreatorProfileBanner
 *   imageUrl="/assets/images/creators/profile-banner.webp"
 *   alt="Creator banner"
 *   editable
 *   onEditClick={() => console.log('Edit banner')}
 * />
 * ```
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { ImageUploadButton } from '../ImageUploadButton'

export interface CreatorProfileBannerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Banner image URL */
  imageUrl: string | null
  /** Alt text for the banner image */
  alt?: string
  /** Whether to show the edit button */
  editable?: boolean
  /** Callback when edit button is clicked */
  onEditClick?: () => void
}

/** Fallback banner when none is provided */
const FALLBACK_BANNER = '/assets/images/creators/profile-banner.webp'

/**
 * CreatorProfileBanner displays the creator's banner with optional editing.
 *
 * Features:
 * - Full-width banner image with 4:1 aspect ratio
 * - Gradient overlay for text readability
 * - Edit button positioned at bottom-right
 */
export const CreatorProfileBanner = ({
  ref,
  imageUrl,
  alt = 'Creator banner',
  editable = false,
  onEditClick,
  className,
  ...props
}: CreatorProfileBannerProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const bannerSrc = imageUrl || FALLBACK_BANNER

  return (
    <div ref={ref} className={cn('creator-profile-banner', className)} {...props}>
      <img src={bannerSrc} alt={alt} loading='eager' />
      <div className='creator-profile-banner__overlay' aria-hidden='true' />
      {editable && (
        <div className='creator-profile-banner__edit'>
          <ImageUploadButton
            data-testid='creator-profile-banner-edit-click'
            label='Change banner image'
            onClick={onEditClick}
          />
        </div>
      )}
    </div>
  )
}

CreatorProfileBanner.displayName = 'CreatorProfileBanner'

export default CreatorProfileBanner
