/**
 * WheelBgRenderer - Displays the wheel background overlay image
 */

import React from 'react'
import type { WheelOverlay } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { sx } from '@/shared/utils/sx'

interface WheelBgRendererProps {
  wheelBg?: WheelOverlay
  wheelBgImage?: string
  scale: number
}

/**
 * Renders the Wheel Bg Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WheelBgRenderer: React.FC<WheelBgRendererProps> = ({ wheelBg, wheelBgImage, scale }) => {
  if (!wheelBg || !wheelBgImage) return null

  const { bounds } = wheelBg
  const width = bounds.w * scale
  const height = bounds.h * scale
  const left = bounds.x * scale - width / 2
  const top = bounds.y * scale - height / 2

  return (
    <div
      data-testid='wheelbg-component'
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        zIndex: 2,
        pointerEvents: 'none',
      })}
    >
      <img
        src={wheelBgImage}
        alt='Wheel Background'
        draggable={false}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
      />
    </div>
  )
}
