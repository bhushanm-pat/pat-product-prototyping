/**
 * Shop Types
 *
 * TypeScript definitions for shop offers and coin packages.
 * Based on the native PlayFame app offer structure.
 */

export type OfferType = 'permanent' | 'one_time'

/** Offer tag - can be any string (common values: 'special_offer', 'vip_offer', 'MEGA 1ST PURCHASE OFFER') */
export type OfferTag = string

/**
 * Special event offer configuration for enhanced display.
 */
export interface SpecialEventOffer {
  iconImageUrl: string
  backgroundImageUrl: string
  backgroundBorder: string
}

/**
 * Shop offer as received from the API.
 * Matches the structure from the real PlayFame offers endpoint.
 */
export interface ShopOffer {
  /** Unique offer code identifier */
  code: string
  /** Display title for the offer */
  title: string
  /** Amount of Gold Coins in the package */
  goldMoney: number
  /** Amount of Sweepstakes Coins (free bonus) */
  sweepstakeMoney?: number
  /** Current price in the specified currency */
  price: number
  /** Original price before discount (for special offers) */
  oldPrice?: number
  /** Currency code (e.g., "USD") */
  currency: string
  /** Base price (same as price for most offers) */
  basePrice: number
  /** Base currency code */
  baseCurrency: string
  /** Original base price before discount */
  baseOldPrice?: number
  /** Platform this offer is for */
  platform: 'web' | 'ios' | 'android'
  /** Whether this is a permanent or one-time offer */
  offerType: OfferType
  /** Display priority (lower = higher priority) */
  priority: number
  /** Whether to show sticky bar for this offer */
  showStickybar: boolean
  /** Whether to show time remaining */
  showTimeLeft: boolean
  /** Number of free spins included (0 if none) */
  freeSpins: number
  /** Tags for categorization and display */
  tags: OfferTag[]
  /** VIP level required (0 = no requirement) */
  vipLevel: number
  /** VIP points earned from purchase */
  vipPoints: number
  /** Banner image URL for homepage display */
  homepageBannerImageUrl: string
  /** Banner image URL for offer display */
  bannerImageUrl: string
  /** Pop-up modal image URL */
  popUpImageUrl: string
  /** Special offer page URL */
  specialOfferUrl: string
  /** Special event configuration */
  specialEventOffer: SpecialEventOffer
}

/**
 * Badge type for shop tiles based on offer amount and tags.
 */
export type BadgeType =
  | 'medal' // For special offers
  | 'ruby' // For VIP offers
  | 'coins' // For regular gold coin offers

/**
 * Processed offer for display in shop tiles.
 * Adds computed properties for UI rendering.
 */
export interface ProcessedShopOffer extends ShopOffer {
  /** Badge type to display on the tile */
  badgeType: BadgeType
  /** Whether this is a VIP offer */
  isVip: boolean
  /** Whether this is a special offer */
  isSpecial: boolean
  /** Header text to display on the tile */
  headerText: string
  /** Formatted GC amount (e.g., "10,000") */
  formattedGoldCoins: string
  /** Formatted SC amount (e.g., "SC 5.00") */
  formattedSweepCoins?: string
  /** Formatted price (e.g., "$4.99") */
  formattedPrice: string
  /** Formatted old price for strikethrough */
  formattedOldPrice?: string
}
