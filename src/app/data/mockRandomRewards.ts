/**
 * Mock Random Reward Data
 *
 * Sample data matching production MiniGameRewardsInfo structure.
 * Used for demo/testing purposes.
 */

import type { RandomReward, PrizeTable } from '@/app/types/random-reward'
import { getDefaultRewardAvatarId } from '@/shared/gamification/avatarCatalog'
import { createTimestampId } from '@/shared/utils/ids'

const DEFAULT_PRIZE_TABLE_AVATAR_ID = getDefaultRewardAvatarId()

// =============================================================================
// PRIZE TABLES (3-8 segments)
// =============================================================================

/**
 * Standard wheel with 6 segments
 */
export const STANDARD_PRIZE_TABLE: PrizeTable = {
  code: 'prize-table-standard',
  items: [
    {
      code: 'segment-1',
      name: '1,000 GC',
      rank: 0,
      probability: 30,
      prizes: [
        {
          code: 'gc-1000',
          featureKey: 'gc',
          data: { gcAmount: 1000 },
        },
      ],
    },
    {
      code: 'segment-2',
      name: '5,000 GC',
      rank: 1,
      probability: 20,
      prizes: [
        {
          code: 'gc-5000',
          featureKey: 'gc',
          data: { gcAmount: 5000 },
        },
      ],
    },
    {
      code: 'segment-3',
      name: '0.50 SC',
      rank: 2,
      probability: 15,
      prizes: [
        {
          code: 'sc-050',
          featureKey: 'sc',
          data: { scAmount: 0.5 },
        },
      ],
    },
    {
      code: 'segment-4',
      name: '10 Free Spins',
      rank: 3,
      probability: 15,
      prizes: [
        {
          code: 'fs-10',
          featureKey: 'free_spin',
          data: {
            freeSpinsPrizeInfo: {
              bonusCode: 'BONUS_FS_10',
              productCode: 'GAME_SLOTS',
              count: 10,
            },
          },
        },
      ],
    },
    {
      code: 'segment-5',
      name: '2.00 SC',
      rank: 4,
      probability: 10,
      prizes: [
        {
          code: 'sc-200',
          featureKey: 'sc',
          data: { scAmount: 2.0 },
        },
      ],
    },
    {
      code: 'segment-6',
      name: 'Gold Pack',
      rank: 5,
      probability: 10,
      prizes: [
        {
          code: 'pack-gold',
          featureKey: 'collectible_pack',
          data: { collectiblePackType: 'gold' },
        },
      ],
    },
  ],
}

/**
 * Premium wheel with 8 segments (more prizes)
 */
export const PREMIUM_PRIZE_TABLE: PrizeTable = {
  code: 'prize-table-premium',
  items: [
    {
      code: 'segment-1',
      name: '10,000 GC',
      rank: 0,
      probability: 20,
      prizes: [
        {
          code: 'gc-10000',
          featureKey: 'gc',
          data: { gcAmount: 10000 },
        },
      ],
    },
    {
      code: 'segment-2',
      name: '1.00 SC',
      rank: 1,
      probability: 15,
      prizes: [
        {
          code: 'sc-100',
          featureKey: 'sc',
          data: { scAmount: 1.0 },
        },
      ],
    },
    {
      code: 'segment-3',
      name: '25 Free Spins',
      rank: 2,
      probability: 12,
      prizes: [
        {
          code: 'fs-25',
          featureKey: 'free_spin',
          data: {
            freeSpinsPrizeInfo: {
              bonusCode: 'BONUS_FS_25',
              productCode: 'GAME_SLOTS',
              count: 25,
            },
          },
        },
      ],
    },
    {
      code: 'segment-4',
      name: '50,000 GC',
      rank: 3,
      probability: 15,
      prizes: [
        {
          code: 'gc-50000',
          featureKey: 'gc',
          data: { gcAmount: 50000 },
        },
      ],
    },
    {
      code: 'segment-5',
      name: '5.00 SC',
      rank: 4,
      probability: 10,
      prizes: [
        {
          code: 'sc-500',
          featureKey: 'sc',
          data: { scAmount: 5.0 },
        },
      ],
    },
    {
      code: 'segment-6',
      name: 'Series Frame',
      rank: 5,
      probability: 10,
      prizes: [
        {
          code: 'frame-finisher',
          featureKey: 'avatar_frame',
          data: { avatarFrameId: 'finisher' },
        },
      ],
    },
    {
      code: 'segment-7',
      name: 'Reward Avatar',
      rank: 6,
      probability: 10,
      prizes: [
        {
          code: 'avatar-reward',
          featureKey: 'avatar',
          data: { avatarId: DEFAULT_PRIZE_TABLE_AVATAR_ID },
        },
      ],
    },
    {
      code: 'segment-8',
      name: 'Diamond Pack',
      rank: 7,
      probability: 8,
      prizes: [
        {
          code: 'pack-diamond',
          featureKey: 'collectible_pack',
          data: { collectiblePackType: 'diamond' },
        },
      ],
    },
  ],
}

