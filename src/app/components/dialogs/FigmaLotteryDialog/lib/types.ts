/**
 * Type definitions for Figma Lottery Dialog
 *
 * Based on positions_full.json structure from lottery theme export.
 * All elements use flat x/y/w/h format (no nested position/dimensions).
 */

// Re-export common types from quest dialog
export type {
  ButtonState,
  DropShadow,
  Fill,
  Gradient,
  GradientStop,
  Stroke,
} from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

// Import for internal use
import type { DropShadow, Fill, Stroke } from '@/app/components/dialogs/FigmaQuestDialog/lib/types'

// =============================================================================
// Lottery-Specific Types
// =============================================================================

export type LotteryMode = 'active' | 'draw' | 'win' | 'fail'

// =============================================================================
// Common Component Types - Flat x/y/w/h format
// =============================================================================

/**
 * Base bounds interface - all positioned elements use this flat format
 * x, y = center position
 * w, h = width and height
 */
export interface ElementBounds {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Text horizontal alignment
 * - 'center': x refers to horizontal center of text (default)
 * - 'left': x refers to left edge of text
 * - 'right': x refers to right edge of text
 */
export type TextAlign = 'left' | 'center' | 'right'

export interface CornerRadius {
  topLeft: number
  topRight: number
  bottomRight: number
  bottomLeft: number
}

// =============================================================================
// Button Component
// =============================================================================

export interface ButtonStateStyle {
  frame: {
    borderRadius: number
    backgroundFill: Fill
    isAutolayout: boolean
    layoutMode?: 'HORIZONTAL' | 'VERTICAL'
    layoutSizing?: {
      horizontal: 'FIXED' | 'HUG' | 'FILL'
      vertical: 'FIXED' | 'HUG' | 'FILL'
    }
    primaryAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX'
    counterAxisAlignItems?: 'MIN' | 'CENTER' | 'MAX'
    w: number
    h: number
    padding: {
      vertical: number
      horizontal: number
    }
    dropShadows: DropShadow[]
    stroke?: Stroke
  }
  text: {
    fontSize: number
    color: string
    fontWeight?: number
    textAlignHorizontal?: string
    textAlignVertical?: string
    lineHeightPx?: number
  }
}

export interface ButtonComponent extends ElementBounds {
  position: {
    x: number
    y: number
  }
  stateStyles: {
    default: ButtonStateStyle
    disabled: ButtonStateStyle
    hover: ButtonStateStyle
    active: ButtonStateStyle
  }
}

// =============================================================================
// Header Component (Optional decorative image)
// =============================================================================

export interface HeaderComponent extends ElementBounds {
  exportUrl: string
}

// =============================================================================
// Text Element Component
// =============================================================================

/**
 * Generic text element with position, styling, and typography.
 * Used for title, subtitle, ticket counts, winner entries, etc.
 */
export interface TextElement extends ElementBounds {
  fill: Fill
  stroke?: Stroke
  dropShadow?: DropShadow
  fontSize: number
  fontWeight: number
  /** Optional text alignment - defaults to 'center' */
  align?: TextAlign
}

// =============================================================================
// Countdown Timer Component
// =============================================================================

export type CountdownSlot = ElementBounds

export interface CountdownBackground extends ElementBounds {
  exportUrl: string
}

export interface CountdownComponent {
  background: CountdownBackground
  glyphUrls: Record<string, string> // '0'-'9' and ':'
  slots: CountdownSlot[]
  /** Optional date text element for displaying draw datetime when countdown > 99:59:59 */
  date?: TextElement
}

// =============================================================================
// Ticket Panel Components
// =============================================================================

export interface TicketProgressBar extends ElementBounds {
  track: {
    fill: Fill
    cornerRadius: CornerRadius
  }
  thumb: {
    fill: Fill
    cornerRadius: CornerRadius
  }
}

export interface TicketPanelBackground extends ElementBounds {
  exportUrl: string
}

export interface TicketPanelComponent {
  background: TicketPanelBackground
  count: TextElement
  next: TextElement
  progressBar: TicketProgressBar
}

export interface TicketPanelCompactComponent {
  background: TicketPanelBackground
  count: TextElement
}

// =============================================================================
// Draw (Slot Machine) Component
// =============================================================================

export type DrawIconState = 'default' | 'first' | 'second' | 'third'

export const DRAW_ICON_STATES: DrawIconState[] = ['default', 'first', 'second', 'third']

export type DrawSlot = ElementBounds

export interface DrawBackground extends ElementBounds {
  exportUrl: string
}

export interface DrawComponent {
  background: DrawBackground
  glyphUrls: Record<DrawIconState, string>
  slots: DrawSlot[]
}

// =============================================================================
// Winners List Component
// =============================================================================

export interface WinnerEntryBackground extends ElementBounds {
  exportUrl: string
}

export interface WinnerEntryTemplate extends ElementBounds {
  background: WinnerEntryBackground
  prize: TextElement
  rank: TextElement
  name: TextElement
}

export interface WinnersListBackground extends ElementBounds {
  exportUrl: string
}

export interface WinnersListComponent extends ElementBounds {
  background: WinnersListBackground
  winner: WinnerEntryTemplate
}

// =============================================================================
// Mode Data Structures
// =============================================================================

export interface ModeBounds {
  x: number
  y: number
  w: number
  h: number
}

/**
 * Mode background with position data (center-based coordinates)
 */
export interface ModeBackground extends ElementBounds {
  exportUrl: string
}

export interface LotteryModeActive {
  bounds: ModeBounds
  background: ModeBackground
  button: ButtonComponent
  /** Optional title text element */
  title?: TextElement
  /** Optional subtitle text element */
  subtitle?: TextElement
  countdown: CountdownComponent
  ticketsNormal: TicketPanelComponent
  ticketsGolden: TicketPanelComponent
  header?: HeaderComponent
  /** Optional prizerow layout - positions for 1-4 prize items */
  prizerow?: PrizerowLayout
  /** Optional close icon position */
  close?: IconPosition
  /** Optional help icon position */
  help?: IconPosition
}

export interface LotteryModeDraw {
  bounds: ModeBounds
  background: ModeBackground
  /** Optional title text element */
  title?: TextElement
  /** Optional subtitle text element */
  subtitle?: TextElement
  ticketsNormalCompact: TicketPanelCompactComponent
  ticketsGoldenCompact: TicketPanelCompactComponent
  draw: DrawComponent
  header?: HeaderComponent
  /** Optional prizerow layout - positions for 1-4 prize items */
  prizerow?: PrizerowLayout
  /** Optional close icon position */
  close?: IconPosition
  /** Optional help icon position */
  help?: IconPosition
}

// =============================================================================
// Trophy Component (Win Mode)
// =============================================================================

/** Trophy states based on user's winning position */
export type TrophyState = 'first' | 'second' | 'third' | 'default'

/**
 * Trophy image position and export URL for a specific state.
 * x, y = center position
 * w, h = width and height
 */
export interface TrophyStateImage extends ElementBounds {
  exportUrl: string
}

/**
 * Trophy component with different images for each winning position.
 * Shows: first (1st place), second (2nd), third (3rd), default (4th+)
 */
export type TrophyComponent = Record<TrophyState, TrophyStateImage>

export interface LotteryModeWin {
  bounds: ModeBounds
  background: ModeBackground
  button: ButtonComponent
  /** Optional title text element */
  title?: TextElement
  /** Optional subtitle text element */
  subtitle?: TextElement
  winnersList: WinnersListComponent
  header?: HeaderComponent
  /** Optional prizerow layout - positions for 1-4 prize items */
  prizerow?: PrizerowLayout
  /** Optional trophy images - shows based on user's winning position */
  trophy?: TrophyComponent
  /** Optional close icon position */
  close?: IconPosition
  /** Optional help icon position */
  help?: IconPosition
}

export interface LotteryModeFail {
  bounds: ModeBounds
  background: ModeBackground
  button: ButtonComponent
  /** Optional title text element */
  title?: TextElement
  /** Optional subtitle text element */
  subtitle?: TextElement
  countdown: CountdownComponent
  winnersList: WinnersListComponent
  header?: HeaderComponent
  /** Optional close icon position */
  close?: IconPosition
  /** Optional help icon position */
  help?: IconPosition
}

// =============================================================================
// Main Export Structure
// =============================================================================

// =============================================================================
// Prizerow & Prizeitem Types
// =============================================================================

/**
 * Position and size of a prizeitem within the prizerow.
 * x, y = center-based coordinates relative to mode frame
 * w, h = width and height
 */
export type PrizeItemPosition = ElementBounds

/**
 * Prizerow layout mapping: number of items to their positions.
 * Positions are pre-calculated for 1, 2, 3, or 4 items.
 */
export type PrizerowLayout = Record<'1' | '2' | '3' | '4', PrizeItemPosition[]>

/**
 * Background styling for prizeitem (from meta.prizeitem.background)
 */
export interface PrizeitemBackground extends ElementBounds {
  exportUrl: string
}

/**
 * Text styling for prizeitem label (from meta.prizeitem.text)
 */
export interface PrizeitemText extends ElementBounds {
  fill: Fill
  stroke?: Stroke
  dropShadow?: DropShadow
  fontSize: number
  fontWeight: number
}

/**
 * Icon bounds for prizeitem (from meta.prizeitem.icon)
 * The actual icon is provided by the app, not the theme.
 */
export type PrizeitemIcon = ElementBounds

/**
 * Shared styling for all prizeitems, extracted from meta.prizeitem.
 * All positions are relative to the prizeitem's own bounds.
 */
export interface PrizeitemMeta {
  background: PrizeitemBackground
  text: PrizeitemText
  icon: PrizeitemIcon
}

/**
 * Themed prize icons from meta.icons.
 * Keys: 'sc', 'gc', 'freespins'
 */
export interface PrizeIconExport {
  exportUrl: string
}

export interface MetaIcons {
  sc?: PrizeIconExport
  gc?: PrizeIconExport
  freespins?: PrizeIconExport
}

/**
 * Close/Help icon metadata from meta section (shared across modes)
 * Contains the image dimensions and export URL
 */
export interface IconMeta {
  /** Width of the icon in original coordinates */
  w: number
  /** Height of the icon in original coordinates */
  h: number
  /** Export URL for the icon image file */
  exportUrl: string
}

/**
 * Close/Help icon position within a mode (x, y only, no dimensions)
 * Position is in original Figma coordinates (center-based)
 */
export interface IconPosition {
  x: number
  y: number
}

// =============================================================================
// Modal 9-Slice Types (Themed Modal)
// =============================================================================

/**
 * A single piece of the 9-slice modal frame.
 * Position is relative to original modal dimensions.
 */
export interface Modal9SlicePiece extends ElementBounds {
  /** Export URL for this slice image */
  exportUrl: string
}

/**
 * Text style for modal content (title, text, link).
 * Does not include position - text flows in content area.
 */
export interface ModalTextStyle {
  fill: Fill
  stroke?: Stroke
  dropShadow?: DropShadow
  fontSize: number
  fontWeight: number
}

/**
 * Close button metadata for the modal.
 * Position is relative to original modal dimensions (from top-left).
 */
export interface ModalCloseData extends ElementBounds {
  exportUrl: string
}

/**
 * Complete modal metadata from meta.modal in positions_full.json.
 * Uses 9-slice scaling for the frame.
 */
export interface ModalMeta {
  /** Original modal dimensions from Figma */
  w: number
  h: number
  /** 9-slice pieces - corners + edges + center */
  tl: Modal9SlicePiece
  t: Modal9SlicePiece
  tr: Modal9SlicePiece
  l: Modal9SlicePiece
  c: Modal9SlicePiece
  r: Modal9SlicePiece
  bl: Modal9SlicePiece
  b: Modal9SlicePiece
  br: Modal9SlicePiece
  /** Text styles */
  title?: ModalTextStyle
  text?: ModalTextStyle
  link?: ModalTextStyle
  /** Close button */
  close?: ModalCloseData
}

/**
 * Extracted modal assets (blob URLs).
 * All 9 slice pieces plus close button image.
 */
export interface ExtractedModalAssets {
  /** 9-slice images as blob URLs */
  slices: {
    tl: string
    t: string
    tr: string
    l: string
    c: string
    r: string
    bl: string
    b: string
    br: string
  }
  /** Close button image as blob URL */
  closeIcon?: string
}

/**
 * Prize types that can be displayed in the prizerow.
 * Ordered: GC -> SC -> FREE_SPINS -> RANDOM_REWARD -> XP
 */
export type LotteryPrizeType = 'GC' | 'SC' | 'FREE_SPINS' | 'RANDOM_REWARD' | 'XP'

/**
 * A prize to be displayed in the prizerow.
 */
export interface LotteryPrize {
  type: LotteryPrizeType
  /** Amount/count for the prize */
  amount: number
  /** Display name (e.g., "StarPoints" for XP, "Mystery Wheel" for RANDOM_REWARD) */
  displayName?: string
  /** Optional icon URL override */
  iconUrl?: string
}

export interface LotteryExport {
  lotteryId: string
  frameSize: { w: number; h: number }
  /** Optional meta section containing shared styling */
  meta?: {
    /** Shared styling for prizeitem components */
    prizeitem?: PrizeitemMeta
    /** Themed prize icons (sc, gc, freespins) */
    icons?: MetaIcons
    /** Close icon metadata (dimensions and export URL) */
    close?: IconMeta
    /** Help icon metadata (dimensions and export URL) */
    help?: IconMeta
    /** Modal theming with 9-slice frame and text styles */
    modal?: ModalMeta
    /** Particle image filenames for firework celebration effect */
    particles?: string[]
  }
  modes: {
    active: LotteryModeActive
    draw: LotteryModeDraw
    win: LotteryModeWin
    fail: LotteryModeFail
  }
  countdownGlyphs: Record<string, string>
  drawGlyphs: Record<DrawIconState, string>
  exportedAt: string
  metadata: {
    version: string
    exportFormat: string
  }
}

// =============================================================================
// Extracted Assets (Runtime)
// =============================================================================

export interface ExtractedLotteryAssets {
  lotteryData: LotteryExport
  modeBackgrounds: Record<LotteryMode, string>
  countdownGlyphs: Record<string, string> // blob URLs
  drawGlyphs: Record<string, string> // blob URLs
  ticketBackgrounds: {
    normal: string
    golden: string
    normalCompact: string
    goldenCompact: string
  }
  countdownBackgrounds: {
    active: string
    fail: string
  }
  drawBackground: string
  winnersListBackgrounds: {
    win: {
      header: string
      entry: string
    }
    fail: {
      header: string
      entry: string
    }
  }
  /** Optional header images per mode */
  headers?: Partial<Record<LotteryMode, string>>
  /** Optional prizeitem background image (blob URL) */
  prizeitemBackground?: string
  /** Themed prize icons (blob URLs) keyed by type: 'sc', 'gc', 'freespins' */
  prizeIcons?: Partial<Record<'sc' | 'gc' | 'freespins', string>>
  /** Trophy images for win mode (blob URLs) keyed by state: 'first', 'second', 'third', 'default' */
  trophyImages?: Partial<Record<TrophyState, string>>
  /** Close icon image (blob URL) */
  closeIcon?: string
  /** Help icon image (blob URL) */
  helpIcon?: string
  /** Modal assets (9-slice images and close button) */
  modalAssets?: ExtractedModalAssets
  /** Particle images for firework celebration (blob URLs) */
  particleImages?: string[]
}

// =============================================================================
// Runtime State Types
// =============================================================================

export interface Winner {
  position: number
  displayName: string
  /** Prize amount (GC - main currency) */
  amount: number
  /** Secondary prize amount (SC) */
  scAmount: number
  /** Free spins won */
  freeSpins: number
  isCurrentUser: boolean
}

export type DrawOutcome = 'win' | 'near_miss' | 'no_win'
