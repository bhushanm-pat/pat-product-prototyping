/**
 * Lottery Draw Mock Data
 * Draw instances within lotteries, plus draw-level helper functions
 * (index calculation, next-draw lookup, prize-table editability).
 */

import type { Lottery, LotteryDraw } from './lotteryTypes'

// ============================================================================
// Lottery Draws
// ============================================================================

export const lotteryDraws: LotteryDraw[] = [
  // Daily Jackpot - Multiple draws
  {
    id: 101,
    code: 'ld-daily-jan18-101',
    templateId: 1,
    templateCode: 'lt-daily-jackpot-001',
    templateName: 'Daily Jackpot',
    drawNumber: 18,
    index: 18, // 1-based index by drawAt ascending
    collectingStartAt: '2024-01-17T18:00:00Z',
    drawAt: '2024-01-18T18:00:00Z',
    status: 'COMPLETED',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 1250,
    totalParticipants: 45,
    winnersCount: 3,
    completedAt: '2024-01-18T18:00:05Z',
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-17T18:00:00Z',
    modifiedAt: '2024-01-18T18:00:05Z',
  },
  {
    id: 102,
    code: 'ld-daily-jan19-102',
    templateId: 1,
    templateCode: 'lt-daily-jackpot-001',
    templateName: 'Daily Jackpot',
    drawNumber: 19,
    index: 19,
    collectingStartAt: '2024-01-18T18:00:00Z',
    drawAt: '2024-01-19T18:00:00Z',
    status: 'COLLECTING',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 890,
    totalParticipants: 32,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-18T18:00:05Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 103,
    code: 'ld-daily-jan20-103',
    templateId: 1,
    templateCode: 'lt-daily-jackpot-001',
    templateName: 'Daily Jackpot',
    drawNumber: 20,
    index: 20,
    collectingStartAt: '2024-01-19T18:00:00Z',
    drawAt: '2024-01-20T18:00:00Z',
    status: 'SCHEDULED',
    prizeTableStatus: 'CONFIGURED',
    totalTicketsEntered: 0,
    totalParticipants: 0,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-19T09:00:00Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },
  {
    id: 104,
    code: 'ld-daily-jan21-104',
    templateId: 1,
    templateCode: 'lt-daily-jackpot-001',
    templateName: 'Daily Jackpot',
    drawNumber: 21,
    index: 21,
    collectingStartAt: '2024-01-20T18:00:00Z',
    drawAt: '2024-01-21T18:00:00Z',
    status: 'SCHEDULED',
    prizeTableStatus: 'PENDING',
    totalTicketsEntered: 0,
    totalParticipants: 0,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-20T09:00:00Z',
    modifiedAt: '2024-01-20T09:00:00Z',
  },
  // Weekly Mega Draw
  {
    id: 201,
    code: 'ld-weekly-jan21-201',
    templateId: 2,
    templateCode: 'lt-weekly-mega-002',
    templateName: 'Weekly Mega Draw',
    drawNumber: 3,
    index: 3,
    collectingStartAt: '2024-01-14T20:00:00Z',
    drawAt: '2024-01-21T20:00:00Z',
    status: 'COLLECTING',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 5420,
    totalParticipants: 156,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-14T20:00:00Z',
    modifiedAt: '2024-01-19T14:00:00Z',
  },
  {
    id: 202,
    code: 'ld-weekly-jan28-202',
    templateId: 2,
    templateCode: 'lt-weekly-mega-002',
    templateName: 'Weekly Mega Draw',
    drawNumber: 4,
    index: 4,
    collectingStartAt: '2024-01-21T20:00:00Z',
    drawAt: '2024-01-28T20:00:00Z',
    status: 'SCHEDULED',
    prizeTableStatus: 'PENDING',
    totalTicketsEntered: 0,
    totalParticipants: 0,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-19T09:00:00Z',
    modifiedAt: '2024-01-19T09:00:00Z',
  },
  // Hourly Mini - Recent draws
  {
    id: 301,
    code: 'ld-hourly-jan18-15h-301',
    templateId: 3,
    templateCode: 'lt-hourly-mini-003',
    templateName: 'Hourly Mini',
    drawNumber: 72,
    index: 72,
    collectingStartAt: '2024-01-18T14:00:00Z',
    drawAt: '2024-01-18T15:00:00Z',
    status: 'COMPLETED',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 180,
    totalParticipants: 28,
    winnersCount: 1,
    completedAt: '2024-01-18T15:00:03Z',
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-18T14:00:00Z',
    modifiedAt: '2024-01-18T15:00:03Z',
  },
  {
    id: 302,
    code: 'ld-hourly-jan18-16h-302',
    templateId: 3,
    templateCode: 'lt-hourly-mini-003',
    templateName: 'Hourly Mini',
    drawNumber: 73,
    index: 73,
    collectingStartAt: '2024-01-18T15:00:00Z',
    drawAt: '2024-01-18T16:00:00Z',
    status: 'COLLECTING',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 95,
    totalParticipants: 15,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-18T15:00:03Z',
    modifiedAt: '2024-01-18T15:45:00Z',
  },
  // Holiday Special - One-time
  {
    id: 401,
    code: 'ld-holiday-dec25-401',
    templateId: 4,
    templateCode: 'lt-holiday-special-004',
    templateName: 'Holiday Special 2024',
    drawNumber: 1,
    index: 1,
    collectingStartAt: '2024-12-20T00:00:00Z',
    drawAt: '2024-12-25T23:59:59Z',
    status: 'SCHEDULED',
    prizeTableStatus: 'CONFIGURED',
    totalTicketsEntered: 0,
    totalParticipants: 0,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-11-01T10:00:00Z',
    modifiedAt: '2024-12-20T15:30:00Z',
  },
  // VIP Monthly
  {
    id: 501,
    code: 'ld-vip-feb01-501',
    templateId: 5,
    templateCode: 'lt-vip-monthly-005',
    templateName: 'VIP Monthly Exclusive',
    drawNumber: 1,
    index: 1,
    collectingStartAt: '2024-01-01T00:00:00Z',
    drawAt: '2024-02-01T00:00:00Z',
    status: 'COLLECTING',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 12500,
    totalParticipants: 89,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-01T00:00:00Z',
    modifiedAt: '2024-01-25T16:00:00Z',
  },
  // Retracted Holiday Promo - Cancelled draw (Story 10)
  {
    id: 701,
    code: 'ld-holiday-jan15-701',
    templateId: 7,
    templateCode: 'lt-retracted-promo-007',
    templateName: 'Holiday Bonus Draw (Cancelled)',
    drawNumber: 15,
    index: 15,
    collectingStartAt: '2024-01-14T00:00:00Z',
    drawAt: '2024-01-15T00:00:00Z',
    status: 'CANCELLED',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 8750,
    totalParticipants: 423,
    winnersCount: 0,
    completedAt: null,
    cancelledBy: 'admin@playfame.com',
    cancellationReason: 'Lottery retracted due to compliance review - draw cancelled as part of soft retraction',
    createdAt: '2024-01-14T00:00:00Z',
    modifiedAt: '2024-01-15T14:30:00Z',
  },
  // Test Lottery - Completed with no winners (edge case example)
  {
    id: 601,
    code: 'ld-test-jan20-601',
    templateId: 6,
    templateCode: 'lt-test-lottery-006',
    templateName: 'Test Lottery',
    drawNumber: 1,
    index: 1,
    collectingStartAt: '2024-01-20T00:00:00Z',
    drawAt: '2024-01-21T00:00:00Z',
    status: 'COMPLETED',
    prizeTableStatus: 'LOCKED',
    totalTicketsEntered: 0, // No tickets entered
    totalParticipants: 0, // No participants
    winnersCount: 0, // No winners - edge case
    completedAt: '2024-01-21T00:00:05Z',
    cancelledBy: null,
    cancellationReason: null,
    createdAt: '2024-01-20T00:00:00Z',
    modifiedAt: '2024-01-21T00:00:05Z',
  },
]

