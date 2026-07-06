/**
 * Lottery Template Mock Data
 * Lottery campaign instances (the "lotteries" array), plus locking helpers.
 * Each lottery is a single campaign with its own lifecycle.
 */

import type { Lottery, LotteryDraw, TemplatePlacements } from './lotteryTypes'
import { createEmptyPlacements } from './lotteryTypes'
import { lotteryDraws } from './lotteryDrawMockData'

// ============================================================================
// Default Placements Configuration
// ============================================================================

const defaultPlacements: TemplatePlacements = {
  homeIcon: {
    defaultIconUrl: '/assets/lottery-icons/home-default.webp',
    drawIconUrl: '/assets/lottery-icons/home-draw.webp',
    claimIconUrl: '/assets/lottery-icons/home-claim.webp',
  },
  inGameIcon: {
    frontsideImageUrl: '/assets/lottery-icons/ingame-frontside.webp',
    backsideImageUrl: '/assets/lottery-icons/ingame-backside.webp',
    drawImageUrl: '/assets/lottery-icons/ingame-draw.webp',
    claimImageUrl: '/assets/lottery-icons/ingame-claim.webp',
  },
  inboxNotification: {
    enabled: true,
    winNotificationIconUrl: '/assets/lottery-icons/inbox-win.webp',
    lossNotificationIconUrl: '/assets/lottery-icons/inbox-loss.webp',
  },
}

// ============================================================================
// Lotteries (single campaign instances - NOT templates)
// ============================================================================

