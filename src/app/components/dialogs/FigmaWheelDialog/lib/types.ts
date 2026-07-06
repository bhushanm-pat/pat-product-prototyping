/**
 * Type definitions for Figma Wheel Dialog
 *
 * These types define the structure of wheel data exported from the Figma plugin.
 * Adapted from wheel-exporter-test for use in the PlayFame mock.
 */

// ============================================================================
// Component State Types
// ============================================================================

/** Visual states for the header component */
export type HeaderState = 'active' | 'success' | 'fail'

/** Visual states for the spin button component */
export type ButtonSpinState = 'default' | 'spinning'

/** Segment type identifiers */
export type WheelSegmentKind = 'odd' | 'even' | 'nowin' | 'jackpot'

/** Wheel spin states */
export type WheelState = 'IDLE' | 'SPINNING' | 'COMPLETE'

/** Result view mode types */
export type ResultViewMode = 'Win Free' | 'Win Purchase' | 'No Win'

// ============================================================================
// Color and Gradient Types
// ============================================================================

export interface GradientStop {
  color: string
  position: number
}

export interface GradientVector {
  x: number
  y: number
}

export interface GradientHandle {
  x: number
  y: number
}

export type GradientTransform = readonly [readonly [number, number, number], readonly [number, number, number]]

export interface Gradient {
  type: 'linear' | 'radial' | 'angular' | 'diamond'
  stops: GradientStop[]
  transform: GradientTransform
  rotation: number
  handleOrigin?: GradientHandle
  handleVectors?: readonly GradientVector[]
}

export interface Fill {
  type: 'solid' | 'gradient'
  color?: string
  gradient?: Gradient
}

export interface DropShadow {
  x: number
  y: number
  blur: number
  spread?: number
  color: string
}

// ============================================================================
// Wheel Segment Style Types
// ============================================================================

export interface WheelSegmentStrokeStyle {
  width: number
  fill: Fill
}

export interface WheelSegmentTextStyle {
  fill?: Fill
  stroke?: {
    width: number
    color?: string
    fill?: Fill
  }
  dropShadows?: DropShadow[]
}

export interface WheelSegmentVectorStyle {
  fill?: Fill
  stroke?: WheelSegmentStrokeStyle
}

export interface WheelSegmentTypeStyles {
  outer: WheelSegmentVectorStyle
  text?: WheelSegmentTextStyle
}

export type WheelSegmentStyles = Partial<Record<WheelSegmentKind, WheelSegmentTypeStyles>>

// ============================================================================
// Positioning and Bounds Types
// ============================================================================

export interface ImageBounds {
  x: number
  y: number
  w: number
  h: number
  rotation?: number
}

export interface WheelElementBounds {
  x: number
  y: number
  w: number
  h: number
}

// ============================================================================
// Wheel Component Types
// ============================================================================

export interface HeaderComponent {
  stateBounds: {
    active: ImageBounds
    success: ImageBounds
    fail: ImageBounds
  }
  activeImg: string
  successImg: string
  failImg: string
}

export interface WheelOverlay {
  bounds: WheelElementBounds
  img: string
}

export interface ButtonSpinComponent {
  stateBounds: {
    default: ImageBounds
    spinning: ImageBounds
  }
  defaultImg: string
  spinningImg: string
}

export interface CenterComponent {
  x: number
  y: number
  radius: number
}

export interface PointerComponent {
  bounds: ImageBounds
  img: string
}

export interface LightsComponent {
  color: string
  positions: Array<{
    x: number
    y: number
  }>
}

// ============================================================================
// Rewards Component Types
// ============================================================================

export interface RewardsBackgroundStyle {
  position?: { x: number; y: number }
  dimensions?: { width: number; height: number }
  borderRadius: number
  backgroundFill: Fill
  padding?: { vertical: number; horizontal: number }
  dropShadows?: Array<{
    x: number
    y: number
    blur: number
    spread: number
    color: string
  }>
  stroke?: {
    width: number
    color?: string
    fill?: Fill
  }
}

