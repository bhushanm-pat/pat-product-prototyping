/**
 * Shop New Offer Data
 *
 * Static offer data for the redesigned shop page (/shop-new).
 * All 6 grid packages, 3 bundles, hero banner configs, and daily reward.
 *
 * Economy follows the sweepstakes business-model doc §9 at industry
 * scale: entry packages sell GC in the millions (Fortune Coins $3 = 2M GC,
 * Chumba $10 = 10M GC, $100 = 35M GC). GC-per-dollar escalates with tier
 * per shop-design playbook §3.2 (base → +19% → +59% → +78% → +98% → +138%).
 *
 * Free SC grants follow operator-viable baseline economics
 * (business-model doc §9): evergreen packages sit near 1:1 SC per
 * dollar with mild volume escalation; only the one-time first-purchase
 * offer carries a promotional 250% rate.
 */

import type {
  BundleOffer,
  DailyRewardConfig,
  HeroBannerConfig,
  ShopNewConfig,
  ShopNewOffer,
  WheelReward,
} from '@/app/types/shopNew'
import { DAILY_DEAL_OFFER_BASE, getSpecialOffers, WELCOME_OFFER_BASE } from './shop-new/specialOffers'

export { getSpecialOffers } from './shop-new/specialOffers'

/** Shared wheel rewards for offers that include a bonus wheel */
const STANDARD_WHEEL_REWARDS: WheelReward[] = [
  { type: 'gc', amount: 250_000, label: '+250,000 Gold Coins', probability: 0.3, color: 'oklch(91.3% 0.172 99)' },
  { type: 'gc', amount: 1_000_000, label: '+1,000,000 Gold Coins', probability: 0.2, color: 'oklch(78% 0.15 75)' },
  { type: 'sc', amount: 5, label: '+5 Free Sweepstake Coins', probability: 0.2, color: 'oklch(80.2% 0.192 130.7)' },
  { type: 'spins', amount: 10, label: '+10 Free SC Spins', probability: 0.15, color: 'oklch(70% 0.14 185)' },
  { type: 'spins', amount: 5, label: '+5 Free SC Spins', probability: 0.1, color: 'oklch(67% 0.17 55)' },
  { type: 'avatar_frame', amount: 0, label: 'Exclusive Avatar Frame', probability: 0.05, color: 'oklch(62% 0.16 300)' },
]

/**
 * 6 grid packages in position order (1-6).
 *
 * Grid layout (2-column mobile):
 * | Pos 1: Standard $19.99   | Pos 2: Premium $99.99 |
 * | Pos 3: Large $49.99      | Pos 4: Popular $9.99  |
 * | Pos 5: Small $4.99       | Pos 6: Starter $0.99  |
 */
const gridPackages: ShopNewOffer[] = [
  {
    id: 'pkg-standard',
    tier: 'standard',
    title: 'Standard Pack',
    price: 19.99,
    // Promotional reference price (§4.3): the pre-promo rate for this GC
    // amount before the evergreen bonus escalation was applied.
    oldPrice: 24.99,
    currency: 'USD',
    goldCoins: 9_000_000,
    sweepstakeCoins: 22,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: 'best_value',
    coinImageLevel: 4,
    bonusPercentage: 78,
    valuePerDollar: 450_225,
    compositionType: 'gc_sc',
    gridPosition: 1,
  },
  {
    id: 'pkg-premium',
    tier: 'premium',
    title: 'Mega Pack',
    price: 99.99,
    currency: 'USD',
    goldCoins: 60_000_000,
    sweepstakeCoins: 115,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: 'premium',
    coinImageLevel: 6,
    bonusPercentage: 138,
    valuePerDollar: 600_060,
    compositionType: 'gc_sc',
    gridPosition: 2,
  },
  {
    id: 'pkg-large',
    tier: 'large',
    title: 'Gold Hoard',
    price: 49.99,
    currency: 'USD',
    goldCoins: 25_000_000,
    sweepstakeCoins: 55,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: undefined,
    coinImageLevel: 5,
    bonusPercentage: 98,
    valuePerDollar: 500_100,
    compositionType: 'gc_sc',
    gridPosition: 3,
  },
  {
    id: 'pkg-mid',
    tier: 'mid',
    title: 'Coin Stash',
    price: 9.99,
    // Promotional reference price (§4.3) on the most-popular steering tier.
    oldPrice: 12.99,
    currency: 'USD',
    goldCoins: 4_000_000,
    sweepstakeCoins: 10,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: 'popular',
    coinImageLevel: 3,
    bonusPercentage: 59,
    valuePerDollar: 400_400,
    compositionType: 'gc_sc',
    gridPosition: 4,
  },
  {
    id: 'pkg-small',
    tier: 'small',
    title: 'Coin Stack',
    price: 4.99,
    currency: 'USD',
    goldCoins: 1_500_000,
    sweepstakeCoins: 5,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: undefined,
    coinImageLevel: 2,
    bonusPercentage: 19,
    valuePerDollar: 300_601,
    compositionType: 'gc_sc',
    gridPosition: 5,
  },
  {
    id: 'pkg-micro',
    tier: 'micro',
    title: 'Starter',
    price: 0.99,
    currency: 'USD',
    goldCoins: 250_000,
    sweepstakeCoins: 0,
    freeSpins: 0,
    cardPacks: [],
    hasWheel: false,
    badge: 'starter',
    coinImageLevel: 1,
    bonusPercentage: 0,
    valuePerDollar: 252_525,
    compositionType: 'gc_only',
    gridPosition: 6,
  },
]

