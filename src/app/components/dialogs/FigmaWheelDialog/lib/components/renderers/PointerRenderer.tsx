/**
 * PointerRenderer - Displays the wheel pointer at 12 o'clock
 */

import React from 'react'
import type { PointerComponent } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { sx } from '@/shared/utils/sx'

interface PointerRendererProps {
  pointer?: PointerComponent
  pointerImage?: string
  scale: number
}

/**
 * Renders the Pointer Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const PointerRenderer: React.FC<PointerRendererProps> = ({ pointer, pointerImage, scale }) => {
  if (!pointer || !pointerImage) return null

  const { bounds } = pointer
  const width = bounds.w * scale
  const height = bounds.h * scale
  const left = bounds.x * scale - width / 2
  const top = bounds.y * scale - height / 2

  return (
    <div
      data-testid='pointer-component'
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        transform:
          bounds.rotation != null && bounds.rotation !== 0 ? `rotate(${String(bounds.rotation)}deg)` : undefined,
        transformOrigin: 'center center',
        zIndex: 20,
        pointerEvents: 'none',
      })}
    >
      <img
        src={pointerImage}
        alt='Wheel pointer'
        draggable={false}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
      />
    </div>
  )
}