export interface RewardsPrizeTextStyle {
  label: string
  fill: Fill
  stroke?: { width: number; color: string }
  dropShadows?: Array<{
    x: number
    y: number
    blur: number
    color: string
  }>
}

export interface RewardsPrizeImage {
  label: string
  img: string
}

export interface RewardsButtonStyle {
  frame: {
    borderRadius: number
    backgroundFill: Fill
    dimensions?: { width: number; height: number }
    padding: { vertical: number; horizontal: number }
    dropShadows?: Array<{
      x: number
      y: number
      blur: number
      spread: number
      color: string
    }>
    stroke?: { width: number; color: string }
  }
  text: {
    fontSize: number
    color: string
    fontWeight: number
    lineHeightPx?: number
  }
}

export interface RewardsComponent {
  backgrounds?: {
    highlight?: RewardsBackgroundStyle
    default?: RewardsBackgroundStyle
  }
  button?: {
    stateStyles?: {
      default?: RewardsButtonStyle
      disabled?: RewardsButtonStyle
      hover?: RewardsButtonStyle
      active?: RewardsButtonStyle
    }
  }
  prizes?: {
    texts?: {
      gcTitle?: RewardsPrizeTextStyle
      gcValue?: RewardsPrizeTextStyle
      scTitle?: RewardsPrizeTextStyle
      scValue?: RewardsPrizeTextStyle
      plus?: RewardsPrizeTextStyle
      freeSpins?: RewardsPrizeTextStyle
      freeSpinsValue?: RewardsPrizeTextStyle
      freeSpinsLabel?: RewardsPrizeTextStyle
      [key: string]: RewardsPrizeTextStyle | undefined
    }
    images?: {
      gc?: RewardsPrizeImage
      sc?: RewardsPrizeImage
      purchase?: RewardsPrizeImage
      [key: string]: RewardsPrizeImage | undefined
    }
  }
}

// ============================================================================
// Main Wheel Export Format
// ============================================================================

export interface WheelExport {
  wheelId: string
  frameSize: {
    width: number
    height: number
  }
  background: {
    exportUrl: string
  }
  header?: HeaderComponent
  wheelBg?: WheelOverlay
  wheelTop1?: WheelOverlay
  wheelTop2?: WheelOverlay
  buttonSpin?: ButtonSpinComponent
  center?: CenterComponent
  pointer?: PointerComponent
  lights?: LightsComponent
  segments?: WheelSegmentStyles
  rewards?: RewardsComponent
  exportedAt: string
  metadata: {
    exportFormat?: string
    version: string
  }
}

// ============================================================================
// Extracted Assets from ZIP
// ============================================================================

export interface ExtractedAssets {
  wheelData: WheelExport
  backgroundImage?: string
  headerImages?: {
    active?: string
    success?: string
    fail?: string
  }
  wheelBgImage?: string
  wheelTop1Image?: string
  wheelTop2Image?: string
  buttonSpinImages?: {
    default?: string
    spinning?: string
  }
  pointerImage?: string
  rewardsPrizeImages?: {
    gc?: string
    sc?: string
    purchase?: string
    [key: string]: string | undefined
  }
}

// ============================================================================
// Component Visibility
// ============================================================================

export interface ComponentVisibility {
  background: boolean
  header: boolean
  wheelBg: boolean
  wheelTop1: boolean
  wheelTop2: boolean
  lights: boolean
  buttonSpin: boolean
  center: boolean
  pointer: boolean
  segments: boolean
}

// ============================================================================
// Button State (for result view)
// ============================================================================

export type ButtonState = 'default' | 'disabled' | 'hover' | 'active'

// ============================================================================
// Reward Row Types
// ============================================================================

export type RewardRowType =
  'gcsc' | 'gc' | 'sc' | 'freeSpins' | 'xp' | 'pack' | 'frame' | 'avatar' | 'rr' | 'fail' | 'purchase'

export interface RewardRowData {
  type: RewardRowType
  gcValue?: string
  scValue?: string
  value?: string
  label?: string
}