// ============================================================================
// Draw Helper Functions
// ============================================================================

/**
 * Calculate 1-based index for a draw within its lottery.
 * Index is ordered by drawAt ascending (earliest draw = index 1).
 */
export const calculateDrawIndex = (draw: LotteryDraw, allDrawsForLottery: LotteryDraw[]): number => {
  const sorted = [...allDrawsForLottery].sort((a, b) => new Date(a.drawAt).getTime() - new Date(b.drawAt).getTime())
  return sorted.findIndex((d) => d.id === draw.id) + 1
}

/**
 * Get the next draw for a lottery (first SCHEDULED or COLLECTING draw by date).
 * Returns null if no upcoming draws exist.
 */
export const getNextDraw = (lotteryId: number): LotteryDraw | null => {
  const draws = lotteryDraws.filter((d) => d.templateId === lotteryId)
  const upcomingDraws = draws
    .filter((d) => d.status === 'SCHEDULED' || d.status === 'COLLECTING')
    .sort((a, b) => new Date(a.drawAt).getTime() - new Date(b.drawAt).getTime())

  return upcomingDraws[0] ?? null
}

/**
 * Check if a draw is the next draw for its template.
 * Used to determine if prize table should be locked.
 */
export const isNextDraw = (draw: LotteryDraw): boolean => {
  const nextDraw = getNextDraw(draw.templateId)
  return nextDraw !== null && nextDraw.id === draw.id
}

/**
 * Check if a draw's prize table is editable.
 * Per PRD Story 11, prize table is NOT editable if:
 * - Draw is completed or cancelled
 * - Draw is the next draw AND lottery is locked (has participants)
 */
export const isPrizeTableEditable = (draw: LotteryDraw, lottery: Lottery): boolean => {
  // Completed or cancelled draws are never editable
  if (draw.status === 'COMPLETED' || draw.status === 'CANCELLED' || draw.status === 'DRAWING') {
    return false
  }

  // If lottery is locked and this is the next draw, prize table is locked
  if (lottery.status === 'active' && lottery.participantCount > 0 && isNextDraw(draw)) {
    return false
  }

  return true
}
