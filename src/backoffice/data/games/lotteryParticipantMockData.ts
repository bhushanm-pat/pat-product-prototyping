/**
 * Lottery Participant Mock Data
 * Player draw results (participations) for lottery draws.
 */

import type { LotteryParticipation } from './lotteryTypes'

// ============================================================================
// Lottery Participations (Player Draw Results)
// ============================================================================

export const lotteryParticipations: LotteryParticipation[] = [
  // Daily Jackpot Draw #18 - Winners
  {
    id: 10001,
    code: 'lp-daily18-win1-10001',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    accountId: 'ACC-10001',
    email: 'player1@example.com',
    ticketsUsed: 5,
    goldenTicketsUsed: 1,
    result: 'WON',
    position: 1,
    prizeBucketCode: 'lpb-daily18-1st-1001',
    rewardsGranted: [
      { type: 'sc_coin', amount: 5000 },
      { type: 'free_spin', gameCode: 'starburst', bonusCodePrefix: 'DAILY-FS', count: 50, betValue: 0.1 },
    ],
    claimed: true,
    claimedAt: '2024-01-18T18:05:00Z',
    expiresAt: null, // Already claimed
    createdAt: '2024-01-18T18:00:05Z',
  },
  {
    id: 10002,
    code: 'lp-daily18-win2-10002',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    accountId: 'ACC-10002',
    email: 'winner2@example.com',
    ticketsUsed: 10,
    goldenTicketsUsed: 0,
    result: 'WON',
    position: 2,
    prizeBucketCode: 'lpb-daily18-2nd-1002',
    rewardsGranted: [{ type: 'sc_coin', amount: 3000 }],
    claimed: true,
    claimedAt: '2024-01-18T18:10:00Z',
    expiresAt: null, // Already claimed
    createdAt: '2024-01-18T18:00:05Z',
  },
  {
    id: 10003,
    code: 'lp-daily18-lost1-10003',
    drawId: 101,
    drawCode: 'ld-daily-jan18-101',
    accountId: 'ACC-10003',
    email: 'gambler3@example.com',
    ticketsUsed: 3,
    goldenTicketsUsed: 0,
    result: 'LOST',
    position: null,
    prizeBucketCode: null,
    rewardsGranted: null,
    claimed: false,
    claimedAt: null,
    expiresAt: null, // No reward to claim
    createdAt: '2024-01-18T18:00:05Z',
  },
  // Hourly Mini Draw #72 - Winner
  {
    id: 10004,
    code: 'lp-hourly72-win1-10004',
    drawId: 301,
    drawCode: 'ld-hourly-jan18-15h-301',
    accountId: 'ACC-10005',
    email: 'quickplay@example.com',
    ticketsUsed: 2,
    goldenTicketsUsed: 0,
    result: 'WON',
    position: 1,
    prizeBucketCode: 'lpb-hourly72-1st-3001',
    rewardsGranted: [{ type: 'gc_coin', amount: 5000 }],
    claimed: true,
    claimedAt: '2024-01-18T15:02:00Z',
    expiresAt: null, // Already claimed
    createdAt: '2024-01-18T15:00:03Z',
  },
  // Daily Jackpot Draw #19 - Pending (currently collecting)
  {
    id: 10005,
    code: 'lp-daily19-pend1-10005',
    drawId: 102,
    drawCode: 'ld-daily-jan19-102',
    accountId: 'ACC-10001',
    email: 'player1@example.com',
    ticketsUsed: 20,
    goldenTicketsUsed: 5,
    result: 'PENDING',
    position: null,
    prizeBucketCode: null,
    rewardsGranted: null,
    claimed: false,
    claimedAt: null,
    expiresAt: null, // TBD after draw
    createdAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 10006,
    code: 'lp-daily19-pend2-10006',
    drawId: 102,
    drawCode: 'ld-daily-jan19-102',
    accountId: 'ACC-10004',
    email: 'highroller@example.com',
    ticketsUsed: 50,
    goldenTicketsUsed: 10,
    result: 'PENDING',
    position: null,
    prizeBucketCode: null,
    rewardsGranted: null,
    claimed: false,
    claimedAt: null,
    expiresAt: null, // TBD after draw
    createdAt: '2024-01-19T11:30:00Z',
  },
]

/** Get participations for a specific draw */
export const getParticipationsForDraw = (drawId: number): LotteryParticipation[] => {
  return lotteryParticipations.filter((p) => p.drawId === drawId)
}
