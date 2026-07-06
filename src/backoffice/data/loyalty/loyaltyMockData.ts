/** Loyalty Systems Mock Data */

import type {
  LoyaltyXpVariant,
  LoyaltySystem,
  LoyaltySystemDetail,
  LoyaltySystemLevel,
  LoyaltySystemEvent,
  LoyaltySystemLevelType,
} from '../types'
import { must } from '@/shared/utils/guards'
import { createTimestampId } from '@/shared/utils/ids'

// ============================================================================
// Loyalty XP Variants Mock Data
// ============================================================================

export const loyaltyXpVariants: LoyaltyXpVariant[] = [
  {
    id: 1,
    code: 'xp-var-001-aaaa-bbbb-cccc-ddddeeee',
    name: 'standard_xp',
    displayName: 'Standard XP',
    abbreviation: 'XP',
    active: true,
    xpExpirationDays: null,
    iconUrlSm: null,
    iconUrlLg: null,
  },
  {
    id: 2,
    code: 'xp-var-002-aaaa-bbbb-cccc-ddddeeee',
    name: 'silver_boost',
    displayName: 'Silver Boost XP',
    abbreviation: 'SXP',
    active: true,
    xpExpirationDays: 30,
    iconUrlSm: null,
    iconUrlLg: null,
  },
  {
    id: 3,
    code: 'xp-var-003-aaaa-bbbb-cccc-ddddeeee',
    name: 'gold_rush',
    displayName: 'Gold Rush XP',
    abbreviation: 'GXP',
    active: true,
    xpExpirationDays: 14,
    iconUrlSm: null,
    iconUrlLg: null,
  },
  {
    id: 4,
    code: 'xp-var-004-aaaa-bbbb-cccc-ddddeeee',
    name: 'vip_elite',
    displayName: 'VIP Elite XP',
    abbreviation: 'VXP',
    active: true,
    xpExpirationDays: null,
    iconUrlSm: null,
    iconUrlLg: null,
  },
  {
    id: 5,
    code: 'xp-var-005-aaaa-bbbb-cccc-ddddeeee',
    name: 'weekend_bonus',
    displayName: 'Weekend Bonus XP',
    abbreviation: 'WXP',
    active: false,
    xpExpirationDays: 7,
    iconUrlSm: null,
    iconUrlLg: null,
  },
]

// ============================================================================
// Loyalty Systems Mock Data
// ============================================================================

export const loyaltySystems: LoyaltySystem[] = [
  {
    id: 1,
    code: 'sys-001-aaaa-bbbb-cccc-ddddeeee',
    name: 'Main Loyalty Program',
    description: 'The primary loyalty program for all players',
    type: 'NUMBERED',
    active: true,
    testOnly: false,
    giveXpGoals: true,
    xpFirstGoal: 100,
    xpEveryNextGoal: 150,
    xpVariantId: 1,
    xpVariantName: 'Standard XP',
    levelCount: 50,
    locked: false,
    popupReminderIntervalDays: 7,
    isTimeBoxed: false,
  },
  {
    id: 2,
    code: 'sys-002-aaaa-bbbb-cccc-ddddeeee',
    name: 'VIP Club',
    description: 'Exclusive VIP loyalty program with premium rewards',
    type: 'NAMED',
    active: true,
    testOnly: false,
    giveXpGoals: true,
    xpFirstGoal: 500,
    xpEveryNextGoal: 500,
    xpVariantId: 4,
    xpVariantName: 'VIP Elite XP',
    levelCount: 25,
    locked: false,
    popupReminderIntervalDays: null,
    isTimeBoxed: false,
  },
  {
    id: 3,
    code: 'sys-003-aaaa-bbbb-cccc-ddddeeee',
    name: 'Season Pass Q1 2025',
    description: '90-day seasonal battle pass',
    type: 'TIME_BOXED',
    active: true,
    testOnly: false,
    giveXpGoals: false,
    xpFirstGoal: null,
    xpEveryNextGoal: null,
    xpVariantId: 3,
    xpVariantName: 'Gold Rush XP',
    levelCount: 30,
    locked: false,
    popupReminderIntervalDays: 3,
    isTimeBoxed: true,
  },
  {
    id: 4,
    code: 'sys-004-aaaa-bbbb-cccc-ddddeeee',
    name: 'New Player Track',
    description: 'Introductory loyalty program for new players',
    type: 'NUMBERED',
    active: true,
    testOnly: false,
    giveXpGoals: true,
    xpFirstGoal: 25,
    xpEveryNextGoal: 25,
    xpVariantId: 1,
    xpVariantName: 'Standard XP',
    levelCount: 10,
    locked: false,
    popupReminderIntervalDays: 1,
    isTimeBoxed: false,
  },
]

