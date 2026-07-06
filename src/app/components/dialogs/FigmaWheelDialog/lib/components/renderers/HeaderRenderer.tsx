/**
 * HeaderRenderer - Displays the header with state-based images
 *
 * Supports two modes:
 * - positioned (default): Absolute positioned within wheel container
 * - centered: Flex centered for result view modals
 */

import React from 'react'
import type { HeaderComponent, HeaderState } from '@/app/components/dialogs/FigmaWheelDialog/lib/types'
import { sx } from '@/shared/utils/sx'
// guard removed — using explicit null checks

interface HeaderRendererProps {
  header?: HeaderComponent
  currentState: HeaderState
  scale: number
  headerImage?: string
  /** If true, positions the header centered without theme positioning (for modal use) */
  centered?: boolean
}

/**
 * Renders the Header Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const HeaderRenderer: React.FC<HeaderRendererProps> = ({
  header,
  currentState,
  scale,
  headerImage,
  centered = false,
}) => {
  if (!header || !headerImage) return null

  const bounds = header.stateBounds[currentState]

  // Centered mode: flow layout, no absolute positioning
  if (centered) {
    return (
      <div
        data-testid='wheel-header'
        data-header-state={currentState}
        style={sx({
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: '24px',
        })}
      >
        <img
          src={headerImage}
          alt={`Header ${currentState}`}
          draggable={false}
          style={sx({
            width: `${String(bounds.w)}px`,
            maxWidth: '100%',
            height: 'auto',
            objectFit: 'contain',
          })}
        />
      </div>
    )
  }

  // Positioned mode: absolute within wheel container
  const width = bounds.w * scale
  const height = bounds.h * scale
  const left = bounds.x * scale - width / 2
  const top = bounds.y * scale - height / 2

  return (
    <div
      data-testid='wheel-header'
      data-header-state={currentState}
      style={sx({
        position: 'absolute',
        left: `${String(left)}px`,
        top: `${String(top)}px`,
        width: `${String(width)}px`,
        height: `${String(height)}px`,
        zIndex: 10,
        pointerEvents: 'none',
      })}
    >
      <img
        src={headerImage}
        alt={`Header ${currentState}`}
        draggable={false}
        style={sx({ width: '100%', height: '100%', objectFit: 'contain' })}
      />
    </div>
  )
}
