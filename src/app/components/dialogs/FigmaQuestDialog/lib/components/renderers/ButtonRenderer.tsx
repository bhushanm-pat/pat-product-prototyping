import React from 'react'
import type { ButtonComponent, ButtonState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import { convertFillToCSS, convertShadowsToCSS } from '@/app/components/dialogs/FigmaQuestDialog/lib/utils/utils'
import { sx } from '@/shared/utils/sx'
import { m as MotionEl } from 'motion/react'

/**
 * ButtonRenderer Component
 *
 * PURPOSE: Renders interactive button elements using imported theme styling data
 *
 * This component creates a fully functional button that responds to user interactions
 * (hover, active, disabled) using visual styles defined in the imported theme.
 * Each state (default, hover, active, disabled) has its own styling configuration
 * that gets applied dynamically based on user interaction.
 *
 * KEY CONCEPTS:
 * - Interactive Button States: Responds to user hover, click, and disabled states
 * - Theme-Based Styling: Uses imported theme data for all visual properties
 * - Center-Based Positioning: Positions from center point for natural UI placement
 * - Auto-Layout Support: Handles HUG, FILL, and FIXED layout modes from theme
 *
 * Integration for Real Apps:
 * - Replace getButtonText() with actual button labels from your data
 * - Connect onClick to actual functionality (API calls, navigation, etc.)
 * - Add proper accessibility features and keyboard navigation
 * - Extend with additional states as needed (loading, success, etc.)
 */

export interface ButtonRendererProps {
  /** Button configuration from questline data including position, styling, and layout */
  button: ButtonComponent | undefined
  /** Current visual state of the button (affects styling and behavior) */
  currentState: ButtonState
  /** Scaling factor for responsive display across different screen sizes */
  scale: number
  /** Handler for mouse enter events (triggers hover state in parent) */
  onMouseEnter: () => void
  /** Handler for mouse leave events (returns to default state in parent) */
  onMouseLeave: () => void
  /** Handler for button clicks (triggers actions in parent component) */
  onClick: () => void
  /** Optional custom button text (overrides default state-based text) */
  buttonText?: string
  /** Optional icon to render inside button (chain offers have per-state icons) */
  icon?: { url: string; bounds: { x: number; y: number; width: number; height: number } }
  /** Optional test id override. */
  'data-testid'?: string
}

/**
 * Renders the Button Renderer mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ButtonRenderer: React.FC<ButtonRendererProps> = ({
  button,
  currentState,
  scale,
  onMouseEnter,
  onMouseLeave,
  onClick,
  buttonText,
  icon,
  'data-testid': testId,
}) => {
  // ============================================================================
  // EARLY RETURNS & VALIDATION
  // ============================================================================

  if (!button) return null

  // Get state style, falling back to 'disabled' for 'claimed' state if not defined
  const stateStyle =
    currentState === 'claimed'
      ? (button.stateStyles.claimed ?? button.stateStyles.disabled)
      : button.stateStyles[currentState]

  // ============================================================================
  // LAYOUT MODE DETECTION
  // ============================================================================

  /**
   * LAYOUT CONCEPTS:
   * - Auto-layout: Dynamic sizing based on content and constraints
   * - Fixed layout: Explicit width/height dimensions
   *
   * WHY THIS MATTERS:
   * Different layout modes require different CSS approaches for proper scaling
   */
  const isAutolayout = stateStyle.frame.isAutolayout
  const layoutSizing = stateStyle.frame.layoutSizing

  // ============================================================================
  // CSS VARIABLES GENERATION
  // ============================================================================

  /**
   * POSITIONING STRATEGY: Center-Based Coordinates
   *
   * Unlike quests (top-left) or headers (centerX, bottomY), buttons use center positioning:
   * - button.position.x/y represent the center point of the button
   * - CSS left/top set the element to that exact position
   * - CSS transform: translate(-50%, -50%) centers the element on that point
   * - This creates natural button placement for UI design and works with all layout modes
   *
   * DEVELOPER INTEGRATION:
   * When adapting to your database, ensure button coordinates represent center points
   */
  const cssVariables: Record<string, string> = {
    // Position: Center-based coordinates with transform centering
    '--button-left': `${String(button.position.x * scale)}px`,
    '--button-top': `${String(button.position.y * scale)}px`,
    '--button-transform': 'translate(-50%, -50%)',

    // Visual styling from state configuration
    '--button-bg': convertFillToCSS(stateStyle.frame.backgroundFill),
    '--button-border-radius': `${String(stateStyle.frame.borderRadius * scale)}px`,
    '--button-box-shadow': convertShadowsToCSS(stateStyle.frame.dropShadows, scale),
    '--button-border': stateStyle.frame.stroke
      ? `${String(stateStyle.frame.stroke.width * scale)}px solid ${stateStyle.frame.stroke.color}`
      : 'none',

    // Typography styling
    '--button-font-size': `${String(stateStyle.text.fontSize * scale)}px`,
    '--button-font-weight': String(stateStyle.text.fontWeight ?? 700),
    '--button-line-height':
      stateStyle.text.lineHeightPx != null ? `${String(stateStyle.text.lineHeightPx * scale)}px` : '1',
    '--button-color': stateStyle.text.color,

    // Padding is set after dimension handling — FIXED sizing bakes padding
    // into dimensions, so adding CSS padding double-counts under border-box.
    '--button-padding': '0',

    // Ensure button doesn't shrink unnecessarily
    '--button-max-width': 'none',
  }

  // ============================================================================
  // DIMENSION HANDLING (Layout Mode Specific)
  // ============================================================================

  /**
   * LAYOUT SIZING CONCEPTS:
   *
   * AUTO-LAYOUT MODES:
   * - HUG: Size to content + padding (responsive width/height)
   * - FILL: Expand to fill available space
   * - FIXED: Use specific dimensions from design
   *
   * DEVELOPER LEARNING:
   * This pattern shows how to handle different UI sizing strategies
   * Adapt these concepts to your own responsive button system
   */
  // Determine if both axes use HUG — only then is CSS padding needed
  // (for FIXED dimensions, Figma already includes padding in the size)
  const hHug =
    isAutolayout && (!layoutSizing || (layoutSizing.horizontal !== 'FIXED' && layoutSizing.horizontal !== 'FILL'))
  const vHug =
    isAutolayout && (!layoutSizing || (layoutSizing.vertical !== 'FIXED' && layoutSizing.vertical !== 'FILL'))

  if (hHug || vHug) {
    const pH = hHug ? stateStyle.frame.padding.horizontal * scale : 0
    const pV = vHug ? stateStyle.frame.padding.vertical * scale : 0
    cssVariables['--button-padding'] = `${String(pV)}px ${String(pH)}px`
  }

  if (isAutolayout) {
    if (layoutSizing) {
      if (layoutSizing.horizontal === 'FILL') {
        cssVariables['--button-width'] = '100%'
      } else if (layoutSizing.horizontal === 'FIXED') {
        const width = stateStyle.frame.dimensions?.width ?? stateStyle.frame.w ?? 160
        cssVariables['--button-width'] = `${String(width * scale)}px`
      } else {
        cssVariables['--button-width'] = 'fit-content'
      }

      if (layoutSizing.vertical === 'FILL') {
        cssVariables['--button-height'] = '100%'
      } else if (layoutSizing.vertical === 'FIXED') {
        const height = stateStyle.frame.dimensions?.height ?? stateStyle.frame.h ?? 60
        cssVariables['--button-height'] = `${String(height * scale)}px`
      } else {
        cssVariables['--button-height'] = 'fit-content'
      }
    }
  } else {
    const width = stateStyle.frame.dimensions?.width ?? stateStyle.frame.w ?? 160
    const height = stateStyle.frame.dimensions?.height ?? stateStyle.frame.h ?? 60
    cssVariables['--button-width'] = `${String(width * scale)}px`
    cssVariables['--button-height'] = `${String(height * scale)}px`
  }

  // ============================================================================
  // BUTTON TEXT GENERATION
  // ============================================================================

  /**
   * DEMO TEXT GENERATION:
   * This function provides demo text for different button states
   *
   * PRODUCTION INTEGRATION:
   * Replace this with actual button text from your data:
   * - Database field: button.text or button.label
   * - Localization: t(button.textKey)
   * - Dynamic content: `Claim ${rewardAmount} Gold`
   */
  const getButtonText = (state: ButtonState): string => {
    const textMap: Record<ButtonState, string> = {
      default: 'CLICK ME',
      hover: 'HOVERING',
      active: 'PRESSED',
      disabled: 'DISABLED',
      claimed: 'CLAIMED',
    }
    return textMap[state] || 'BUTTON'
  }

  // ============================================================================
  // RENDER COMPONENT
  // ============================================================================

  // Use custom text if provided, otherwise fall back to state-based text
  const displayText = buttonText ?? getButtonText(currentState)

  return (
    <MotionEl.button
      data-testid={testId ?? 'quest-dialog-action'}
      className='button-component'
      data-button-state={currentState}
      style={cssVariables}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      onClick={onClick}
      disabled={currentState === 'disabled' || currentState === 'claimed'}
      title={`Button Component (${currentState.toUpperCase()})`}
      aria-label={`${displayText} button`}
    >
      <span style={sx({ position: 'relative', zIndex: 2 })}>{displayText}</span>
      {icon && (
        <img
          src={icon.url}
          alt=''
          style={sx({
            position: 'absolute',
            // Icon coordinates are center-based, so we subtract half width/height
            // to convert to top-left positioning
            left: `${String((icon.bounds.x - icon.bounds.width / 2) * scale)}px`,
            top: `${String((icon.bounds.y - icon.bounds.height / 2) * scale)}px`,
            width: `${String(icon.bounds.width * scale)}px`,
            height: `${String(icon.bounds.height * scale)}px`,
            pointerEvents: 'none',
            zIndex: 1,
          })}
        />
      )}
    </MotionEl.button>
  )
}
