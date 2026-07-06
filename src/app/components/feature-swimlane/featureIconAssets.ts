import type { BrandId } from '@/app/brands/_ids'
import type { IconSlot } from '@/app/hooks/useIconSlots'

type FeatureIconType = Exclude<IconSlot['type'], 'lottery' | null>
type LotteryIconState = 'collecting' | 'draw' | 'claim'

// Defaults must point at files that exist — 'Simple Quest.webp',
// 'Multi Questline.webp', and 'Random Reward.webp' were never shipped and
// rendered as text-fallback circles on every brand.
const DEFAULT_FEATURE_ICONS: Record<FeatureIconType, string> = {
  simple: '/assets/images/home-features/icon-questline.webp',
  questline: '/assets/images/home-features/icon-superstar-quest.webp',
  sequentialSlim: '/assets/images/home-features/icon-superstar-quest.webp',
  chainOffer: '/assets/images/home-features/Chain Offer.webp',
  figma: '/assets/images/home-features/Figma Questline.webp',
  randomReward: '/assets/images/home-features/icon-lucky-cards.webp',
  figmaChainOffer: '/assets/images/home-features/Figma Chain Offer.webp',
}

const DEFAULT_LOTTERY_ICONS: Record<LotteryIconState, string> = {
  collecting: '/assets/images/home-features/Lotto normal.webp',
  draw: '/assets/images/home-features/Lotto draw.webp',
  claim: '/assets/images/home-features/Lotto win.webp',
}

const BRAND_FEATURE_ICON_BASE: Partial<Record<BrandId, string>> = {
  jackpota: '/assets/images/jackpota/feature-icons',
  megabonanza: '/assets/images/megabonanza/feature-icons',
}

const SHARED_BRAND_FEATURE_ICONS: Record<FeatureIconType, string> = {
  simple: 'daily-rewards.webp',
  questline: 'daily-rewards.webp',
  sequentialSlim: 'daily-bonus.webp',
  figma: 'daily-bonus.webp',
  randomReward: 'rolling-offer.webp',
  chainOffer: 'mystery-bonus.webp',
  figmaChainOffer: 'mystery-bonus.webp',
}

const SHARED_BRAND_LOTTERY_ICONS: Record<LotteryIconState, string> = {
  collecting: 'lucky-draw.webp',
  draw: 'lucky-draw.webp',
  claim: 'daily-rewards.webp',
}

/** MegaBonanza wild-west badge set — one distinct motif per feature type. */
const MB_FEATURE_ICONS: Record<FeatureIconType, string> = {
  simple: 'feature-quest.webp',
  questline: 'feature-questline.webp',
  sequentialSlim: 'feature-questline.webp',
  figma: 'feature-quest.webp',
  randomReward: 'feature-wheel.webp',
  chainOffer: 'feature-chain.webp',
  figmaChainOffer: 'feature-chain.webp',
}

const MB_LOTTERY_ICONS: Record<LotteryIconState, string> = {
  collecting: 'feature-lottery.webp',
  draw: 'feature-lottery.webp',
  claim: 'feature-lottery.webp',
}

const BRAND_FEATURE_ICONS: Partial<Record<BrandId, Partial<Record<FeatureIconType, string>>>> = {
  jackpota: SHARED_BRAND_FEATURE_ICONS,
  megabonanza: MB_FEATURE_ICONS,
}

const BRAND_LOTTERY_ICONS: Partial<Record<BrandId, Partial<Record<LotteryIconState, string>>>> = {
  jackpota: SHARED_BRAND_LOTTERY_ICONS,
  megabonanza: MB_LOTTERY_ICONS,
}

type LotteryWideSide = 'collectingFront' | 'collectingBack' | 'draw' | 'win'

const DEFAULT_LOTTERY_WIDE: Record<LotteryWideSide, string> = {
  collectingFront: '/assets/images/in-game/lotto_wide_frontside.webp',
  collectingBack: '/assets/images/in-game/lotto_wide_backside.webp',
  draw: '/assets/images/in-game/lotto_wide_draw.webp',
  win: '/assets/images/in-game/lotto_wide_claim.webp',
}

