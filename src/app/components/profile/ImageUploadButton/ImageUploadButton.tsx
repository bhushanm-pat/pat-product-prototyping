/**
 * ImageUploadButton Component
 *
 * Reusable button for image upload actions on creator profile.
 * Displays an upload icon and triggers a mock upload action.
 *
 * @example
 * ```tsx
 * <ImageUploadButton
 *   onClick={() => console.warn('Upload clicked')}
 *   label="Change avatar"
 * />
 * ```
 */

import { cn } from '@/app/utils/cn'
import { logger } from '@/shared/logger'
import { m as MotionEl, type HTMLMotionProps } from 'motion/react'

export interface ImageUploadButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  /** Accessible label for the button */
  label: string
  /** Size variant */
  size?: 'sm' | 'md'
}

/**
 * ImageUploadButton component for triggering image uploads.
 *
 * Uses the upload icon from /assets/images/creators/upload-icon.svg.
 * Styled using CSS classes from creator-profile.css.
 */
export const ImageUploadButton = ({
  ref,
  label,
  size = 'md',
  className,
  onClick,
  ...props
}: ImageUploadButtonProps & { ref?: React.RefObject<HTMLButtonElement | null> }) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // Mock upload: In production this would open a file picker
    logger.warn(`[Mock] Image upload triggered: ${label}`)
    onClick?.(e)
  }

  return (
    <MotionEl.button
      data-testid='image-upload-button-click'
      ref={ref}
      type='button'
      className={cn('image-upload-button', size === 'sm' && 'image-upload-button--sm', className)}
      onClick={handleClick}
      aria-label={label}
      title={label}
      {...props}
    >
      <img src='/assets/images/icons/upload.svg' alt='' aria-hidden='true' />
    </MotionEl.button>
  )
}

ImageUploadButton.displayName = 'ImageUploadButton'

export default ImageUploadButton
