/**
 * Divider Component
 *
 * Visual separator for content sections.
 * Supports horizontal/vertical orientation and decorative mode.
 *
 * @example
 * ```tsx
 * <Divider />
 * <Divider orientation="vertical" />
 * <Divider decorative decorativeImage="/images/connector.png" />
 * ```
 */

import { type HTMLAttributes } from 'react'

/** Divider orientation */
export type DividerOrientation = 'horizontal' | 'vertical'

export interface DividerProps extends HTMLAttributes<HTMLDivElement> {
  /** Orientation of the divider */
  orientation?: DividerOrientation
  /** If true, uses decorative styling with optional image */
  decorative?: boolean
  /** URL of decorative image (used when decorative=true) */
  decorativeImage?: string
  /** Alt text for decorative image */
  decorativeAlt?: string
  /** Additional CSS classes */
  className?: string
}

/** Base classes for dividers */
const baseClasses = 'shrink-0'

/** Orientation-specific classes */
const orientationClasses: Record<DividerOrientation, string> = {
  horizontal: 'w-full h-px bg-border-default',
  vertical: 'h-full w-px bg-border-default',
}

/**
 * Divider component for separating content sections.
 *
 * Can be a simple line or a decorative connector (like chain offer arrows).
 */
export const Divider = ({
  ref,
  orientation = 'horizontal',
  decorative = false,
  decorativeImage,
  decorativeAlt = '',
  className = '',
  ...props
}: DividerProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  // Decorative mode with image
  if (decorative && decorativeImage) {
    return (
      <div
        ref={ref}
        role='separator'
        aria-orientation={orientation}
        className={`flex items-center justify-center ${className}`}
        {...props}
      >
        <img
          src={decorativeImage}
          alt={decorativeAlt}
          className='object-contain max-w-[60px] max-h-[40px]'
          aria-hidden={!decorativeAlt}
        />
      </div>
    )
  }

  // Decorative mode without image (just extra spacing)
  if (decorative) {
    return (
      <div
        ref={ref}
        role='separator'
        aria-orientation={orientation}
        className={`
            ${orientation === 'horizontal' ? 'w-full h-4' : 'w-4 h-full'}
            flex items-center justify-center
            ${className}
          `}
        {...props}
      >
        <div
          className={`
              ${orientation === 'horizontal' ? 'w-12 h-0.5' : 'w-0.5 h-12'}
              bg-border-subtle rounded-full
            `}
        />
      </div>
    )
  }

  // Standard divider line
  const combinedClasses = [baseClasses, orientationClasses[orientation], className].filter(Boolean).join(' ')

  return <div ref={ref} role='separator' aria-orientation={orientation} className={combinedClasses} {...props} />
}

Divider.displayName = 'Divider'

export default Divider