const MB_LOTTERY_WIDE: Record<LotteryWideSide, string> = {
  collectingFront: '/assets/images/megabonanza/feature-icons/lotto-wide-front.webp',
  collectingBack: '/assets/images/megabonanza/feature-icons/lotto-wide-back.webp',
  draw: '/assets/images/megabonanza/feature-icons/lotto-wide-draw.webp',
  win: '/assets/images/megabonanza/feature-icons/lotto-wide-claim.webp',
}

const BRAND_LOTTERY_WIDE: Partial<Record<BrandId, Record<LotteryWideSide, string>>> = {
  megabonanza: MB_LOTTERY_WIDE,
}

/**
 * Resolves the in-game wide lottery pill art for the current brand.
 *
 * @param brandId - Active brand.
 * @param side - Pill face/state.
 * @returns Public asset path.
 */
export function getLotteryWidePillSrc(brandId: BrandId, side: LotteryWideSide): string {
  return BRAND_LOTTERY_WIDE[brandId]?.[side] ?? DEFAULT_LOTTERY_WIDE[side]
}

function getBrandIconPath(brandId: BrandId, filename: string): string | null {
  const basePath = BRAND_FEATURE_ICON_BASE[brandId]
  return basePath ? `${basePath}/${filename}` : null
}

/**
 * Resolves home feature icon image source for current brand.
 */
export function getFeatureIconSrc(brandId: BrandId, type: FeatureIconType): string {
  const brandIcon = BRAND_FEATURE_ICONS[brandId]?.[type]
  if (brandIcon) {
    return getBrandIconPath(brandId, brandIcon) ?? DEFAULT_FEATURE_ICONS[type]
  }
  return DEFAULT_FEATURE_ICONS[type]
}

/**
 * Resolves lottery icon image source for current brand/state.
 */
export function getLotteryIconSrc(brandId: BrandId, state: LotteryIconState): string {
  const brandIcon = BRAND_LOTTERY_ICONS[brandId]?.[state]
  if (brandIcon) {
    return getBrandIconPath(brandId, brandIcon) ?? DEFAULT_LOTTERY_ICONS[state]
  }
  return DEFAULT_LOTTERY_ICONS[state]
}

/** MegaBonanza wild-west chain-offer dialog art, keyed by the shared source path. */
const MB_CHAIN_OFFER_DIALOG_ART: Record<string, string> = {
  '/images/chain-offer-header.png': '/assets/images/chain-offers/mb/header.webp',
  '/assets/images/chain-offers/background-1.webp': '/assets/images/chain-offers/mb/background-1.webp',
  '/assets/images/chain-offers/background-2.webp': '/assets/images/chain-offers/mb/background-2.webp',
  '/assets/images/chain-offers/background-3.webp': '/assets/images/chain-offers/mb/background-3.webp',
}

const BRAND_CHAIN_OFFER_DIALOG_ART: Partial<Record<BrandId, Record<string, string>>> = {
  megabonanza: MB_CHAIN_OFFER_DIALOG_ART,
}

/**
 * Resolves chain-offer dialog art (header banner and step-card backgrounds)
 * for the current brand. The shared purple production art stays the default;
 * brands with an override map swap in their own generated set.
 *
 * @param brandId - Active brand.
 * @param src - Shared art path from the offer data.
 * @returns Brand-correct public asset path.
 */
export function getChainOfferDialogArt(brandId: BrandId, src: string): string {
  return BRAND_CHAIN_OFFER_DIALOG_ART[brandId]?.[src] ?? src
}

const DEFAULT_LOTTERY_THEME_URL = '/assets/lottery-theme.zip'

/** Brand lottery theme bundles — MB ships a gold hue-mapped variant of the shared theme. */
const BRAND_LOTTERY_THEME_URLS: Partial<Record<BrandId, string>> = {
  megabonanza: '/assets/lottery-theme-mb.zip',
}

/**
 * Resolves the lottery dialog theme bundle for the current brand.
 *
 * @param brandId - Active brand.
 * @returns Theme zip URL for the Figma lottery dialog.
 */
export function getLotteryThemeUrl(brandId: BrandId): string {
  return BRAND_LOTTERY_THEME_URLS[brandId] ?? DEFAULT_LOTTERY_THEME_URL
}