// Available placements for loyalty systems
export const loyaltySystemPlacements: Array<{ id: string; name: string; themes: string[] }> = [
  { id: '1', name: 'Home Icon', themes: ['default', 'gold', 'premium'] },
  { id: '2', name: 'Profile Page', themes: ['default', 'minimal', 'detailed'] },
  { id: '3', name: 'Side Menu', themes: ['default', 'compact'] },
  { id: '4', name: 'Popup Modal', themes: ['default', 'celebration', 'milestone'] },
  { id: '5', name: 'Game Lobby', themes: ['default', 'integrated'] },
]

// Detailed loyalty systems for editing
export const loyaltySystemDetails: LoyaltySystemDetail[] = [
  {
    ...must(loyaltySystems[0]),
    detailsUrl: 'https://example.com/loyalty/main',
    iconUrlSm: 'https://cdn.example.com/loyalty/main-sm.png',
    iconUrlLg: 'https://cdn.example.com/loyalty/main-lg.png',
    levels: [
      {
        id: 'sys-001-level-bronze',
        internalName: 'Bronze',
        xpRequired: 0,
        xpMultiplier: 1.0,
        displayName: 'Bronze',
        displayNameShort: 'Brz',
        iconUrlSm: 'https://cdn.example.com/loyalty/bronze-sm.png',
        iconUrlLg: 'https://cdn.example.com/loyalty/bronze-lg.png',
        levelUpTitle: 'Welcome to Bronze!',
        levelUpIconUrl: 'https://cdn.example.com/loyalty/bronze-levelup.png',
        secondaryIconUrl: null,
      },
      {
        id: 'sys-001-level-silver',
        internalName: 'Silver',
        xpRequired: 100,
        xpMultiplier: 1.1,
        displayName: 'Silver',
        displayNameShort: 'Slv',
        iconUrlSm: 'https://cdn.example.com/loyalty/silver-sm.png',
        iconUrlLg: 'https://cdn.example.com/loyalty/silver-lg.png',
        levelUpTitle: 'Silver Achieved!',
        levelUpIconUrl: 'https://cdn.example.com/loyalty/silver-levelup.png',
        secondaryIconUrl: null,
      },
      {
        id: 'sys-001-level-gold',
        internalName: 'Gold',
        xpRequired: 500,
        xpMultiplier: 1.25,
        displayName: 'Gold',
        displayNameShort: 'Gld',
        iconUrlSm: 'https://cdn.example.com/loyalty/gold-sm.png',
        iconUrlLg: 'https://cdn.example.com/loyalty/gold-lg.png',
        levelUpTitle: 'Gold Status!',
        levelUpIconUrl: 'https://cdn.example.com/loyalty/gold-levelup.png',
        secondaryIconUrl: null,
      },
      {
        id: 'sys-001-level-platinum',
        internalName: 'Platinum',
        xpRequired: 1500,
        xpMultiplier: 1.5,
        displayName: 'Platinum',
        displayNameShort: 'Plt',
        iconUrlSm: 'https://cdn.example.com/loyalty/platinum-sm.png',
        iconUrlLg: 'https://cdn.example.com/loyalty/platinum-lg.png',
        levelUpTitle: 'Platinum Unlocked!',
        levelUpIconUrl: 'https://cdn.example.com/loyalty/platinum-levelup.png',
        secondaryIconUrl: 'https://cdn.example.com/loyalty/platinum-secondary.png',
      },
      {
        id: 'sys-001-level-diamond',
        internalName: 'Diamond',
        xpRequired: 5000,
        xpMultiplier: 2.0,
        displayName: 'Diamond',
        displayNameShort: 'Dia',
        iconUrlSm: 'https://cdn.example.com/loyalty/diamond-sm.png',
        iconUrlLg: 'https://cdn.example.com/loyalty/diamond-lg.png',
        levelUpTitle: 'Diamond Elite!',
        levelUpIconUrl: 'https://cdn.example.com/loyalty/diamond-levelup.png',
        secondaryIconUrl: 'https://cdn.example.com/loyalty/diamond-secondary.png',
      },
    ],
    events: [
      {
        name: 'Slot Play',
        type: 'play_trigger',
        xpPerBaseUnit: 0.01,
        currency: 'GC',
        threshold: 100,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: ['slots'],
      },
      {
        name: 'Table Games',
        type: 'play_trigger',
        xpPerBaseUnit: 0.005,
        currency: 'GC',
        threshold: 50,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: ['table'],
      },
      { name: 'Purchase XP', type: 'purchase_trigger', xpPerBaseUnit: 1.0, currency: 'USD', threshold: null },
    ],
    placements: [
      { placementTemplateId: '1', theme: 'default' },
      { placementTemplateId: '2', theme: 'detailed' },
    ],
    loyaltySystemRtps: [
      { code: 'gc-default', currency: 'GC', minRtp: 0, maxRtp: 1, xpModifier: 1.0, description: 'Default GC RTP' },
      { code: 'gc-high', currency: 'GC', minRtp: 0.95, maxRtp: 1, xpModifier: 1.5, description: 'High RTP bonus' },
      { code: 'sc-default', currency: 'SC', minRtp: 0, maxRtp: 1, xpModifier: 1.0, description: 'Default SC RTP' },
    ],
    progressEncouragements: [
      { code: 'enc-1', progressThreshold: 0.5, message: 'Halfway there!' },
      { code: 'enc-2', progressThreshold: 0.9, message: 'Almost at the next level!' },
    ],
    levelUpToastIconUrl: 'https://example.com/icons/levelup.png',
  },
  {
    ...must(loyaltySystems[1]),
    detailsUrl: 'https://example.com/loyalty/vip',
    iconUrlSm: null,
    iconUrlLg: null,
    levels: [
      {
        id: 'sys-002-level-bronze',
        internalName: 'VIP Bronze',
        xpRequired: 0,
        xpMultiplier: 1.5,
        displayName: 'VIP Bronze',
        displayNameShort: 'VB',
        iconUrlSm: 'https://example.com/icons/vip-bronze-sm.png',
        iconUrlLg: 'https://example.com/icons/vip-bronze-lg.png',
      },
      {
        id: 'sys-002-level-silver',
        internalName: 'VIP Silver',
        xpRequired: 1000,
        xpMultiplier: 2.0,
        displayName: 'VIP Silver',
        displayNameShort: 'VS',
        iconUrlSm: 'https://example.com/icons/vip-silver-sm.png',
        iconUrlLg: 'https://example.com/icons/vip-silver-lg.png',
      },
      {
        id: 'sys-002-level-gold',
        internalName: 'VIP Gold',
        xpRequired: 5000,
        xpMultiplier: 2.5,
        displayName: 'VIP Gold',
        displayNameShort: 'VG',
        iconUrlSm: 'https://example.com/icons/vip-gold-sm.png',
        iconUrlLg: 'https://example.com/icons/vip-gold-lg.png',
      },
      {
        id: 'sys-002-level-platinum',
        internalName: 'VIP Platinum',
        xpRequired: 15000,
        xpMultiplier: 3.0,
        displayName: 'VIP Platinum',
        displayNameShort: 'VP',
        iconUrlSm: 'https://example.com/icons/vip-platinum-sm.png',
        iconUrlLg: 'https://example.com/icons/vip-platinum-lg.png',
      },
    ],
    events: [{ name: 'VIP Play', type: 'play_trigger', xpPerBaseUnit: 0.02, currency: 'SC', threshold: 50 }],
    placements: [
      { placementTemplateId: '1', theme: 'gold' },
      { placementTemplateId: '4', theme: 'celebration' },
    ],
    loyaltySystemRtps: [
      { code: 'sc-default', currency: 'SC', minRtp: 0, maxRtp: 1, xpModifier: 1.0, description: 'Default VIP SC RTP' },
    ],
    progressEncouragements: [],
    levelUpToastIconUrl: 'https://example.com/icons/vip-levelup.png',
  },
  {
    ...must(loyaltySystems[2]),
    detailsUrl: null,
    iconUrlSm: 'https://example.com/icons/season-sm.png',
    iconUrlLg: 'https://example.com/icons/season-lg.png',
    levels: [
      {
        id: 'sys-003-level-week-1',
        internalName: 'Week 1',
        xpRequired: 0,
        xpMultiplier: 1.0,
        displayName: 'Week 1',
        levelRetentionDays: 7,
        xpAdvancement: 100,
        iconUrlSm: 'https://example.com/icons/w1-sm.png',
        iconUrlLg: 'https://example.com/icons/w1-lg.png',
      },
      {
        id: 'sys-003-level-week-2',
        internalName: 'Week 2',
        xpRequired: 100,
        xpMultiplier: 1.1,
        displayName: 'Week 2',
        levelRetentionDays: 7,
        xpAdvancement: 150,
        iconUrlSm: 'https://example.com/icons/w2-sm.png',
        iconUrlLg: 'https://example.com/icons/w2-lg.png',
      },
      {
        id: 'sys-003-level-week-3',
        internalName: 'Week 3',
        xpRequired: 250,
        xpMultiplier: 1.2,
        displayName: 'Week 3',
        levelRetentionDays: 7,
        xpAdvancement: 200,
        iconUrlSm: 'https://example.com/icons/w3-sm.png',
        iconUrlLg: 'https://example.com/icons/w3-lg.png',
      },
    ],
    events: [{ name: 'Season Play', type: 'play_trigger', xpPerBaseUnit: 0.015, currency: 'GC', threshold: 100 }],
    placements: [{ placementTemplateId: '3', theme: 'compact' }],
    loyaltySystemRtps: [
      { code: 'gc-season', currency: 'GC', minRtp: 0, maxRtp: 1, xpModifier: 1.0, description: 'Season GC RTP' },
    ],
    progressEncouragements: [],
    levelUpToastIconUrl: null,
  },
  {
    ...must(loyaltySystems[3]),
    detailsUrl: 'https://example.com/loyalty/newplayer',
    iconUrlSm: null,
    iconUrlLg: null,
    levels: [
      { id: 'sys-004-level-newcomer', internalName: 'Newcomer', xpRequired: 0, xpMultiplier: 1.0 },
      { id: 'sys-004-level-explorer', internalName: 'Explorer', xpRequired: 25, xpMultiplier: 1.05 },
      { id: 'sys-004-level-adventurer', internalName: 'Adventurer', xpRequired: 75, xpMultiplier: 1.1 },
      { id: 'sys-004-level-champion', internalName: 'Champion', xpRequired: 150, xpMultiplier: 1.15 },
      { id: 'sys-004-level-master', internalName: 'Master', xpRequired: 300, xpMultiplier: 1.2 },
    ],
    events: [
      { name: 'New Player Bonus', type: 'purchase_trigger', xpPerBaseUnit: 2.0, currency: 'USD', threshold: null },
    ],
    placements: [{ placementTemplateId: '2', theme: 'minimal' }],
    loyaltySystemRtps: [
      { code: 'gc-new', currency: 'GC', minRtp: 0, maxRtp: 1, xpModifier: 1.0, description: 'New player GC RTP' },
    ],
    progressEncouragements: [
      { code: 'np-1', progressThreshold: 0.25, message: 'Great start!' },
      { code: 'np-2', progressThreshold: 0.75, message: 'Keep going!' },
    ],
    levelUpToastIconUrl: null,
  },
]

