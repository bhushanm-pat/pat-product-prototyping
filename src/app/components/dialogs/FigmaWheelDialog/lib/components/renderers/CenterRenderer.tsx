/**
 * CenterRenderer - Displays the center debug circle (optional)
 */

import React from 'react'
import type { CenterComponent } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { sx } from '@/shared/utils/sx'

interface CenterRendererProps {
  center?: CenterComponent
  scale: number
}

/**
 * Renders the Center Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CenterRenderer: React.FC<CenterRendererProps> = ({ center, scale }) => {
  if (!center) return null

  const radius = center.radius * scale
  const diameter = radius * 2
  const left = center.x * scale - radius
  const top = center.y * scale - radius

  return (
    <div
      data-testid='center-component'
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(diameter)}px`,
        height: `${String(diameter)}px`,
        borderRadius: '50%',
        border: '2px dashed oklch(from var(--color-error) l c h / 0.5)',
        zIndex: 25,
        pointerEvents: 'none',
      })}
    />
  )
}
