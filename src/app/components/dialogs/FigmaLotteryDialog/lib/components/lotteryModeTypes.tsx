/**
 * Shared types and helper components for lottery mode renderers
 *
 * Provides the common props interface that all mode renderers consume,
 * plus reusable sub-components for mode backgrounds and headers.
 */

import type { RevealAnimation } from '@/app/animations/revealAnimations'
import type { ButtonState } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'
import React from 'react'
import type { DrawIconState, ExtractedLotteryAssets, LotteryExport, LotteryPrize, Winner } from '../types'

import { ImageRenderer } from '@/app/components/dialogs/shared/renderers'
import { sx } from '@/shared/utils/sx'
import type { HeaderComponent, ModeBackground } from '../types'

/**
 * Shared props consumed by all mode renderer components.
 *
 * Each mode destructures only the props it needs.
 * Passing a single shared type avoids prop-drilling boilerplate
 * while keeping each renderer independently testable.
 */
export interface ModeRendererProps {
  /** Full lottery export data */
  lotteryData: LotteryExport
  /** Extracted image assets (blob URLs) */
  assets: ExtractedLotteryAssets
  /** Current display scale factor */
  scale: number
  /** Whether the reveal animation has already played */
  hasPlayed: boolean
  /** Optional reveal animation configuration */
  animationConfig?: RevealAnimation
  /** Formatted prize text for title elements */
  prizeText: string
  /** Optional secondary prize text */
  prize2Text?: string

  // -- Tickets --
  /** Regular ticket count */
  ticketCount: number
  /** Golden ticket count */
  goldenTicketCount: number
  /** Formatted "Next: X%" text for regular tickets */
  nextTicketText: string
  /** Formatted "X/Y Tickets" text for golden tickets */
  nextGoldenTicketText: string
  /** Regular ticket progress (0-1) */
  ticketProgress: number
  /** Golden ticket progress (0-1) */
  goldenTicketProgress: number

  // -- Countdown --
  /** Seconds remaining until draw */
  countdownSeconds: number
  /** Callback when countdown reaches zero */
  onCountdownComplete?: () => void

  // -- Prizes --
  /** Available prizes to display */
  availablePrizes: LotteryPrize[]
  /** Prizes the user won (win mode) */
  userWonPrizes: LotteryPrize[]

  // -- Winners --
  /** Winners list data */
  winners: Winner[]

  // -- Button --
  /** Button label text */
  buttonText: string
  /** Current button visual state */
  effectiveButtonState: ButtonState
  /** Button mouse enter handler */
  onButtonMouseEnter: () => void
  /** Button mouse leave handler */
  onButtonMouseLeave: () => void
  /** Button click handler */
  onButtonClick: () => void

  // -- Draw animation --
  /** Whether slot animation is running */
  isDrawAnimating: boolean
  /** Target result for slot machine */
  drawTargetResult: DrawIconState[]
  /** Whether result is a loss (enables shake) */
  isLoseResult: boolean
  /** Whether shake animation is active */
  isShaking: boolean
  /** Callback when draw animation completes */
  onDrawAnimationComplete?: () => void
  /** Callback when stutter animation completes */
  onStutterComplete: () => void
}

// ---------------------------------------------------------------------------
// Shared helper components
// ---------------------------------------------------------------------------

/** Props for the ModeBackgroundImage helper */
interface ModeBackgroundImageProps {
  /** Background position/size data (center-based coordinates) */
  background: ModeBackground
  /** Blob URL for the background image */
  backgroundUrl: string
  /** Alt text for accessibility */
  alt: string
  /** Display scale factor */
  scale: number
}

/**
 * ModeBackgroundImage - Renders a mode background image
 *
 * Converts center-based coordinates from the theme data to
 * top-left positioning for CSS absolute placement.
 */
export const ModeBackgroundImage: React.FC<ModeBackgroundImageProps> = ({ background, backgroundUrl, alt, scale }) => {
  const left = (background.x - background.w / 2) * scale
  const top = (background.y - background.h / 2) * scale
  const width = background.w * scale
  const height = background.h * scale

  return (
    <img
      src={backgroundUrl}
      alt={alt}
      style={sx({
        position: 'absolute',
        left,
        top,
        width,
        height,
        maxWidth: 'none',
        objectFit: 'fill',
        pointerEvents: 'none',
        zIndex: 1,
      })}
      draggable={false}
    />
  )
}

/** Props for the ModeHeader helper */
interface ModeHeaderProps {
  /** Header component data (position/size) */
  header: HeaderComponent | undefined
  /** Blob URL for the header image */
  headerUrl: string | undefined
  /** Display scale factor */
  scale: number
}

/**
 * ModeHeader - Renders an optional header image for a lottery mode
 *
 * Returns null when header data or URL is missing.
 */
export const ModeHeader: React.FC<ModeHeaderProps> = ({ header, headerUrl, scale }) => {
  if (!header || !headerUrl) return null

  return <ImageRenderer src={headerUrl} bounds={header} scale={scale} alt='Header' zIndex={50} />
}
