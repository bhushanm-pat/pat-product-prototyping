/**
 * Random Reward Types
 *
 * Types matching production MiniGameRewardsInfo from
 * @patrianna-ui-features/random-rewards OpenAPI specification.
 *
 * The random reward system uses a Wheel of Fortune mini-game
 * where users spin to win one of 3-8 prizes on the wheel segments.
 */

import { formatCompact } from '@/app/utils/formatUtils'
import { getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'
// guard removed — using explicit null checks

/** Status of a random reward instance */
export type RandomRewardStatus = 'assigned' | 'completed' | 'expired' | 'retracted'

/** Feature keys for different prize types */
export type PrizeFeatureKey =
  | 'gc'
  | 'sc'
  | 'free_spin'
  | 'purchase_offer'
  | 'no_win'
  | 'xp_variant'
  | 'collectible_pack'
  | 'avatar_frame'
  | 'avatar'
  | 'random_reward'

/**
 * A prize that can be won from a wheel segment.
 * Each segment can contain one or more prizes.
 */
export interface Prize {
  code: string
  featureKey: PrizeFeatureKey
  data?: {
    gcAmount?: number
    scAmount?: number
    freeSpinsPrizeInfo?: {
      bonusCode: string
      productCode: string
      provider?: string
      count: number
    }
    purchaseOfferInfo?: {
      offerTemplateCode: string
      discount: number
      price?: number
    }
    xpAmount?: number
    variantCode?: string
    variantName?: string
    /** Large icon URL for xp_variant display */
    iconUrlLg?: string
    /** Small icon URL for xp_variant display */
    iconUrlSm?: string
    /** Pack type for collectible_pack prizes */
    collectiblePackType?: string
    /** Avatar frame id for avatar_frame prizes */
    avatarFrameId?: string
    /** Avatar catalog id for avatar prizes */
    avatarId?: string
  }
}

/**
 * A single wheel segment (prize table item).
 * The wheel displays 3-8 segments.
 */
export interface PrizeTableItem {
  code: string
  /** Display name for this segment */
  name: string
  /** Position on wheel (0-based, determines visual order) */
  rank: number
  /** Probability weight (not used client-side, server determines winner) */
  probability: number
  /** Prizes awarded if this segment wins */
  prizes: Prize[]
}

/**
 * Prize table containing all wheel segments.
 * Must contain 3-8 items for a valid wheel.
 */
export interface PrizeTable {
  code: string
  items: PrizeTableItem[]
}

/**
 * Complete random reward (mini-game instance).
 * Matches production MiniGameRewardsInfo type.
 */
export interface RandomReward {
  /** Unique reward instance ID */
  code: string
  /** Current status */
  status: RandomRewardStatus

  /** Display name shown in dialogs */
  displayName: string
  /** Short name for inbox notifications */
  shortDisplayName: string

  /** Icon URLs */
  iconSmallClosed: string
  iconLargeClosed: string
  iconSmallOpen: string
  iconLargeOpen: string
  shopIconSmall?: string
  shopIconLarge?: string
  rewardDrawerIconSmall?: string
  rewardDrawerIconLarge?: string

  /** Whether reward has time limit */
  timeLimited: boolean
  /** Terms and conditions URL */
  termUrl: string
  /** Tagline shown in placement popup */
  displayTagline: string

  /** Where this reward can be displayed */
  placementTypes: Array<{
    code: string
    featureKey: string
  }>

  /** Mini-game type (always 'wheel_of_fortune' for now) */
  gameType: {
    code: string
    featureKey: 'wheel_of_fortune'
  }

  /** Wheel segments (3-8 items) */
  prizeTable: PrizeTable
  /** Pre-determined winning segment index (0-based) */
  winningItemIndex: number

  /** Links reward to source (e.g., quest milestone) */
  requestId: string
  sourceReference?: string

  /** Theme identifier for wheel styling */
  theme?: string
  /** Theme customization data */
  themeData?: WheelThemeData

  /** Timestamps in milliseconds */
  createdAt: number
  expiresAt: number
}

/**
 * Wheel theme customization data.
 * Matches production FigmaWheelInfo/MiniGameThemeInfo.
 */
export interface WheelThemeData {
  name?: string
  featureKey?: string
  code?: string
  /** JSON string with detailed theme config */
  detailsJson?: string
}

/**
 * Segment data for wheel rendering.
 * Derived from PrizeTableItem for UI display.
 */
export interface WheelSegment {
  /** Segment index (0-based) */
  index: number
  /** Display label(s) for this segment */
  labels: string[]
  /** Optional icon key (gc, sc, purchase_offer, etc.) */
  iconKey?: PrizeFeatureKey
  /** Background color for segment */
  backgroundColor?: string
  /** Text color for segment */
  textColor?: string
}

/**
 * Props for wheel component configuration.
 */
export interface WheelConfig {
  /** Segment data derived from prizeTable */
  segments: WheelSegment[]
  /** Winning segment index */
  winIndex: number
  /** Callback when spin completes */
  onSpinEnd?: () => void
  /** Icon configuration */
  icons?: Record<string, { src: string; w: number; h: number }>
  /** Celebration image sources */
  celebrationSrcSet?: string[]
  /** Spin button text */
  spinButtonText?: string
  /** Whether currently spinning */
  isSpinning?: boolean
}

/**
 * Result of completing the mini-game.
 */
export interface WheelResult {
  /** The prize table item that was won */
  wonItem: PrizeTableItem
  /** Index of won segment */
  wonIndex: number
  /** Prizes from the won segment */
  prizes: Prize[]
}

// =============================================================================
// HELPER FUNCTIONS
// =============================================================================

/**
 * Converts a PrizeTableItem to a display label for the wheel segment.
 */
export function getPrizeLabel(item: PrizeTableItem): string {
  if (!item.prizes.length) return item.name

  const prize = item.prizes[0]
  if (!prize) return item.name

  switch (prize.featureKey) {
    case 'gc':
      return `GC ${formatCompact(prize.data?.gcAmount ?? 0)}`
    case 'sc':
      return `SC ${formatCompact(prize.data?.scAmount ?? 0)}`
    case 'free_spin':
      return `${String(prize.data?.freeSpinsPrizeInfo?.count ?? 0)} Spins`
    case 'purchase_offer':
      return `${String(prize.data?.purchaseOfferInfo?.discount ?? 0)}% Off`
    case 'xp_variant':
      return `${formatCompact(prize.data?.xpAmount ?? 0)} XP`
    case 'collectible_pack':
      return 'Card Pack'
    case 'avatar_frame':
      return 'Avatar Frame'
    case 'avatar':
      return 'Avatar'
    case 'no_win':
      return 'No Win'
    default:
      return item.name
  }
}

/**
 * Converts PrizeTable to WheelSegment array for rendering.
 */
export function getPrizeTableItemsByRank(prizeTable: PrizeTable): PrizeTableItem[] {
  return [...prizeTable.items].sort((a, b) => a.rank - b.rank)
}

/**
 * Returns the winning item by segment index after rank-ordering the table.
 */
export function getPrizeTableItemByWinningIndex(
  prizeTable: PrizeTable,
  winningItemIndex: number,
): PrizeTableItem | null {
  return getPrizeTableItemsByRank(prizeTable).at(winningItemIndex) ?? null
}

/**
 * Converts PrizeTable to WheelSegment array for rendering.
 */
export function prizeTableToSegments(prizeTable: PrizeTable): WheelSegment[] {
  return getPrizeTableItemsByRank(prizeTable).map((item, index) => {
    const prize = item.prizes[0]
    return {
      index,
      labels: [getPrizeLabel(item)],
      iconKey: prize?.featureKey,
    }
  })
}

// =============================================================================
// CONSTANTS
// =============================================================================

/** Minimum number of wheel segments */
export const MIN_WHEEL_SEGMENTS = 3

/** Maximum number of wheel segments */
export const MAX_WHEEL_SEGMENTS = 8

/** Default wheel segment colors (alternating) */
export const DEFAULT_SEGMENT_COLORS = [
  { background: '#9b59b6', text: '#ffffff' },
  { background: '#2c3e50', text: '#ffffff' },
  { background: '#e74c3c', text: '#ffffff' },
  { background: '#3498db', text: '#ffffff' },
  { background: '#f39c12', text: '#ffffff' },
  { background: '#1abc9c', text: '#ffffff' },
  { background: '#8e44ad', text: '#ffffff' },
  { background: '#27ae60', text: '#ffffff' },
]

/** Default prize icons - uses locally stored images */
export const DEFAULT_PRIZE_ICONS: Record<string, { src: string; w: number; h: number }> = {
  gc: {
    src: '/assets/images/icons/goldcoins.webp',
    w: 24,
    h: 24,
  },
  sc: {
    src: '/assets/images/icons/sc.webp',
    w: 24,
    h: 24,
  },
  free_spin: {
    src: '/assets/images/rewards/free-spins.webp',
    w: 24,
    h: 24,
  },
  purchase_offer: {
    src: '/assets/images/random-rewards/wheel/present.webp',
    w: 24,
    h: 24,
  },
  xp_variant: {
    src: '/assets/images/rewards/badge.webp',
    w: 24,
    h: 24,
  },
  collectible_pack: {
    src: '/assets/images/cards/packs/card-pack-basic.webp',
    w: 24,
    h: 24,
  },
  avatar_frame: {
    src: '/assets/images/rewards/badge.webp',
    w: 24,
    h: 24,
  },
  avatar: {
    src: getDefaultRewardAvatarSrc(),
    w: 24,
    h: 24,
  },
  random_reward: {
    src: '/assets/images/random-rewards/icons/icon-small-closed.webp',
    w: 24,
    h: 24,
  },
}
