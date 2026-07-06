/**
 * Shop New Types
 *
 * TypeScript definitions for the redesigned shop page (/shop-new).
 * Covers grid packages, bundles, card packs, bonus wheel, and daily reward.
 */

/** Offer tier identifiers, ordered by price ascending */
export type ShopNewTier = 'micro' | 'small' | 'mid' | 'standard' | 'large' | 'premium'

/** Badge types for visual differentiation */
export type ShopNewBadge = 'best_value' | 'premium' | 'popular' | 'starter' | 'limited' | 'best_bundle'

/** Offer composition pattern */
export type CompositionType = 'gc_only' | 'gc_sc' | 'gc_sc_fs' | 'gc_sc_wheel' | 'gc_sc_cards' | 'gc_sc_fs_wheel_cards'

/** Card pack rarity levels */
export type CardRarity = 'common' | 'rare' | 'epic' | 'legendary'

/** Coin pile image level (1 = few coins, 6 = overflowing treasure chest) */
export type CoinImageLevel = 1 | 2 | 3 | 4 | 5 | 6

/**
 * Card pack configuration for offers that include collectible cards.
 */
export interface CardPackConfig {
  /** Rarity tier of the pack */
  rarity: CardRarity
  /** Number of cards in the pack */
  cardCount: number
  /** Minimum guaranteed rarity of one card */
  guaranteedRarity: CardRarity
}

/**
 * A single revealed card from a pack opening.
 */
export interface RevealedCard {
  id: string
  name: string
  rarity: CardRarity
  /** Image URL or identifier */
  imageKey: string
}

/**
 * Individual component value within a bundle breakdown.
 */
export interface ComponentValue {
  /** Display label (e.g., "80K Gold Coins") */
  label: string
  /** Estimated standalone value in dollars */
  estimatedValue: number
}

/**
 * Bonus wheel reward segment configuration.
 */
interface WheelRewardBase {
  /** Amount of reward (0 for avatar_frame) */
  amount: number
  /** Display label (e.g., "+5,000 Gold Coins") */
  label: string
  /** Probability of landing on this segment (0-1, all segments sum to 1) */
  probability: number
  /** Segment background color (CSS color string) */
  color: string
}

/** Gold Coin wheel reward segment. */
export interface WheelRewardGC extends WheelRewardBase {
  /** Type of reward */
  type: 'gc'
}

/** Sweepstakes Coin wheel reward segment. */
export interface WheelRewardSC extends WheelRewardBase {
  /** Type of reward */
  type: 'sc'
}

/** Combined Gold Coin and Sweepstakes Coin wheel reward segment. */
export interface WheelRewardGCSC extends WheelRewardBase {
  /** Type of reward */
  type: 'gc_sc'
  /** Free Sweepstakes Coins awarded with the Gold Coins */
  scAmount: number
}

/** Free spins wheel reward segment. */
export interface WheelRewardSpins extends WheelRewardBase {
  /** Type of reward */
  type: 'spins'
}

/** Avatar frame wheel reward segment. */
export interface WheelRewardAvatarFrame extends WheelRewardBase {
  /** Type of reward */
  type: 'avatar_frame'
}

/** Bonus wheel reward segment configuration. */
export type WheelReward = WheelRewardGC | WheelRewardSC | WheelRewardGCSC | WheelRewardSpins | WheelRewardAvatarFrame

/**
 * Daily free reward configuration.
 */
export interface DailyRewardConfig {
  /** Gold Coins awarded daily */
  gcAmount: number
  /** Free Sweepstake Coins awarded daily */
  scAmount: number
  /** UTC hour when the daily reward resets (0-23) */
  resetHour: number
}

/**
 * Base shop offer for the 3x2 grid packages.
 */
export interface ShopNewOffer {
  /** Unique identifier */
  id: string
  /** Pricing tier */
  tier: ShopNewTier
  /** Display title */
  title: string
  /** Price in dollars */
  price: number
  /** Original price for strikethrough display */
  oldPrice?: number
  /** Currency code */
  currency: string

  /** Gold Coins included */
  goldCoins: number
  /** Free Sweepstake Coins included (0 if none) */
  sweepstakeCoins: number
  /** Free spins included (0 if none) */
  freeSpins: number

  /** Card packs included (empty array if none) */
  cardPacks: CardPackConfig[]
  /** Whether a bonus wheel spin is included */
  hasWheel: boolean
  /** Wheel reward segments (only if hasWheel is true) */
  wheelRewards?: WheelReward[]

  /** Badge to display on the card */
  badge?: ShopNewBadge
  /** Coin pile image level (1-6) */
  coinImageLevel: CoinImageLevel
  /** Bonus percentage vs base tier (e.g., 81 for "+81% value") */
  bonusPercentage: number
  /** Gold Coins per dollar */
  valuePerDollar: number

  /** Unix timestamp when offer expires (undefined = permanent) */
  expiresAt?: number
  /** Whether this offer rotates on a daily/weekly cycle */
  isRotating?: boolean

  /** Offer composition pattern */
  compositionType: CompositionType

  /** Position in the 3x2 grid (1-6), 0 for non-grid offers */
  gridPosition: number
}

/**
 * Bundle offer with component value breakdown.
 */
export interface BundleOffer extends ShopNewOffer {
  /** Individual component values for the breakdown display */
  componentBreakdown: ComponentValue[]
  /** Sum of component estimated values */
  totalComponentValue: number
  /** Background image key (maps to bundle-bg-*.webp) */
  backgroundKey: 'starter' | 'vip' | 'collector'
}

/**
 * Hero banner configuration for featured offers.
 */
export interface HeroBannerConfig {
  /** Banner variant */
  variant: 'welcome' | 'daily_deal'
  /** Offer to display */
  offer: ShopNewOffer
  /** Banner title (e.g., "WELCOME BONUS") */
  title: string
  /** Banner subtitle (e.g., "3x Gold Coins — Only Available Once!") */
  subtitle: string
  /** Background image key (maps to hero-*-bg.webp) */
  backgroundKey: 'welcome' | 'daily-deal'
}

/** Header band color variant for special offer cards */
export type SpecialOfferVariant = 'welcome' | 'deal' | 'vip' | 'flash'

/**
 * Special offer card displayed in the top-of-shop carousel.
 * Wraps a ShopNewOffer with presentation metadata.
 */
export interface SpecialOfferConfig {
  /** The underlying offer data */
  offer: ShopNewOffer
  /** Header band text (e.g., "WELCOME BONUS", "FLASH SALE") */
  headerText: string
  /** Header color variant */
  variant: SpecialOfferVariant
}

/**
 * Complete shop configuration returned by data getters.
 */
export interface ShopNewConfig {
  gridPackages: ShopNewOffer[]
  bundles: BundleOffer[]
  heroBanner: HeroBannerConfig
  specialOffers: SpecialOfferConfig[]
  dailyReward: DailyRewardConfig
}
