/**
 * ImageRenderer Component
 *
 * Generic image rendering component for Figma-themed dialogs.
 * Accepts flat x/y/w/h format for position and dimensions.
 *
 * Use cases:
 * - Background images (mode backgrounds, panel backgrounds)
 * - Stateful images (buttons, icons) - pass different URL per state
 * - Decorative elements (wheel parts, overlays)
 *
 * All Figma exports use center-based positioning (x,y = center point),
 * so this component converts center coordinates to top-left for CSS.
 */

import React from 'react'
import { sx } from '@/shared/utils/sx'

/**
 * Flat bounds format: x/y = center, w/h = dimensions
 */
export interface ElementBounds {
  x: number
  y: number
  w: number
  h: number
}

export interface ImageRendererProps {
  /** Image URL (blob URL or path) */
  src: string
  /** Bounds with x/y (center) and w/h (dimensions) */
  bounds: ElementBounds
  /** Scale factor for rendering */
  scale: number
  /** Alt text for accessibility */
  alt?: string
  /** Z-index for layering (default: 1) */
  zIndex?: number
  /** Object fit mode (default: 'fill') */
  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down'
  /** Additional CSS class */
  className?: string
  /** Click handler (makes image interactive) */
  onClick?: () => void
  /** Mouse enter handler */
  onMouseEnter?: () => void
  /** Mouse leave handler */
  onMouseLeave?: () => void
  /**
   * Base offset for relative positioning.
   * When provided, final position = bounds - baseOffset
   */
  baseOffset?: { x: number; y: number }
}

/**
 * ImageRenderer - Unified image rendering for Figma-themed dialogs
 *
 * Converts center-based Figma coordinates to CSS top-left positioning.
 */
export const ImageRenderer: React.FC<ImageRendererProps> = ({
  src,
  bounds,
  scale,
  alt = '',
  zIndex = 1,
  objectFit = 'fill',
  className,
  onClick,
  onMouseEnter,
  onMouseLeave,
  baseOffset,
}) => {
  // Calculate position, applying offset if provided
  let posX = bounds.x
  let posY = bounds.y

  if (baseOffset) {
    posX = bounds.x - baseOffset.x
    posY = bounds.y - baseOffset.y
  }

  // Convert center-based position to top-left
  const left = (posX - bounds.w / 2) * scale
  const top = (posY - bounds.h / 2) * scale
  const width = bounds.w * scale
  const height = bounds.h * scale

  const isInteractive = onClick || onMouseEnter || onMouseLeave

  return (
    <img
      data-testid='image-renderer-img'
      src={src}
      alt={alt}
      className={className}
      style={sx({
        position: 'absolute',
        left,
        top,
        width,
        height,
        maxWidth: 'none', // Prevent Tailwind reset from collapsing width in zero-dimension parents
        objectFit,
        pointerEvents: isInteractive ? 'auto' : 'none',
        zIndex,
        userSelect: 'none',
      })}
      draggable={false}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    />
  )
}

export default ImageRenderer