// Get loyalty system detail by code
/**
 * Provides the get Loyalty System Detail runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const getLoyaltySystemDetail = (code: string): LoyaltySystemDetail | undefined => {
  return loyaltySystemDetails.find((s) => s.code === code)
}

// Create empty level for a loyalty system
/**
 * Provides the create Empty Level runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyLevel = (type: LoyaltySystemLevelType): LoyaltySystemLevel => {
  const base: LoyaltySystemLevel = {
    id: createTimestampId('level'),
    internalName: '',
    xpRequired: 0,
    xpMultiplier: 1.0,
  }
  if (type === 'NAMED' || type === 'TIME_BOXED') {
    base.displayName = ''
    base.iconUrlSm = null
    base.iconUrlLg = null
  }
  if (type === 'NAMED') {
    base.displayNameShort = ''
  }
  if (type === 'TIME_BOXED') {
    base.levelRetentionDays = 7
    base.xpAdvancement = 100
  }
  return base
}

// Create empty event
/**
 * Provides the create Empty Event runtime helper.
 *
 * @returns Value used by the mock casino runtime.
 */
export const createEmptyEvent = (): LoyaltySystemEvent => ({
  name: '',
  type: 'play_trigger',
  xpPerBaseUnit: 0.01,
  currency: 'GC',
  threshold: null,
  gameCodes: [],
  gameSuppliers: [],
  gameTypes: [],
})