/**
 * 3 bundle offers shown below the grid.
 *
 * Anchor pricing (`oldPrice`) is the standalone Gold Coin value only — what
 * the same GC costs at evergreen package rates. SC-bearing extras (Free SC,
 * Free SC Spins, the random reward) carry no dollar value: SC is always free
 * and is never correlated to a purchase price. Extras are framed FREE
 * (shop-design §1.7 hedonic framing; sweepstakes dual-currency rules §10.2).
 */
const bundles: BundleOffer[] = [
  {
    id: 'bundle-starter',
    tier: 'mid',
    title: 'Free SC Spins Bundle',
    price: 14.99,
    // 6M GC ≈ $14.99 at the $9.99-tier rate — GC alone covers the price, so
    // there is no honest strikethrough anchor; the extras are the pitch.
    currency: 'USD',
    goldCoins: 6_000_000,
    sweepstakeCoins: 15,
    freeSpins: 20,
    cardPacks: [{ rarity: 'rare', cardCount: 3, guaranteedRarity: 'rare' }],
    hasWheel: false,
    badge: undefined,
    coinImageLevel: 3,
    bonusPercentage: 59,
    valuePerDollar: 400_267,
    compositionType: 'gc_sc_fs',
    gridPosition: 0,
    backgroundKey: 'starter',
    componentBreakdown: [
      { label: '6,000,000 Gold Coins', estimatedValue: 14.99 },
      { label: '15 Free Sweepstake Coins', estimatedValue: 0 },
      { label: '20 Free SC Spins', estimatedValue: 0 },
      { label: '1 Gold Card Pack (3 cards, rare guaranteed)', estimatedValue: 0 },
    ],
    totalComponentValue: 14.99,
  },
  {
    id: 'bundle-vip',
    tier: 'large',
    title: 'Wheel Spin Bundle',
    price: 29.99,
    // 14M GC bought as evergreen packs: $19.99 (9M) + $9.99 (4M) + $4.99 (1.5M).
    oldPrice: 34.97,
    currency: 'USD',
    goldCoins: 14_000_000,
    sweepstakeCoins: 40,
    freeSpins: 30,
    cardPacks: [{ rarity: 'epic', cardCount: 5, guaranteedRarity: 'epic' }],
    hasWheel: true,
    wheelRewards: STANDARD_WHEEL_REWARDS,
    badge: 'best_bundle',
    coinImageLevel: 5,
    bonusPercentage: 85,
    valuePerDollar: 466_822,
    compositionType: 'gc_sc_fs_wheel_cards',
    gridPosition: 0,
    backgroundKey: 'vip',
    componentBreakdown: [
      { label: '14,000,000 Gold Coins', estimatedValue: 34.97 },
      { label: '40 Free Sweepstake Coins', estimatedValue: 0 },
      { label: '30 Free SC Spins', estimatedValue: 0 },
      { label: '1 Royal Card Pack (5 cards, epic guaranteed)', estimatedValue: 0 },
      { label: 'Random Reward Spin', estimatedValue: 0 },
    ],
    totalComponentValue: 34.97,
  },
  {
    id: 'bundle-collector',
    tier: 'premium',
    title: 'Card Collector Bundle',
    price: 79.99,
    // 45M GC at the $19.99 standard-tier rate (450.2K GC/$).
    oldPrice: 99.99,
    currency: 'USD',
    goldCoins: 45_000_000,
    sweepstakeCoins: 95,
    freeSpins: 50,
    cardPacks: [
      { rarity: 'legendary', cardCount: 5, guaranteedRarity: 'legendary' },
      { rarity: 'legendary', cardCount: 5, guaranteedRarity: 'legendary' },
    ],
    hasWheel: true,
    wheelRewards: STANDARD_WHEEL_REWARDS,
    // 'premium' (VIP), not 'limited' — the bundle is evergreen, and a
    // scarcity badge without a real expiry is fake urgency (HC-8).
    badge: 'premium',
    coinImageLevel: 6,
    bonusPercentage: 123,
    valuePerDollar: 562_570,
    compositionType: 'gc_sc_fs_wheel_cards',
    gridPosition: 0,
    backgroundKey: 'collector',
    componentBreakdown: [
      { label: '45,000,000 Gold Coins', estimatedValue: 99.99 },
      { label: '95 Free Sweepstake Coins', estimatedValue: 0 },
      { label: '50 Free SC Spins', estimatedValue: 0 },
      { label: '2 Diamond Card Packs (5 cards each, legendary guaranteed)', estimatedValue: 0 },
      { label: 'Random Reward Spin', estimatedValue: 0 },
    ],
    totalComponentValue: 99.99,
  },
]

