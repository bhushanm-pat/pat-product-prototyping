/**
 * Random Reward Simulator Constants
 *
 * Default configurations and constants for the random reward simulator.
 */

import type { RandomRewardConfig, RandomRewardThemeConfig, RandomRewardTheme, PrizeConfig } from './types'
import { coalesce } from '@/shared/utils/guards'
import { getDefaultRewardAvatarId, getDefaultRewardAvatarSrc } from '@/shared/gamification/avatarCatalog'
import { getPackDefinition, type PackType } from '@/shared/gamification/cardCollections'

// =============================================================================
// DURATION CONSTANTS
// =============================================================================

/**
 * Available duration options in minutes.
 * - 0.5 = 30 seconds (quick testing)
 * - 5 = 5 minutes (testing)
 * - 60 = 1 hour
 * - 1440 = 24 hours (1 day)
 * - 4320 = 3 days
 * - 10080 = 7 days
 */
export const DURATION_OPTIONS = [0.5, 5, 60, 1440, 4320, 10080] as const

/** Default duration in minutes (24 hours) */
export const DEFAULT_DURATION_MINUTES = 1440

/** Minimum duration in minutes */
export const MIN_DURATION_MINUTES = 1

/** Maximum duration in minutes */
export const MAX_DURATION_MINUTES = 60 * 24 * 30 // 30 days

// =============================================================================
// PRIZE CONSTANTS (WHEEL SEGMENTS)
// =============================================================================

/**
 * Minimum number of wheel segments.
 * Production constraint: wheel must have at least 3 segments.
 */
export const MIN_PRIZES = 3

/**
 * Maximum number of wheel segments.
 * Production constraint: wheel supports up to 8 segments.
 */
export const MAX_PRIZES = 8

const DEFAULT_REWARD_AVATAR_ID = getDefaultRewardAvatarId()
const DEFAULT_REWARD_AVATAR_SRC = getDefaultRewardAvatarSrc()

function createCollectiblePackPrize(packType: PackType, weight: number): PrizeConfig {
  return { type: 'COLLECTIBLE_PACK', packType, label: getPackDefinition(packType).displayName, weight }
}

/** Default prize configurations (7 segments - standard wheel) */
export const DEFAULT_PRIZES: PrizeConfig[] = [
  { type: 'GC', amount: 1000, label: '1,000 Gold Coins', weight: 20 },
  { type: 'GC', amount: 5000, label: '5,000 Gold Coins', weight: 17 },
  { type: 'SC', amount: 0.5, label: '0.50 Sweepstake Coins', weight: 14 },
  { type: 'FREE_SPINS', freeSpinsCount: 10, label: '10 Free Spins', weight: 14 },
  { type: 'SC', amount: 2, label: '2.00 Sweepstake Coins', weight: 14 },
  createCollectiblePackPrize('gold', 10),
  { type: 'AVATAR', avatarId: DEFAULT_REWARD_AVATAR_ID, label: 'Reward Avatar', weight: 11 },
]

/** Default prize configurations for loyalty wheel */
export const DEFAULT_LOYALTY_PRIZES: PrizeConfig[] = [
  { type: 'FREE_SPINS', freeSpinsCount: 50, label: '50 Free Spins', weight: 15 },
  { type: 'XP', amount: 500, label: '500 Stars', weight: 20 },
  { type: 'SC', amount: 25, label: '25 Sweepstake Coins', weight: 15 },
  { type: 'GC', amount: 10000, label: '10,000 Gold Coins', weight: 25 },
  createCollectiblePackPrize('diamond', 15),
  { type: 'AVATAR_FRAME', frameId: 'finisher', label: 'Series Finisher Frame', weight: 10 },
]

/** Default prize configurations for birthday */
export const DEFAULT_BIRTHDAY_PRIZES: PrizeConfig[] = [
  { type: 'GC', amount: 25000, label: '25,000 Gold Coins', weight: 20 },
  { type: 'SC', amount: 50, label: '50 Sweepstake Coins', weight: 15 },
  { type: 'PURCHASE_OFFER', discount: 30, label: '30% Off Next Purchase', weight: 20 },
  { type: 'FREE_SPINS', freeSpinsCount: 100, label: '100 Free Spins', weight: 20 },
  { type: 'XP', amount: 1000, label: '1,000 Stars', weight: 25 },
]

