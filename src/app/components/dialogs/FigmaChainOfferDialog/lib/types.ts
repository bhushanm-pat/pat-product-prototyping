/**
 * Figma Chain Offer Dialog Types
 *
 * Type definitions for the Figma-themed chain offer dialog.
 * Re-exports shared types from FigmaQuestDialog where applicable.
 */

import type {
  ButtonState,
  ButtonStateStyle,
  Gradient,
  TimerComponent,
} from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

// Re-export shared types from FigmaQuestDialog
export type {
  Fill,
  Gradient,
  GradientStop,
  DropShadow,
  Stroke,
  ButtonState,
  ButtonIcon,
  ImageBounds,
  TimerComponent,
  ButtonComponent,
  ButtonStateStyle,
} from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

// =============================================================================
// CHAIN OFFER SPECIFIC TYPES
// =============================================================================

/**
 * Offer state for chain offer items
 * - Locked: Cannot interact yet (sequential chain offers)
 * - Unlocked: User can click claim/purchase button
 * - Claimed: Already claimed/purchased
 */
export type OfferState = 'Locked' | 'Unlocked' | 'Claimed'

/**
 * Header state for chain offer display
 */
export type HeaderState = 'active' | 'success' | 'fail'

/**
 * RGBA color with channels in 0-1 range (Figma plugin export format).
 */
export interface ColorWithOpacity {
  r: number
  g: number
  b: number
  a?: number
}

/**
 * A color expressed as a CSS hex string or an RGBA object.
 */
export type ColorValue = string | ColorWithOpacity

/**
 * Image bounds with width/height (uses 'w' and 'h' in chain offer format)
 */
export interface ChainOfferImageBounds {
  x: number
  y: number
  w: number
  h: number
  rotation?: number
}

/**
 * Text style for reward overlays, including position, fill, and typography.
 */
export interface RewardTextStyle {
  position: { x: number; y: number }
  dimensions: { width: number; height: number }
  fill?: {
    type: 'solid' | 'gradient'
    color?: ColorValue
    gradient?: Gradient
  }
  stroke?: { width: number; color: string }
  dropShadow?: { x: number; y: number; blur: number; spread: number; color: string }
  fontSize?: number
  fontWeight?: number
  fontFamily?: string
  letterSpacingPx?: number
  lineHeightPx?: number
  textAlignHorizontal?: 'LEFT' | 'CENTER' | 'RIGHT'
  textAlignVertical?: 'TOP' | 'CENTER' | 'BOTTOM'
}

/**
 * Template defining icon and text positions for rendering a reward type in a slot.
 */
export interface RewardTemplate {
  templateSize: { w: number; h: number }
  icon: string
  iconPosition: { x: number; y: number }
  iconSize: { w: number; h: number }
  texts: Record<string, RewardTextStyle>
}

/**
 * Foreground overlay layer rendered on top of an offer's base image.
 */
export interface OfferForeground {
  stateBounds: Record<OfferState, ChainOfferImageBounds>
  claimedImg?: string
  unlockedImg?: string
  lockedImg?: string
}

/**
 * Single offer component with state-based bounds
 */
export interface Offer {
  offerKey: string
  stateBounds: {
    Locked: ChainOfferImageBounds
    Unlocked: ChainOfferImageBounds
    Claimed: ChainOfferImageBounds
  }
  lockedImg: string
  unlockedImg: string
  claimedImg: string
  /** Foreground overlay layer (optional — newer themes only) */
  foreground?: OfferForeground
  /** Reward slot positions keyed by item count ("1"-"4") */
  rewardSlots?: Record<string, Array<{ x: number; y: number; w: number; h: number }>>
  /** Reward templates keyed by canonical reward type */
  rewardTemplates?: Record<string, RewardTemplate>
}

/**
 * Header component with state-based images
 */
export interface ChainOfferHeaderComponent {
  stateBounds: {
    active: ChainOfferImageBounds
    success: ChainOfferImageBounds
    fail: ChainOfferImageBounds
  }
  activeImg: string
  successImg: string
  failImg: string
}

/**
 * Button icon configuration
 */
export interface ChainOfferButtonIcon {
  bounds: {
    x: number
    y: number
    width: number
    height: number
  }
  img: string
}

/**
 * Button component for chain offers (one per offer)
 */
export interface ChainOfferButtonComponent {
  offerKey: string
  position: {
    x: number
    y: number
  }
  stateStyles: {
    default: ButtonStateStyle
    disabled: ButtonStateStyle
    hover: ButtonStateStyle
    active: ButtonStateStyle
    claimed: ButtonStateStyle
  }
  icons?: {
    default?: ChainOfferButtonIcon
    disabled?: ChainOfferButtonIcon
    hover?: ChainOfferButtonIcon
    claimed?: ChainOfferButtonIcon
  }
}

/**
 * Main chain offer export format from Figma plugin
 */
export interface ChainOfferExport {
  chainOfferId: string
  frameSize: {
    width: number
    height: number
  }
  background: {
    exportUrl: string
  }
  timer?: TimerComponent
  header?: ChainOfferHeaderComponent
  offers: Offer[]
  buttons: ChainOfferButtonComponent[]
  exportedAt: string
  metadata: {
    exportFormat?: string
    version: string
  }
}

/**
 * Extracted assets from ZIP file
 */
export interface ExtractedChainOfferAssets {
  chainOfferData: ChainOfferExport
  backgroundImage?: string
  offerImages: {
    [offerKey: string]: {
      Locked?: string
      Unlocked?: string
      Claimed?: string
    }
  }
  headerImages?: {
    active?: string
    success?: string
    fail?: string
  }
  buttonIcons: {
    [offerKey: string]: {
      default?: string
      disabled?: string
      hover?: string
      claimed?: string
    }
  }
  /** Foreground overlay images per offer per state */
  foregroundImages: {
    [offerKey: string]: {
      Locked?: string
      Unlocked?: string
      Claimed?: string
    }
  }
  /** Reward template icon blob URLs per offer per reward type */
  rewardTemplateIcons: {
    [offerKey: string]: Record<string, string>
  }
}

/**
 * Application state for chain offer dialog
 */
export interface ChainOfferAppState {
  offerStates: Record<string, OfferState>
  buttonStates: Record<string, ButtonState>
  headerState: HeaderState
  isAnimating: boolean
}
