import React from 'react'
import type { HeaderComponent, HeaderState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import { logger } from '@/shared/logger'

/**
 * HeaderRenderer Component
 *
 * PURPOSE: Displays header images from theme ZIP files
 *
 * This component renders header images extracted from theme ZIP files.
 * Users can click to cycle through different visual states to preview
 * how the header looks in each state.
 *
 * What this does:
 * - Displays header image for current visual state
 * - Clicking cycles through: active → success → fail → active
 * - Positions using x,y coordinates from ZIP data
 * - Scales image based on provided scale factor
 */

interface HeaderRendererProps {
  /** Header data from ZIP file including position and bounds for each state */
  header: HeaderComponent | undefined
  /** Current visual state being displayed */
  currentState: HeaderState
  /** Scale factor for responsive sizing */
  scale: number
  /** Header image URL for current state */
  headerImage?: string
  /** Function called when user clicks to cycle to next state */
  onCycleState: () => void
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
  onCycleState,
}) => {
  // ============================================================================
  // EARLY RETURNS & VALIDATION
  // ============================================================================

  if (!header) return null

  const bounds = header.stateBounds[currentState]

  // ============================================================================
  // DIMENSION CALCULATION
  // ============================================================================

  /**
   * Calculate scaled dimensions directly from bounds
   * All scaling happens here for clarity in this demo
   */
  const width = bounds.width * scale
  const height = bounds.height * scale

  // ============================================================================
  // CSS VARIABLES GENERATION
  // ============================================================================

  /**
   * Create CSS positioning variables
   * Headers use x,y coordinates from ZIP data (center positioning)
   */
  const cssVariables: Record<string, string> = {
    // Position: x,y - convert to top-left for CSS
    '--header-left': `${String(bounds.x * scale - width / 2)}px`,
    '--header-top': `${String(bounds.y * scale - height / 2)}px`,

    // Scaled dimensions
    '--header-width': `${String(width)}px`,
    '--header-height': `${String(height)}px`,

    // Optional rotation
    '--header-transform':
      bounds.rotation != null && bounds.rotation !== 0 ? `rotate(${String(bounds.rotation)}deg)` : 'none',
  }

  // ============================================================================
  // HEADER CONTENT RENDERING
  // ============================================================================

  /**
   * Display the header image for current state
   */
  const renderHeaderContent = () => {
    return (
      <img
        src={headerImage}
        alt={`Header in ${currentState} visual state`}
        className='header-image'
        draggable={false}
        onError={() => {
          logger.warn('Header image failed to load:', headerImage)
        }}
      />
    )
  }

  // ============================================================================
  // RENDER COMPONENT
  // ============================================================================

  return (
    <div
      data-testid='header-renderer-cycle-state'
      className='header-component'
      data-header-state={currentState}
      style={cssVariables}
      onClick={onCycleState}
      title={`Header Component (${currentState.toUpperCase()})`}
      role='banner'
      aria-label={`Header in ${currentState} state`}
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onCycleState()
        }
      }}
    >
      {renderHeaderContent()}
    </div>
  )
}