/** Default prize configurations for Figma wheel */
export const DEFAULT_FIGMA_WHEEL_PRIZES: PrizeConfig[] = [
  { type: 'GC', amount: 50000, label: '50,000 Gold Coins', weight: 15 },
  { type: 'GC', amount: 10000, label: '10,000 Gold Coins', weight: 20 },
  { type: 'GC', amount: 1000, label: '1,000 Gold Coins', weight: 25 },
  { type: 'SC', amount: 5, label: '5 Sweepstake Coins', weight: 15 },
  createCollectiblePackPrize('royal_purple', 15),
  { type: 'NO_WIN', label: 'Better Luck Next Time', weight: 10 },
]

// =============================================================================
// THEME CONFIGURATIONS
// =============================================================================

/** Default theme configuration */
export const DEFAULT_THEME_CONFIG: RandomRewardThemeConfig = {
  id: 'default',
  name: 'Wheel of Fortune',
  headerImageUrl: '/assets/images/random-rewards/wheel-header.webp',
  backgroundColor: '#1a1a2e',
  accentColor: '#9b59b6',
  secondaryColor: '#00d4ff',
  textColor: '#ffffff',
  segmentColors: ['#9b59b6', '#2c3e50', '#e74c3c', '#3498db', '#f39c12', '#1abc9c', '#8e44ad', '#27ae60'],
}

/** Loyalty wheel theme configuration */
export const LOYALTY_WHEEL_THEME_CONFIG: RandomRewardThemeConfig = {
  id: 'loyalty_wheel',
  name: 'Loyalty Wheel',
  headerImageUrl: '/assets/images/random-rewards/loyalty-header.webp',
  backgroundColor: '#0f1c3f',
  accentColor: '#3498db',
  secondaryColor: '#2980b9',
  textColor: '#ffffff',
  segmentColors: ['#3498db', '#2980b9', '#1abc9c', '#16a085', '#3498db', '#2980b9'],
  animatedTitle: true,
}

/** PlayFame birthday theme configuration */
export const PLAYFAME_BIRTHDAY_THEME_CONFIG: RandomRewardThemeConfig = {
  id: 'playfame_birthday',
  name: 'Birthday Bonus',
  headerImageUrl: '/assets/images/random-rewards/birthday-header.webp',
  backgroundColor: '#2d1810',
  accentColor: '#f39c12',
  secondaryColor: '#e67e22',
  textColor: '#ffffff',
  segmentColors: ['#f39c12', '#e67e22', '#d35400', '#f39c12', '#e67e22', '#d35400'],
  celebrationImageUrl: '/assets/images/random-rewards/birthday-celebration.webp',
  animatedTitle: true,
}

/** Figma wheel theme configuration */
export const FIGMA_WHEEL_THEME_CONFIG: RandomRewardThemeConfig = {
  id: 'figma_wheel',
  name: 'Figma Wheel',
  headerImageUrl: '/assets/images/random-rewards/figma-header.webp',
  backgroundColor: '#1a0a2e',
  accentColor: '#ff6b35',
  secondaryColor: '#ffd700',
  textColor: '#ffffff',
  segmentColors: ['#ff6b35', '#ffd700', '#ff6b35', '#ffd700', '#ff6b35', '#ffd700'],
  animatedTitle: true,
}

/** All theme configurations */
export const THEME_CONFIGS: Record<RandomRewardTheme, RandomRewardThemeConfig> = {
  default: DEFAULT_THEME_CONFIG,
  loyalty_wheel: LOYALTY_WHEEL_THEME_CONFIG,
  playfame_birthday: PLAYFAME_BIRTHDAY_THEME_CONFIG,
  figma_wheel: FIGMA_WHEEL_THEME_CONFIG,
}

// =============================================================================
// DEFAULT CONFIGURATIONS
// =============================================================================

/** Default random reward configuration */
export const DEFAULT_RANDOM_REWARD_CONFIG: RandomRewardConfig = {
  theme: 'default',
  name: 'Daily Spin',
  description: 'Spin the wheel to win!',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  prizes: DEFAULT_PRIZES,
  showSpinAnimation: true,
}

