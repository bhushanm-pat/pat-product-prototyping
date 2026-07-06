/**
 * Instant (Flash) Offer Types
 *
 * Campaign-based model: a campaign is a time-bounded configuration containing
 * per-tier offer configs, each linking to an existing purchase offer template.
 *
 * All product values (price, GC, SC, free spins, random rewards) live on the
 * purchase offer template. The tier config only adds display text and TTL.
 */

/* ============================================
   PURCHASE OFFER TEMPLATE (mock of platform OfferInfo)
   ============================================ */

/** Mirrors the platform's OfferInfo — the canonical purchase offer product. */
export interface PurchaseOfferTemplate {
  code: string
  price: number
  oldPrice?: number
  currency: string
  gcAmount: number
  scAmount: number
  /** Tags like "10 Free Spins" — parsed by the resolver */
  tags?: string[]
  /** Random reward code — presence means the offer includes a random reward */
  externalRewardCode?: string
}

/* ============================================
   INSTANT OFFER CAMPAIGN
   ============================================ */

/** Per-campaign guardrail settings. */
export interface InstantOfferSettings {
  cooldownMinutes: number
  dailyCap: number
  totalCap: number | null
  /** How long an offer is held for the user to come online and see it (hours, 1-168). */
  validityWindowHours: number
  /** How long a claimed offer remains buyable after Buy Now. */
  claimExpirySeconds: number
}

/**
 * Offer config for a single tier within a campaign.
 * All product values come from the linked purchase offer template.
 */
export interface TierOfferConfig {
  lowerBound: number
  upperBound: number
  linkedOfferTemplateCode: string
  title: string
  tagline: string
  ttlSeconds: number
}

/** A time-bounded instant offer campaign. */
export interface InstantOfferCampaign {
  code: string
  name: string
  startDate: string
  endDate: string | null
  isActive: boolean
  settings: InstantOfferSettings
  tierConfigs: TierOfferConfig[]
}

/* ============================================
   REWARD ITEM (generic reward for the grid)
   ============================================ */

/** Reward types that can appear in the offer grid. */
export type RewardType = 'gc' | 'sc' | 'free-spins' | 'random-reward'

/** A single reward item displayed in the offer grid. */
export interface RewardItem {
  type: RewardType
  /** Display label below the amount (e.g. "Gold Coins", "Free Sweepstake Coins") */
  label: string
  /** Formatted display amount (e.g. "500,000", "20.00", "10") */
  amount: string
  /** Path to the icon image */
  icon: string
}

/* ============================================
   RESOLVED FLASH OFFER (what the dialog receives)
   ============================================ */

/**
 * Fully resolved offer ready for display.
 *
 * Produced by reading the linked PurchaseOfferTemplate's values.
 * Free spins are parsed from tags, random reward from externalRewardCode.
 */
export interface ResolvedFlashOffer {
  instanceId: string
  /** The linked purchase offer template code (used for the actual purchase) */
  offerCode: string
  /** Analytics-facing template code. Mirrors `offerCode` for this mock. */
  templateCode: string
  title: string
  tagline: string
  gcAmount: number
  scAmount: number
  price: number
  currency: string
  oldPrice?: number
  /** Parsed from template tags (e.g. "10 Free Spins" -> 10) */
  freeSpins?: number
  /** True when the template has an externalRewardCode */
  hasRandomReward?: boolean
  /** Reward items for the offer grid, built by the resolver */
  rewards: RewardItem[]
  ttlSeconds: number
  tier: number
  tierIndex: number
  lowerBound: number
  upperBound: number
  campaignCode: string
  validityWindowHours: number
  claimExpirySeconds: number
}

/* ============================================
   FLASH OFFER LIFECYCLE
   ============================================ */

/**
 * Flash offer lifecycle status.
 *
 * State machine:
 * idle -> pending -> showing -> checkout -> processing -> purchased -> idle
 *                    showing -> expired -> idle
 *                    showing -> dismissed -> idle
 */
export type FlashOfferStatus =
  'idle' | 'pending' | 'showing' | 'checkout' | 'processing' | 'purchased' | 'expired' | 'dismissed'
