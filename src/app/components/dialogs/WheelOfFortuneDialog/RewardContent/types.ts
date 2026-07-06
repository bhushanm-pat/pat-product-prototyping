/**
 * RewardContent Types - Matching Production
 *
 * Types for the wheel result view following production structure from:
 * frontend/patrianna-ui-features/packages/random-rewards/src/figma-wheel/types/FigmaWheelTypes.ts
 */

import type { PrizeTableItem, PrizeFeatureKey } from '@/app/types/random-reward'

// =============================================================================
// STYLE TYPES
// =============================================================================

export interface GradientStop {
  color: string
  position: number
}

export interface LinearGradient {
  type: 'linear'
  rotation: number
  stops: GradientStop[]
}

export interface Fill {
  type: 'solid' | 'gradient'
  color?: string
  gradient?: LinearGradient
}

export interface DropShadow {
  x: number
  y: number
  blur: number
  spread: number
  color: string
}

// =============================================================================
// REWARD THEME TYPES
// =============================================================================

export interface RewardsBackgroundStyle {
  borderRadius: number
  backgroundFill: Fill
  dropShadows?: DropShadow[]
  stroke?: {
    width: number
    color: string
  }
}

export interface RewardsButtonFrameStyle {
  borderRadius: number
  backgroundFill: Fill
  dropShadows?: DropShadow[]
  stroke?: {
    width: number
    color: string
  }
  padding?: {
    vertical: number
    horizontal: number
  }
}

export interface RewardsButtonTextStyle {
  fontSize: number
  color: string
  fontWeight: number
  lineHeightPx?: number
}

export interface RewardsButtonState {
  frame: RewardsButtonFrameStyle
  text: RewardsButtonTextStyle
}

export interface RewardsPrizeTextStyle {
  fill: Fill
  stroke?: {
    width: number
    color: string
  }
}

export interface RewardsTheme {
  backgrounds: {
    highlight: RewardsBackgroundStyle
    default: RewardsBackgroundStyle
  }
  button: {
    stateStyles: {
      default: RewardsButtonState
      hover: RewardsButtonState
      active: RewardsButtonState
      disabled: RewardsButtonState
    }
  }
  prizes: {
    texts: {
      gcTitle: RewardsPrizeTextStyle
      gcValue: RewardsPrizeTextStyle
      scTitle: RewardsPrizeTextStyle
      scValue: RewardsPrizeTextStyle
      freeSpins: RewardsPrizeTextStyle
      xp: RewardsPrizeTextStyle
      plus: RewardsPrizeTextStyle
      purchase: RewardsPrizeTextStyle
      fail: RewardsPrizeTextStyle
    }
  }
}

// =============================================================================
// COMPONENT PROPS
// =============================================================================

export interface RewardContentProps {
  /** Theme for styling the reward display */
  theme: RewardsTheme
  /** The prize that was won */
  winningPrize: PrizeTableItem
  /** Header images for different states */
  headerImages?: {
    active?: string
    success?: string
    fail?: string
  }
  /** Prize icons for display */
  prizeIcons?: {
    gc?: string
    sc?: string
    purchase?: string
  }
  /** Callback when closing */
  onClose: () => void
  /** Callback when claiming */
  onClaim?: () => void
}

export interface PrizeBoxProps {
  background: RewardsBackgroundStyle
  children: React.ReactNode
}

export interface ThemedButtonProps {
  theme: RewardsTheme
  onClick: () => void
  disabled?: boolean
  children: string
}

export interface GCPrizeProps {
  amount: number
  iconUrl?: string
  theme: RewardsTheme
}

export interface SCPrizeProps {
  amount: number
  iconUrl?: string
  theme: RewardsTheme
}

export interface FSPrizeProps {
  count: number
  theme: RewardsTheme
}

export interface POPrizeProps {
  discount: number
  iconUrl?: string
  theme: RewardsTheme
}

export interface XPPrizeProps {
  amount: number
  iconUrl?: string
  name?: string
  theme: RewardsTheme
}

export interface NoWinDisplayProps {
  theme: RewardsTheme
  onClose: () => void
}

export interface PlusSignProps {
  theme: RewardsTheme
}

// =============================================================================
// PRIZE KIND ENUM - Matching production
// =============================================================================

export const RandomRewardPrizeKinds = {
  FREE_SPIN: 'free_spin',
  GC: 'gc',
  SC: 'sc',
  PURCHASE_OFFER: 'purchase_offer',
  NO_WIN: 'no_win',
  XP_VARIANT: 'xp_variant',
  COLLECTIBLE_PACK: 'collectible_pack',
  AVATAR_FRAME: 'avatar_frame',
  AVATAR: 'avatar',
} as const

export type RandomRewardPrizeKind = (typeof RandomRewardPrizeKinds)[keyof typeof RandomRewardPrizeKinds]

// Helper to convert our PrizeFeatureKey to RandomRewardPrizeKind
/**
 * Provides the is Prize Kind runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export function isPrizeKind(featureKey: PrizeFeatureKey): featureKey is RandomRewardPrizeKind {
  return Object.values(RandomRewardPrizeKinds).includes(featureKey as RandomRewardPrizeKind)
}
