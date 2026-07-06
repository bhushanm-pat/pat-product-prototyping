/**
 * BackgroundRenderer - Displays the main background image
 */

import React from 'react'
import { sx } from '@/shared/utils/sx'

interface BackgroundRendererProps {
  backgroundImage?: string
  scale: number
  frameWidth: number
  frameHeight: number
}

/**
 * Renders the Background Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const BackgroundRenderer: React.FC<BackgroundRendererProps> = ({
  backgroundImage,
  scale,
  frameWidth,
  frameHeight,
}) => {
  if (!backgroundImage) return null

  return (
    <div
      data-testid='background-component'
      style={sx({
        position: 'absolute',
        left: 0,
        top: 0,
        width: `${String(frameWidth * scale)}px`,
        height: `${String(frameHeight * scale)}px`,
        zIndex: 1,
      })}
    >
      <img
        src={backgroundImage}
        alt='Background'
        draggable={false}
        style={sx({
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        })}
      />
    </div>
  )
}
