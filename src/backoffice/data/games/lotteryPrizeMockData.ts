/**
 * Lottery Prize Mock Data
 * Prize bucket definitions per draw, plus reward formatting and summary helpers.
 */

import type { LotteryPrizeBucket, PrizeSummary, RewardConfig } from './lotteryTypes'

// ============================================================================
// Lottery Prize Buckets (Per-Draw Configuration)
// ============================================================================

export const lotteryPrizeBuckets: LotteryPrizeBucket[] = [
  // Daily Jackpot Draw #18 (Jan 18) - Completed draw with full prize table
  {
    id: 1001,
    code: 'lpb-daily18-1st-1001',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    positionFrom: 1,
    positionTo: 1,
    displayName: '1st Place',
    rewards: [
      { type: 'sc_coin', amount: 5000 },
      { type: 'free_spin', gameCode: 'starburst', bonusCodePrefix: 'DAILY-FS', count: 50, betValue: 0.1 },
    ],
    sortOrder: 1,
    createdAt: '2024-01-17T12:00:00Z',
    modifiedAt: '2024-01-17T12:00:00Z',
  },
  {
    id: 1002,
    code: 'lpb-daily18-2nd-1002',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [{ type: 'sc_coin', amount: 3000 }],
    sortOrder: 2,
    createdAt: '2024-01-17T12:00:00Z',
    modifiedAt: '2024-01-17T12:00:00Z',
  },
  {
    id: 1003,
    code: 'lpb-daily18-3rd-1003',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    positionFrom: 3,
    positionTo: 3,
    displayName: '3rd Place',
    rewards: [{ type: 'sc_coin', amount: 2000 }],
    sortOrder: 3,
    createdAt: '2024-01-17T12:00:00Z',
    modifiedAt: '2024-01-17T12:00:00Z',
  },

  // Daily Jackpot Draw #19 (Jan 19) - Currently collecting
  {
    id: 1004,
    code: 'lpb-daily19-1st-1004',
    drawId: 102,
    drawCode: 'ld-daily-jan19-102',
    positionFrom: 1,
    positionTo: 1,
    displayName: '1st Place',
    rewards: [
      { type: 'sc_coin', amount: 5500 },
      { type: 'free_spin', gameCode: 'gonzos-quest', bonusCodePrefix: 'DAILY-FS', count: 75, betValue: 0.1 },
    ],
    sortOrder: 1,
    createdAt: '2024-01-18T09:00:00Z',
    modifiedAt: '2024-01-18T09:00:00Z',
  },
  {
    id: 1005,
    code: 'lpb-daily19-2nd-1005',
    drawId: 102,
    drawCode: 'ld-daily-jan19-102',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [{ type: 'sc_coin', amount: 3200 }],
    sortOrder: 2,
    createdAt: '2024-01-18T09:00:00Z',
    modifiedAt: '2024-01-18T09:00:00Z',
  },
  {
    id: 1006,
    code: 'lpb-daily19-3rd-1006',
    drawId: 102,
    drawCode: 'ld-daily-jan19-102',
    positionFrom: 3,
    positionTo: 3,
    displayName: '3rd Place',
    rewards: [{ type: 'sc_coin', amount: 2100 }],
    sortOrder: 3,
    createdAt: '2024-01-18T09:00:00Z',
    modifiedAt: '2024-01-18T09:00:00Z',
  },

  // Daily Jackpot Draw #20 (Jan 20) - Scheduled, configured
  {
    id: 1007,
    code: 'lpb-daily20-1st-1007',
    drawId: 103,
    drawCode: 'ld-daily-jan20-103',
    positionFrom: 1,
    positionTo: 1,
    displayName: '1st Place',
    rewards: [{ type: 'sc_coin', amount: 6000 }],
    sortOrder: 1,
    createdAt: '2024-01-19T09:00:00Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 1008,
    code: 'lpb-daily20-2nd-1008',
    drawId: 103,
    drawCode: 'ld-daily-jan20-103',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [{ type: 'sc_coin', amount: 3500 }],
    sortOrder: 2,
    createdAt: '2024-01-19T09:00:00Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 1009,
    code: 'lpb-daily20-3rd-1009',
    drawId: 103,
    drawCode: 'ld-daily-jan20-103',
    positionFrom: 3,
    positionTo: 3,
    displayName: '3rd Place',
    rewards: [{ type: 'sc_coin', amount: 2200 }],
    sortOrder: 3,
    createdAt: '2024-01-19T09:00:00Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },

  // Weekly Mega Draw #3 (Jan 21) - Complex prize table with multiple reward types
  {
    id: 2001,
    code: 'lpb-weekly3-1st-2001',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 1,
    positionTo: 1,
    displayName: '1st Place Grand Prize',
    rewards: [
      { type: 'sc_coin', amount: 25000 },
      { type: 'free_spin', gameCode: 'mega-moolah', bonusCodePrefix: 'WEEKLY-FS', count: 200, betValue: 0.25 },
      { type: 'gc_coin', amount: 50000 },
    ],
    sortOrder: 1,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 2002,
    code: 'lpb-weekly3-2nd-2002',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [
      { type: 'sc_coin', amount: 12500 },
      { type: 'free_spin', gameCode: 'book-of-dead', bonusCodePrefix: 'WEEKLY-FS', count: 100, betValue: 0.2 },
    ],
    sortOrder: 2,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 2003,
    code: 'lpb-weekly3-3rd-2003',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 3,
    positionTo: 3,
    displayName: '3rd Place',
    rewards: [{ type: 'sc_coin', amount: 7500 }],
    sortOrder: 3,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 2004,
    code: 'lpb-weekly3-4to5-2004',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 4,
    positionTo: 5,
    displayName: '4th-5th Place',
    rewards: [{ type: 'sc_coin', amount: 2500 }],
    sortOrder: 4,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 2005,
    code: 'lpb-weekly3-6to10-2005',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 6,
    positionTo: 10,
    displayName: '6th-10th Place',
    rewards: [{ type: 'gc_coin', amount: 10000 }],
    sortOrder: 5,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },
  {
    id: 2006,
    code: 'lpb-weekly3-11to50-2006',
    drawId: 201,
    drawCode: 'ld-weekly-jan21-201',
    positionFrom: 11,
    positionTo: 50,
    displayName: 'Runner Up',
    rewards: [{ type: 'lottery_ticket', lotteryCode: 'lt-daily-jackpot-001', regularTickets: 10 }],
    sortOrder: 6,
    createdAt: '2024-01-14T10:00:00Z',
    modifiedAt: '2024-01-14T10:00:00Z',
  },

  // Hourly Mini Draw #72 (Jan 18 15:00) - Simple single winner
  {
    id: 3001,
    code: 'lpb-hourly72-1st-3001',
    drawId: 301,
    drawCode: 'ld-hourly-jan18-15h-301',
    positionFrom: 1,
    positionTo: 1,
    displayName: 'Winner',
    rewards: [{ type: 'gc_coin', amount: 5000 }],
    sortOrder: 1,
    createdAt: '2024-01-18T14:00:00Z',
    modifiedAt: '2024-01-18T14:00:00Z',
  },

  // Hourly Mini Draw #73 (Jan 18 16:00) - Currently collecting
  {
    id: 3002,
    code: 'lpb-hourly73-1st-3002',
    drawId: 302,
    drawCode: 'ld-hourly-jan18-16h-302',
    positionFrom: 1,
    positionTo: 1,
    displayName: 'Winner',
    rewards: [{ type: 'gc_coin', amount: 5000 }],
    sortOrder: 1,
    createdAt: '2024-01-18T15:00:00Z',
    modifiedAt: '2024-01-18T15:00:00Z',
  },

  // Holiday Special Draw - Extensive prize table
  {
    id: 4001,
    code: 'lpb-holiday-1st-4001',
    drawId: 401,
    drawCode: 'ld-holiday-dec25-401',
    positionFrom: 1,
    positionTo: 1,
    displayName: 'Grand Prize',
    rewards: [
      { type: 'sc_coin', amount: 50000 },
      { type: 'gc_coin', amount: 100000 },
      { type: 'free_spin', gameCode: 'xmas-spirit', bonusCodePrefix: 'HOLIDAY-FS', count: 500, betValue: 0.5 },
    ],
    sortOrder: 1,
    createdAt: '2024-12-01T10:00:00Z',
    modifiedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 4002,
    code: 'lpb-holiday-2nd-4002',
    drawId: 401,
    drawCode: 'ld-holiday-dec25-401',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [
      { type: 'sc_coin', amount: 25000 },
      { type: 'free_spin', gameCode: 'winter-wonderland', bonusCodePrefix: 'HOLIDAY-FS', count: 250, betValue: 0.25 },
    ],
    sortOrder: 2,
    createdAt: '2024-12-01T10:00:00Z',
    modifiedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 4003,
    code: 'lpb-holiday-3rd-4003',
    drawId: 401,
    drawCode: 'ld-holiday-dec25-401',
    positionFrom: 3,
    positionTo: 3,
    displayName: '3rd Place',
    rewards: [{ type: 'sc_coin', amount: 12500 }],
    sortOrder: 3,
    createdAt: '2024-12-01T10:00:00Z',
    modifiedAt: '2024-12-01T10:00:00Z',
  },
  {
    id: 4004,
    code: 'lpb-holiday-4to10-4004',
    drawId: 401,
    drawCode: 'ld-holiday-dec25-401',
    positionFrom: 4,
    positionTo: 10,
    displayName: '4th-10th Place',
    rewards: [{ type: 'sc_coin', amount: 5000 }],
    sortOrder: 4,
    createdAt: '2024-12-01T10:00:00Z',
    modifiedAt: '2024-12-01T10:00:00Z',
  },

  // VIP Monthly Draw - High-value prizes
  {
    id: 5001,
    code: 'lpb-vip1-1st-5001',
    drawId: 501,
    drawCode: 'ld-vip-feb01-501',
    positionFrom: 1,
    positionTo: 1,
    displayName: 'VIP Grand Prize',
    rewards: [
      { type: 'sc_coin', amount: 100000 },
      { type: 'gc_coin', amount: 250000 },
      { type: 'free_spin', gameCode: 'divine-fortune', bonusCodePrefix: 'VIP-FS', count: 1000, betValue: 1.0 },
    ],
    sortOrder: 1,
    createdAt: '2024-01-01T10:00:00Z',
    modifiedAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 5002,
    code: 'lpb-vip1-2nd-5002',
    drawId: 501,
    drawCode: 'ld-vip-feb01-501',
    positionFrom: 2,
    positionTo: 2,
    displayName: '2nd Place',
    rewards: [
      { type: 'sc_coin', amount: 50000 },
      { type: 'free_spin', gameCode: 'jackpot-6000', bonusCodePrefix: 'VIP-FS', count: 500, betValue: 0.5 },
    ],
    sortOrder: 2,
    createdAt: '2024-01-01T10:00:00Z',
    modifiedAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 5003,
    code: 'lpb-vip1-3to5-5003',
    drawId: 501,
    drawCode: 'ld-vip-feb01-501',
    positionFrom: 3,
    positionTo: 5,
    displayName: '3rd-5th Place',
    rewards: [{ type: 'sc_coin', amount: 20000 }],
    sortOrder: 3,
    createdAt: '2024-01-01T10:00:00Z',
    modifiedAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 5004,
    code: 'lpb-vip1-6to10-5004',
    drawId: 501,
    drawCode: 'ld-vip-feb01-501',
    positionFrom: 6,
    positionTo: 10,
    displayName: '6th-10th Place',
    rewards: [{ type: 'sc_coin', amount: 10000 }],
    sortOrder: 4,
    createdAt: '2024-01-01T10:00:00Z',
    modifiedAt: '2024-01-01T10:00:00Z',
  },
  {
    id: 5005,
    code: 'lpb-vip1-11to20-5005',
    drawId: 501,
    drawCode: 'ld-vip-feb01-501',
    positionFrom: 11,
    positionTo: 20,
    displayName: '11th-20th Place',
    rewards: [
      { type: 'gc_coin', amount: 25000 },
      { type: 'lottery_ticket', lotteryCode: 'lt-weekly-mega-002', regularTickets: 25 },
    ],
    sortOrder: 5,
    createdAt: '2024-01-01T10:00:00Z',
    modifiedAt: '2024-01-01T10:00:00Z',
  },
]

// ============================================================================
// Prize Helper Functions
// ============================================================================

/** Get prize buckets for a specific draw */
export const getPrizeBucketsForDraw = (drawId: number): LotteryPrizeBucket[] => {
  return lotteryPrizeBuckets.filter((pb) => pb.drawId === drawId).sort((a, b) => a.sortOrder - b.sortOrder)
}

/** Format reward for display */
export const formatReward = (reward: RewardConfig): string => {
  switch (reward.type) {
    case 'sc_coin':
      return `${reward.amount.toLocaleString()} SC`
    case 'gc_coin':
      return `${reward.amount.toLocaleString()} GC`
    case 'free_spin':
      return `${String(reward.count)} Free Spins (${reward.gameCode})`
    case 'lottery_ticket':
      return `${String(reward.regularTickets)} Tickets (${reward.lotteryCode})`
    case 'purchase_offer':
      return `${String(reward.discountPercentage)}% Off (${reward.offerCode})`
    case 'xp_variant':
      return `${String(reward.xpAmount)} XP (${reward.variantCode})`
    case 'random_reward':
      return `Random Reward (${reward.templateCode})`
    default:
      return 'Unknown Reward'
  }
}

/** Format rewards array for display */
export const formatRewards = (rewards: RewardConfig[]): string => {
  return rewards.map(formatReward).join(' + ')
}

/**
 * Calculate prize summary for a draw from its prize buckets.
 * Aggregates totals for each reward type across all buckets.
 */
export const calculatePrizeSummary = (drawId: number): PrizeSummary => {
  const buckets = getPrizeBucketsForDraw(drawId)
  const summary: PrizeSummary = {
    totalGC: 0,
    totalSC: 0,
    freeSpinsCount: 0,
    randomRewardsCount: 0,
    xpVariantsCount: 0,
    purchaseOffersCount: 0,
  }

  for (const bucket of buckets) {
    // Multiply by positions in bucket for accurate totals
    const positionsCount = bucket.positionTo - bucket.positionFrom + 1
    for (const reward of bucket.rewards) {
      switch (reward.type) {
        case 'gc_coin':
          summary.totalGC += reward.amount * positionsCount
          break
        case 'sc_coin':
          summary.totalSC += reward.amount * positionsCount
          break
        case 'free_spin':
          summary.freeSpinsCount += reward.count * positionsCount
          break
        case 'random_reward':
          summary.randomRewardsCount += positionsCount
          break
        case 'xp_variant':
          summary.xpVariantsCount += positionsCount
          break
        case 'purchase_offer':
          summary.purchaseOffersCount += positionsCount
          break
      }
    }
  }

  return summary
}
