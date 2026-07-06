import type {
  DrawHistoryEntry,
  LotteryConfig,
  PendingDraw,
  QualificationPeriod,
  TicketBalance,
  UnclaimedReward,
  UserDrawResult,
  Winner,
  WinnerPosition,
} from '@/app/types/lottery'
import { generateMockWinners } from '@/app/stores/features/lottery/lotteryWinnerModel'

interface DrawStateInput {
  config: LotteryConfig
  tickets: TicketBalance
  forceWinPosition: WinnerPosition | null
  forceLose: boolean
}

interface CreatePendingDrawParams {
  config: LotteryConfig
  tickets: TicketBalance
  periodId: string
  drawTime: number
  result: UserDrawResult
  winners: Winner[]
}

interface CreatePreviewDrawParams {
  config: LotteryConfig
  tickets: TicketBalance
  periodId: string
  drawTime: number
  ticketCount: number
  forceWinPosition: WinnerPosition | null
  forceLose: boolean
}

interface CreateWonPreviewDrawParams {
  config: LotteryConfig
  tickets: TicketBalance
  periodId: string
  drawTime: number
  ticketCount: number
}

interface CreateClaimPreviewRewardParams {
  config: LotteryConfig
  periodId: string
  nowMs: number
}

export interface DrawBuildResult {
  pendingDraw: PendingDraw
  userResult: UserDrawResult
  totalTicketsForDraw: number
}

/** Create a qualification period from explicit time and ID inputs. */
export function createCurrentPeriod(config: LotteryConfig, periodId: string, nowMs: number): QualificationPeriod {
  const periodMs = config.periodMinutes * 60 * 1000
  const startTime = Math.floor(nowMs / periodMs) * periodMs

  return { id: periodId, startTime, endTime: startTime + periodMs }
}

/** Build the pending draw and notification-facing result details for a completed period. */
export function buildDrawFromState(state: DrawStateInput, drawTime: number, periodId: string): DrawBuildResult {
  const totalTicketsForDraw = state.tickets.regularTickets + state.tickets.goldenTickets
  const { winners, userResult } = generateMockWinners(
    state.config.defaultPrizePool,
    state.config.scPrizePool,
    state.config.freeSpinsPerWinner,
    state.config.prizeDistribution,
    state.forceWinPosition,
    state.forceLose,
    totalTicketsForDraw,
  )

  return {
    pendingDraw: createPendingDraw({
      config: state.config,
      tickets: state.tickets,
      periodId,
      drawTime,
      result: userResult,
      winners,
    }),
    userResult,
    totalTicketsForDraw,
  }
}

/** Create the pending draw shape stored until the user views the result. */
export function createPendingDraw(params: CreatePendingDrawParams): PendingDraw {
  return {
    periodId: params.periodId,
    drawTime: params.drawTime,
    result: params.result,
    winners: params.winners,
    prizePool: params.config.defaultPrizePool,
    scPrizePool: params.config.scPrizePool,
    freeSpinsPerWinner: params.config.freeSpinsPerWinner,
    currency: 'GC',
    ticketsUsed: params.tickets.regularTickets,
    goldenTicketsUsed: params.tickets.goldenTickets,
  }
}

/** Convert a viewed pending draw into a history entry. */
export function createHistoryEntry(pendingDraw: PendingDraw): DrawHistoryEntry {
  return {
    periodId: pendingDraw.periodId,
    drawTime: pendingDraw.drawTime,
    prizePool: pendingDraw.prizePool,
    scPrizePool: pendingDraw.scPrizePool,
    freeSpinsPerWinner: pendingDraw.freeSpinsPerWinner,
    currency: pendingDraw.currency,
    userTickets: pendingDraw.ticketsUsed,
    userGoldenTickets: pendingDraw.goldenTicketsUsed,
    result: pendingDraw.result,
    winners: pendingDraw.winners,
  }
}

/** Create a claimable reward with a deterministic expiration timestamp. */
export function createUnclaimedReward(
  pendingDraw: PendingDraw,
  result: Extract<UserDrawResult, { type: 'won' }>,
  claimExpirationMinutes: number,
  nowMs: number,
): UnclaimedReward {
  return {
    periodId: pendingDraw.periodId,
    drawTime: pendingDraw.drawTime,
    result,
    expirationTime: nowMs + claimExpirationMinutes * 60 * 1000,
    currency: pendingDraw.currency,
  }
}

/** Create a preview draw with explicit force-win/force-lose inputs. */
export function createPreviewDraw(params: CreatePreviewDrawParams): PendingDraw {
  const { winners, userResult } = generateMockWinners(
    params.config.defaultPrizePool,
    params.config.scPrizePool,
    params.config.freeSpinsPerWinner,
    params.config.prizeDistribution,
    params.forceWinPosition,
    params.forceLose,
    params.ticketCount,
  )

  return createPendingDraw({
    config: params.config,
    tickets: { ...params.tickets, regularTickets: params.ticketCount },
    periodId: params.periodId,
    drawTime: params.drawTime,
    result: userResult,
    winners,
  })
}

/** Create the deterministic winning preview draw used by demo preview mode. */
export function createWonPreviewDraw(params: CreateWonPreviewDrawParams): PendingDraw | null {
  const { winners } = generateMockWinners(
    params.config.defaultPrizePool,
    params.config.scPrizePool,
    params.config.freeSpinsPerWinner,
    params.config.prizeDistribution,
    1,
    false,
    params.ticketCount,
  )
  const firstWinner = winners[0]
  if (!firstWinner) return null

  return createPendingDraw({
    config: params.config,
    tickets: { ...params.tickets, regularTickets: params.ticketCount },
    periodId: params.periodId,
    drawTime: params.drawTime,
    result: {
      type: 'won',
      position: 1,
      amount: firstWinner.amount,
      scAmount: firstWinner.scAmount,
      freeSpins: firstWinner.freeSpins,
    },
    winners,
  })
}

/** Create the claim-preview reward shown in demo preview mode. */
export function createClaimPreviewReward(params: CreateClaimPreviewRewardParams): UnclaimedReward {
  return {
    periodId: params.periodId,
    drawTime: params.nowMs - 60000,
    result: { type: 'won', position: 1, amount: 20000, scAmount: 200, freeSpins: 10 },
    expirationTime: params.nowMs + params.config.claimExpirationMinutes * 60 * 1000,
    currency: 'GC',
  }
}