/** Default loyalty wheel configuration */
export const DEFAULT_LOYALTY_WHEEL_CONFIG: RandomRewardConfig = {
  theme: 'loyalty_wheel',
  name: 'Loyalty Spin',
  description: 'Spin the wheel to claim your loyalty reward!',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  prizes: DEFAULT_LOYALTY_PRIZES,
  showSpinAnimation: true,
}

/** Default birthday configuration */
export const DEFAULT_BIRTHDAY_CONFIG: RandomRewardConfig = {
  theme: 'playfame_birthday',
  name: 'Birthday Bonus',
  description: 'Celebrate with a special birthday bonus!',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  prizes: DEFAULT_BIRTHDAY_PRIZES,
  showSpinAnimation: true,
}

/** Default Figma wheel configuration */
export const DEFAULT_FIGMA_WHEEL_CONFIG: RandomRewardConfig = {
  theme: 'figma_wheel',
  name: 'Figma Wheel',
  description: 'Spin the Figma-themed wheel!',
  durationMinutes: DEFAULT_DURATION_MINUTES,
  prizes: DEFAULT_FIGMA_WHEEL_PRIZES,
  showSpinAnimation: true,
}

/** Get default config for a theme */
export function getDefaultConfigForTheme(theme: RandomRewardTheme): RandomRewardConfig {
  switch (theme) {
    case 'loyalty_wheel':
      return { ...DEFAULT_LOYALTY_WHEEL_CONFIG }
    case 'playfame_birthday':
      return { ...DEFAULT_BIRTHDAY_CONFIG }
    case 'figma_wheel':
      return { ...DEFAULT_FIGMA_WHEEL_CONFIG }
    default:
      return { ...DEFAULT_RANDOM_REWARD_CONFIG }
  }
}

/** Get theme config by ID */
export function getThemeConfig(theme: RandomRewardTheme): RandomRewardThemeConfig {
  return coalesce(THEME_CONFIGS[theme], DEFAULT_THEME_CONFIG)
}

/** Get all available themes */
export function getAvailableThemes(): RandomRewardTheme[] {
  return Object.keys(THEME_CONFIGS) as RandomRewardTheme[]
}

// =============================================================================
// ICON URLS
// =============================================================================

/** Base path for random reward icons */
const ICON_BASE = '/assets/images/random-rewards/icons'

/** Icon URL structure matching production RandomReward type */
export interface RandomRewardIconUrls {
  closedSmall: string
  closedLarge: string
  openSmall: string
  openLarge: string
}

/** Default icon URLs - all themes use the same base icons from /icons folder */
const DEFAULT_ICON_SET: RandomRewardIconUrls = {
  closedSmall: `${ICON_BASE}/icon-small-closed.webp`,
  closedLarge: `${ICON_BASE}/icon-large-closed.webp`,
  openSmall: `${ICON_BASE}/icon-small-opened.webp`,
  openLarge: `${ICON_BASE}/icon-large-opened.webp`,
}

/** Get icon URLs for a theme */
export function getIconUrls(): RandomRewardIconUrls {
  // All themes use the same icon set from /icons folder
  // In production, these would be configured per-template in backoffice
  return DEFAULT_ICON_SET
}

// =============================================================================
// PRIZE ICON URLS
// =============================================================================

/** Prize type icon URLs */
export const PRIZE_ICON_URLS: Record<string, string> = {
  GC: '/assets/images/rewards/gold-coins.webp',
  SC: '/assets/images/rewards/sweeps-coins.webp',
  FREE_SPINS: '/assets/images/rewards/free-spins.webp',
  XP: '/assets/images/rewards/xp-stars.webp',
  PURCHASE_OFFER: '/assets/images/rewards/discount.webp',
  NO_WIN: '/assets/images/rewards/no-win.webp',
  COLLECTIBLE_PACK: '/assets/images/cards/packs/card-pack-basic.webp',
  AVATAR_FRAME: '/assets/images/rewards/badge.webp',
  AVATAR: DEFAULT_REWARD_AVATAR_SRC,
}

/** Get prize icon URL */
export function getPrizeIconUrl(prizeType: string): string {
  return PRIZE_ICON_URLS[prizeType] ?? PRIZE_ICON_URLS['GC'] ?? '/assets/images/rewards/gold-coins.webp'
}
