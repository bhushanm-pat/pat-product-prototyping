/**
 * WheelTopRenderer - Displays wheel top overlay layers
 */

import React from 'react'
import type { WheelOverlay } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { sx } from '@/shared/utils/sx'

interface WheelTopRendererProps {
  wheelTop?: WheelOverlay
  wheelTopImage?: string
  scale: number
  layerNumber: 1 | 2
}

/**
 * Renders the Wheel Top Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const WheelTopRenderer: React.FC<WheelTopRendererProps> = ({ wheelTop, wheelTopImage, scale, layerNumber }) => {
  if (!wheelTop || !wheelTopImage) return null

  const { bounds } = wheelTop
  const width = bounds.w * scale
  const height = bounds.h * scale
  const left = bounds.x * scale - width / 2
  const top = bounds.y * scale - height / 2

  return (
    <div
      data-testid={`wheeltop${String(layerNumber)}-component`}
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        zIndex: layerNumber === 1 ? 15 : 16,
        pointerEvents: 'none',
      })}
    >
      <img
        src={wheelTopImage}
        alt={`Wheel Top Layer ${String(layerNumber)}`}
        draggable={false}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
      />
    </div>
  )
}