/**
 * Welcome offer for the hero banner (first-purchase users).
 *
 * Shares its economy + presentation values with the shop carousel's
 * `special-welcome` offer via `WELCOME_OFFER_BASE` (the dedicated
 * `specialOffers` module owns the literals); this hero variant only overrides
 * the `id`.
 */
const welcomeHeroBanner: HeroBannerConfig = {
  variant: 'welcome',
  offer: {
    id: 'hero-welcome',
    ...WELCOME_OFFER_BASE,
  },
  title: 'WELCOME OFFER',
  subtitle: 'Your first Gold Coin package offer',
  backgroundKey: 'welcome',
}

/**
 * Daily deal for the hero banner (returning users).
 *
 * Shares its economy + presentation values with the shop carousel's
 * `special-daily-deal` offer via `DAILY_DEAL_OFFER_BASE` (owned by the
 * `specialOffers` module); this hero variant only overrides the `id`.
 */
const dailyDealHeroBanner: HeroBannerConfig = {
  variant: 'daily_deal',
  offer: {
    id: 'hero-daily-deal',
    ...DAILY_DEAL_OFFER_BASE,
  },
  title: "TODAY'S DEAL",
  subtitle: 'Daily featured Gold Coin package',
  backgroundKey: 'daily-deal',
}

/** Daily reward configuration */
const dailyRewardConfig: DailyRewardConfig = {
  gcAmount: 200_000,
  scAmount: 1,
  resetHour: 0,
}

/**
 * Get all 6 grid packages sorted by grid position.
 */
export function getGridPackages(): ShopNewOffer[] {
  return [...gridPackages].sort((a, b) => a.gridPosition - b.gridPosition)
}

/**
 * Get all 3 bundle offers.
 */
export function getBundles(): BundleOffer[] {
  return bundles
}

/**
 * Get hero banner config based on user state.
 * Returns welcome banner for first-time users, daily deal for returning.
 */
export function getHeroBannerConfig(purchaseCount: number): HeroBannerConfig {
  if (purchaseCount === 0) {
    return welcomeHeroBanner
  }
  return dailyDealHeroBanner
}

/** Get daily reward configuration. */
export function getDailyRewardConfig(): DailyRewardConfig {
  return dailyRewardConfig
}

/** Get the full shop configuration. */
export function getShopNewConfig(purchaseCount: number): ShopNewConfig {
  return {
    gridPackages: getGridPackages(),
    bundles: getBundles(),
    heroBanner: getHeroBannerConfig(purchaseCount),
    specialOffers: getSpecialOffers(purchaseCount),
    dailyReward: getDailyRewardConfig(),
  }
}

/**
 * Format a Gold Coin amount with locale separators.
 * @example formatGC(500000) → "500,000"
 */
export function formatGC(amount: number): string {
  return amount.toLocaleString('en-US')
}

/**
 * Format a GC-per-dollar rate compactly for tight card layouts.
 * @example formatCompactGC(450225) → "450K"
 */
export function formatCompactGC(amount: number): string {
  return new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 }).format(amount)
}

/**
 * Format a price with currency symbol.
 * @example formatShopPrice(19.99) → "$19.99"
 */
export function formatShopPrice(price: number, currency = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(price)
}

/**
 * Percent saved when an offer has a strike-through `oldPrice`, rounded to the
 * nearest whole percent. Returns `null` when there is no original price to
 * compare against (no discount badge should render).
 *
 * @param price - Current sale price.
 * @param oldPrice - Original price before the discount, if any.
 * @returns Whole-percent savings, or `null` when `oldPrice` is absent.
 * @example getSavingsPercent(15, 30) → 50
 */
export function getSavingsPercent(price: number, oldPrice: number | null | undefined): number | null {
  if (oldPrice == null) return null
  return Math.round(((oldPrice - price) / oldPrice) * 100)
}

/**
 * Get the coin pile image path for a given level.
 */
export function getCoinImagePath(level: 1 | 2 | 3 | 4 | 5 | 6): string {
  return `/assets/images/shop-new/coins-level-${String(level)}.webp`
}

/**
 * Get the card pack image path for a given rarity.
 */
export function getCardPackImagePath(rarity: 'rare' | 'epic' | 'legendary'): string {
  return `/assets/images/shop-new/card-pack-${rarity}.webp`
}

/**
 * Get the bundle background image path.
 */
export function getBundleBgPath(key: 'starter' | 'vip' | 'collector'): string {
  return `/assets/images/shop-new/bundle-bg-${key}.webp`
}

/**
 * Get the hero banner background image path.
 */
export function getHeroBgPath(key: 'welcome' | 'daily-deal'): string {
  return `/assets/images/shop-new/hero-${key}-bg.webp`
}