/**
 * Minimal wheel with 3 segments (minimum allowed)
 */
export const MINIMAL_PRIZE_TABLE: PrizeTable = {
  code: 'prize-table-minimal',
  items: [
    {
      code: 'segment-1',
      name: '500 GC',
      rank: 0,
      probability: 50,
      prizes: [
        {
          code: 'gc-500',
          featureKey: 'gc',
          data: { gcAmount: 500 },
        },
      ],
    },
    {
      code: 'segment-2',
      name: '2,500 GC',
      rank: 1,
      probability: 30,
      prizes: [
        {
          code: 'gc-2500',
          featureKey: 'gc',
          data: { gcAmount: 2500 },
        },
      ],
    },
    {
      code: 'segment-3',
      name: '0.25 SC',
      rank: 2,
      probability: 20,
      prizes: [
        {
          code: 'sc-025',
          featureKey: 'sc',
          data: { scAmount: 0.25 },
        },
      ],
    },
  ],
}

// =============================================================================
// MOCK REWARDS
// =============================================================================

const ONE_HOUR = 60 * 60 * 1000
const ONE_DAY = 24 * ONE_HOUR
const MOCK_REWARD_FIXTURE_NOW = Date.UTC(2030, 0, 1)

// Local icon paths - in production these are configured per-template in backoffice
const ICON_BASE = '/assets/images/random-rewards/icons'
const ICONS = {
  smallClosed: `${ICON_BASE}/icon-small-closed.webp`,
  largeClosed: `${ICON_BASE}/icon-large-closed.webp`,
  smallOpen: `${ICON_BASE}/icon-small-opened.webp`,
  largeOpen: `${ICON_BASE}/icon-large-opened.webp`,
}

/**
 * Standard daily wheel reward
 */
export function createDailyWheelReward(now = Date.now(), overrides: Partial<RandomReward> = {}): RandomReward {
  return {
    code: 'daily-wheel-001',
    status: 'assigned',
    displayName: 'Daily Spin',
    shortDisplayName: 'Spin',
    iconSmallClosed: ICONS.smallClosed,
    iconLargeClosed: ICONS.largeClosed,
    iconSmallOpen: ICONS.smallOpen,
    iconLargeOpen: ICONS.largeOpen,
    timeLimited: true,
    termUrl: 'https://www.playfame.com/terms',
    displayTagline: 'Spin the wheel for your daily reward!',
    placementTypes: [
      { code: 'lobby', featureKey: 'lobby_placement' },
      { code: 'inbox', featureKey: 'inbox_placement' },
    ],
    gameType: {
      code: 'wheel_of_fortune',
      featureKey: 'wheel_of_fortune',
    },
    prizeTable: STANDARD_PRIZE_TABLE,
    winningItemIndex: 2, // Will land on "0.50 SC"
    requestId: 'req-daily-001',
    theme: 'default',
    createdAt: now,
    expiresAt: now + ONE_DAY,
    ...overrides,
  }
}

/**
 * Loyalty wheel reward (uses loyalty_wheel theme)
 */
export function createLoyaltyWheelReward(now = Date.now(), overrides: Partial<RandomReward> = {}): RandomReward {
  return {
    code: 'loyalty-wheel-001',
    status: 'assigned',
    displayName: 'Loyalty Wheel',
    shortDisplayName: 'Loyalty',
    iconSmallClosed: ICONS.smallClosed,
    iconLargeClosed: ICONS.largeClosed,
    iconSmallOpen: ICONS.smallOpen,
    iconLargeOpen: ICONS.largeOpen,
    timeLimited: true,
    termUrl: 'https://www.playfame.com/terms',
    displayTagline: 'Exclusive loyalty rewards await!',
    placementTypes: [{ code: 'lobby', featureKey: 'lobby_placement' }],
    gameType: {
      code: 'wheel_of_fortune',
      featureKey: 'wheel_of_fortune',
    },
    prizeTable: PREMIUM_PRIZE_TABLE,
    winningItemIndex: 7, // Will land on "Diamond Pack"
    requestId: 'req-loyalty-001',
    theme: 'loyalty_wheel',
    createdAt: now,
    expiresAt: now + ONE_DAY * 7,
    ...overrides,
  }
}