export const lotteries: Lottery[] = [
  {
    id: 1,
    code: 'lt-daily-jackpot-001',
    name: 'daily_jackpot',
    displayName: 'Daily Jackpot',
    description: 'Daily lottery draw with tickets earned from gameplay',
    displayDescription:
      '<h2>Daily Jackpot</h2><p>Play your favorite games and earn tickets for the daily draw! The more you play, the more chances you have to win big.</p>',
    detailsUrl: 'https://help.playfame.com/lottery/daily-jackpot',
    type: 'repeating',
    startAt: '2024-01-01T00:00:00Z',
    endAt: null,
    intervalMinutes: 1440, // 24 hours

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Daily Ticket',
    normalTicketParticleFontColor: '#FFD700',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Golden Ticket',
    goldenTicketParticleFontColor: '#FFD700',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 100,
    goldenTicketFinalDrawMultiplier: '1x',

    // Rewards
    claimExpirationMinutes: 1440,

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events (Story 5)
    ticketEarningEvents: [
      {
        id: 1,
        name: 'Slots Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 0.002,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: ['slots'],
      },
      {
        id: 2,
        name: 'Table Games',
        type: 'wager_trigger',
        ticketsPerUnit: 0.001,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: ['table'],
      },
      {
        id: 3,
        name: 'NetEnt Bonus',
        type: 'wager_trigger',
        ticketsPerUnit: 0.003,
        active: true,
        gameCodes: [],
        gameSuppliers: ['netent'],
        gameTypes: [],
      },
      {
        id: 4,
        name: 'Purchase Bonus',
        type: 'purchase_trigger',
        ticketsPerUnit: 0.1,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements (Story 16)
    placements: defaultPlacements,

    // Status per PRD: Active lottery in live mode
    status: 'active',
    testMode: false,

    // Real participant count (used for locking rules)
    participantCount: 77,

    createdAt: '2023-12-15T10:30:00Z',
    modifiedAt: '2024-01-10T14:22:00Z',
  },
  {
    id: 2,
    code: 'lt-weekly-mega-002',
    name: 'weekly_mega',
    displayName: 'Weekly Mega Draw',
    description: 'Massive weekly prize pool with huge rewards',
    displayDescription:
      '<h2>Weekly Mega Draw</h2><p>Collect tickets all week for a chance to win the massive weekly jackpot!</p>',
    detailsUrl: null,
    type: 'repeating',
    startAt: '2024-01-01T00:00:00Z',
    endAt: null,
    intervalMinutes: 10080, // 7 days

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Mega Ticket',
    normalTicketParticleFontColor: '#00D4FF',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Diamond Ticket',
    goldenTicketParticleFontColor: '#00D4FF',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 50,
    goldenTicketFinalDrawMultiplier: '2x',

    // Rewards
    claimExpirationMinutes: 4320, // 3 days

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 5,
        name: 'All Wagers',
        type: 'wager_trigger',
        ticketsPerUnit: 0.002,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: defaultPlacements,

    // Status per PRD: Active lottery in live mode
    status: 'active',
    testMode: false,

    // Real participant count
    participantCount: 156,

    createdAt: '2023-12-10T08:00:00Z',
    modifiedAt: '2024-01-08T16:45:00Z',
  },
  {
    id: 3,
    code: 'lt-hourly-mini-003',
    name: 'hourly_mini',
    displayName: 'Hourly Mini',
    description: 'Quick hourly draws with instant rewards',
    displayDescription: '<h2>Hourly Mini</h2><p>Fast-paced hourly draws for quick wins!</p>',
    detailsUrl: null,
    type: 'repeating',
    startAt: '2024-01-15T00:00:00Z',
    endAt: null,
    intervalMinutes: 60,

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Quick Ticket',
    normalTicketParticleFontColor: '#00FF88',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Lucky Ticket',
    goldenTicketParticleFontColor: '#00FF88',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 25,
    goldenTicketFinalDrawMultiplier: '1x',

    // Rewards
    claimExpirationMinutes: 120, // 2 hours

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 6,
        name: 'Fast Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 0.01,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: defaultPlacements,

    // Status per PRD: Active lottery in live mode
    status: 'active',
    testMode: false,

    // Real participant count
    participantCount: 43,

    createdAt: '2024-01-14T12:00:00Z',
    modifiedAt: '2024-01-15T09:00:00Z',
  },
  {
    id: 4,
    code: 'lt-holiday-special-004',
    name: 'holiday_special_2024',
    displayName: 'Holiday Special 2024',
    description: 'Special one-time holiday lottery event',
    displayDescription:
      '<h2>Holiday Special 2024</h2><p>Celebrate the holidays with our biggest one-time lottery event of the year!</p>',
    detailsUrl: 'https://help.playfame.com/lottery/holiday-special',
    type: 'one_time',
    startAt: '2024-12-25T00:00:00Z',
    endAt: '2024-12-25T23:59:59Z',
    intervalMinutes: null,

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Holiday Ticket',
    normalTicketParticleFontColor: '#FF0000',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Star Ticket',
    goldenTicketParticleFontColor: '#FFD700',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 20,
    goldenTicketFinalDrawMultiplier: '3x',

    // Rewards
    claimExpirationMinutes: 10080, // 7 days

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 7,
        name: 'Holiday Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 0.005,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
      {
        id: 8,
        name: 'Holiday Purchase',
        type: 'purchase_trigger',
        ticketsPerUnit: 0.5,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: defaultPlacements,

    // Status per PRD: Draft lottery (not yet activated)
    status: 'draft',
    testMode: false,

    // No participants yet (draft state)
    participantCount: 0,

    createdAt: '2024-11-01T10:00:00Z',
    modifiedAt: '2024-12-20T15:30:00Z',
  },
  {
    id: 5,
    code: 'lt-vip-monthly-005',
    name: 'vip_monthly',
    displayName: 'VIP Monthly Exclusive',
    description: 'High-stakes monthly lottery for VIP players',
    displayDescription:
      '<h2>VIP Monthly Exclusive</h2><p>Exclusive monthly draw for our most valued players. Premium prizes await!</p>',
    detailsUrl: null,
    type: 'repeating',
    startAt: '2024-02-01T00:00:00Z',
    endAt: null,
    intervalMinutes: 43200, // 30 days

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'VIP Ticket',
    normalTicketParticleFontColor: '#9B59B6',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Royal Ticket',
    goldenTicketParticleFontColor: '#E74C3C',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 200,
    goldenTicketFinalDrawMultiplier: '5x',

    // Rewards
    claimExpirationMinutes: 20160, // 14 days

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 9,
        name: 'VIP Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 0.0005,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: defaultPlacements,

    // Status per PRD: Active lottery in live mode
    status: 'active',
    testMode: false,

    // Real participant count
    participantCount: 89,

    createdAt: '2024-01-20T09:00:00Z',
    modifiedAt: '2024-01-28T11:15:00Z',
  },
  {
    id: 6,
    code: 'lt-test-lottery-006',
    name: 'test_lottery',
    displayName: 'Test Lottery',
    description: 'Internal test lottery for QA',
    displayDescription: '<h2>Test Lottery</h2><p>This is a test lottery for internal use only.</p>',
    detailsUrl: null,
    type: 'one_time',
    startAt: '2024-01-20T00:00:00Z',
    endAt: '2024-01-21T00:00:00Z',
    intervalMinutes: null,

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Test Ticket',
    normalTicketParticleFontColor: '#888888',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Test Golden',
    goldenTicketParticleFontColor: '#888888',
    goldenTicketsEnabled: false,
    goldenTicketThreshold: 5,
    goldenTicketFinalDrawMultiplier: '0x',

    // Rewards
    claimExpirationMinutes: 60,

    // Display
    themeId: null,
    themeName: null,

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 10,
        name: 'Test Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 1.0,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: createEmptyPlacements(),

    // Status per PRD: Ended lottery (was in test mode when running)
    status: 'ended',
    testMode: true, // Was in test mode when it ran

    // Had test participants (ended state is terminal)
    participantCount: 5,

    createdAt: '2024-01-19T14:00:00Z',
    modifiedAt: '2024-01-19T14:00:00Z',
  },
  {
    id: 7,
    code: 'lt-cancelled-promo-007',
    name: 'cancelled_holiday_promo',
    displayName: 'Holiday Bonus Draw (Cancelled)',
    description: 'Holiday promotional lottery - cancelled due to compliance review',
    displayDescription:
      '<h2>Holiday Bonus Draw</h2><p>Special holiday lottery with bonus prizes. <strong>This lottery has been cancelled.</strong></p>',
    detailsUrl: 'https://example.com/lottery/holiday-promo',
    type: 'repeating',
    startAt: '2024-01-01T00:00:00Z',
    endAt: '2024-01-31T23:59:59Z',
    intervalMinutes: 1440, // Daily draws

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Holiday Tickets',
    normalTicketParticleFontColor: '#FF0000',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Premium Holiday Tickets',
    goldenTicketParticleFontColor: '#FFD700',
    goldenTicketsEnabled: true,
    goldenTicketThreshold: 200,
    goldenTicketFinalDrawMultiplier: '3x',

    // Rewards
    claimExpirationMinutes: 2880, // 48 hours

    // Display
    themeId: 1,
    themeName: 'Default Theme',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 11,
        name: 'Holiday Wager Bonus',
        type: 'wager_trigger',
        ticketsPerUnit: 2.0,
        active: false,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
      {
        id: 12,
        name: 'Holiday Purchase Bonus',
        type: 'purchase_trigger',
        ticketsPerUnit: 5.0,
        active: false,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: defaultPlacements,

    // Status per PRD: Cancelled lottery (was soft cancelled)
    status: 'cancelled',
    testMode: false,

    // Cancellation details per PRD Story 5
    cancelledAt: '2024-01-15T14:30:00Z',
    cancelledBy: 'admin@playfame.com',
    cancelType: 'soft', // Users can still claim existing unclaimed rewards

    // Had real participants
    participantCount: 1247,

    createdAt: '2023-12-20T10:00:00Z',
    modifiedAt: '2024-01-15T14:30:00Z',
  },
  // Add one more lottery: Active in Test Mode (to demonstrate test mode scenario)
  {
    id: 8,
    code: 'lt-test-mode-008',
    name: 'test_mode_active',
    displayName: 'New Feature Test Lottery',
    description: 'Internal test lottery for testing new prize features',
    displayDescription: '<h2>Test Lottery</h2><p>Currently in test mode for QA verification.</p>',
    detailsUrl: null,
    type: 'repeating',
    startAt: '2024-01-25T00:00:00Z',
    endAt: '2024-02-25T23:59:59Z',
    intervalMinutes: 60,

    // Ticket Configuration
    normalTicketIconUrl: '/assets/lottery-theme/tickets_normal_bg.webp',
    normalTicketDisplayName: 'Test Ticket',
    normalTicketParticleFontColor: '#FF6B00',
    goldenTicketIconUrl: '/assets/lottery-theme/tickets_golden_bg.webp',
    goldenTicketDisplayName: 'Test Golden',
    goldenTicketParticleFontColor: '#FF6B00',
    goldenTicketsEnabled: false,
    goldenTicketThreshold: null,
    goldenTicketFinalDrawMultiplier: '1x',

    // Rewards
    claimExpirationMinutes: 60,

    // Display
    themeId: 1,
    themeName: 'Hourly Draw',

    // Ticket Earning Events
    ticketEarningEvents: [
      {
        id: 13,
        name: 'Test Wager',
        type: 'wager_trigger',
        ticketsPerUnit: 1.0,
        active: true,
        gameCodes: [],
        gameSuppliers: [],
        gameTypes: [],
      },
    ],

    // Placements
    placements: createEmptyPlacements(),

    // Status per PRD: Active lottery in TEST mode
    status: 'active',
    testMode: true, // Only internal users can be assigned

    // Test participants (internal users only)
    participantCount: 3,

    createdAt: '2024-01-25T10:00:00Z',
    modifiedAt: '2024-01-28T14:00:00Z',
  },
]

// Export alias for backwards compatibility
export const lotteryTemplates = lotteries

// ============================================================================
// Lottery Locking Helpers (per PRD Story 11)
// ============================================================================

/**
 * Check if a lottery is locked.
 * Per PRD, locking applies when:
 * 1. Status is 'active' (running lottery)
 * 2. Has at least 1 real participant (participantCount > 0)
 *
 * Note: Draft/Ended/Cancelled lotteries are never locked (draft is fully editable,
 * terminal states are read-only).
 */
export const isLotteryLocked = (lottery: Lottery): boolean => {
  // Only active lotteries can be locked
  if (lottery.status !== 'active') {
    return false
  }

  // Locked when has real participants
  return lottery.participantCount > 0
}

/** @deprecated Use isLotteryLocked instead */
export const isTemplateLocked = isLotteryLocked

/** Get draws for a specific lottery */
export const getDrawsForLottery = (lotteryId: number): LotteryDraw[] => {
  return lotteryDraws.filter((d) => d.templateId === lotteryId)
}

/** @deprecated Use getDrawsForLottery instead */
export const getDrawsForTemplate = getDrawsForLottery