/**
 * Birthday wheel reward (uses playfame_birthday theme)
 */
export function createBirthdayWheelReward(now = Date.now(), overrides: Partial<RandomReward> = {}): RandomReward {
  return {
    code: 'birthday-wheel-001',
    status: 'assigned',
    displayName: 'Birthday Bonus',
    shortDisplayName: 'Birthday',
    iconSmallClosed: ICONS.smallClosed,
    iconLargeClosed: ICONS.largeClosed,
    iconSmallOpen: ICONS.smallOpen,
    iconLargeOpen: ICONS.largeOpen,
    timeLimited: true,
    termUrl: 'https://www.playfame.com/terms',
    displayTagline: 'Happy Birthday! Spin to celebrate!',
    placementTypes: [{ code: 'lobby', featureKey: 'lobby_placement' }],
    gameType: {
      code: 'wheel_of_fortune',
      featureKey: 'wheel_of_fortune',
    },
    prizeTable: PREMIUM_PRIZE_TABLE,
    winningItemIndex: 6, // Will land on "50 Spins"
    requestId: 'req-birthday-001',
    theme: 'playfame_birthday',
    createdAt: now,
    expiresAt: now + ONE_DAY * 3,
    ...overrides,
  }
}

/**
 * Welcome bonus wheel (for new users)
 */
export function createWelcomeWheelReward(now = Date.now(), overrides: Partial<RandomReward> = {}): RandomReward {
  return {
    code: 'welcome-wheel-001',
    status: 'assigned',
    displayName: 'Welcome Bonus',
    shortDisplayName: 'Welcome',
    iconSmallClosed: ICONS.smallClosed,
    iconLargeClosed: ICONS.largeClosed,
    iconSmallOpen: ICONS.smallOpen,
    iconLargeOpen: ICONS.largeOpen,
    timeLimited: false,
    termUrl: 'https://www.playfame.com/terms',
    displayTagline: 'Claim your welcome gift!',
    placementTypes: [
      { code: 'lobby', featureKey: 'lobby_placement' },
      { code: 'popup', featureKey: 'popup_placement' },
    ],
    gameType: {
      code: 'wheel_of_fortune',
      featureKey: 'wheel_of_fortune',
    },
    prizeTable: MINIMAL_PRIZE_TABLE,
    winningItemIndex: 1, // Will land on "2,500 GC"
    requestId: 'req-welcome-001',
    theme: 'default',
    createdAt: now,
    expiresAt: now + ONE_DAY * 30,
    ...overrides,
  }
}

export const DAILY_WHEEL_REWARD: RandomReward = createDailyWheelReward(MOCK_REWARD_FIXTURE_NOW)
export const LOYALTY_WHEEL_REWARD: RandomReward = createLoyaltyWheelReward(MOCK_REWARD_FIXTURE_NOW)
export const BIRTHDAY_WHEEL_REWARD: RandomReward = createBirthdayWheelReward(MOCK_REWARD_FIXTURE_NOW)
export const WELCOME_WHEEL_REWARD: RandomReward = createWelcomeWheelReward(MOCK_REWARD_FIXTURE_NOW)

// =============================================================================
// EXPORTS
// =============================================================================

/**
 * All mock rewards
 */
export const MOCK_RANDOM_REWARDS: RandomReward[] = [
  DAILY_WHEEL_REWARD,
  LOYALTY_WHEEL_REWARD,
  BIRTHDAY_WHEEL_REWARD,
  WELCOME_WHEEL_REWARD,
]

/**
 * All prize table presets
 */
export const PRIZE_TABLE_PRESETS = {
  standard: STANDARD_PRIZE_TABLE,
  premium: PREMIUM_PRIZE_TABLE,
  minimal: MINIMAL_PRIZE_TABLE,
}

/**
 * Create a random reward with custom prize table
 */
export function createRandomReward(overrides: Partial<RandomReward> = {}): RandomReward {
  const now = Date.now()

  return {
    ...DAILY_WHEEL_REWARD,
    code: createTimestampId('reward', { now: () => now }),
    createdAt: now,
    expiresAt: now + ONE_DAY,
    ...overrides,
  }
}
