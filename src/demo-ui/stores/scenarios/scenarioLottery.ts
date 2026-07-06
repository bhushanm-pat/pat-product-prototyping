import { INITIAL_LOTTERY_STATE } from '@/app/stores/features/lotteryHelpers'
import { useLotteryStore } from '@/app/stores/features/useLotteryStore'
import type {
  DrawHistoryEntry,
  PendingDraw,
  TicketBalance,
  UnclaimedReward,
  UserDrawResult,
  Winner,
  WinnerPosition,
} from '@/app/types/lottery'
import type { LotterySnapshot } from '@/demo-ui/types/scenario'

import {
  isNonBlankString,
  isNonNegativeFiniteNumber,
  isNonNegativeSafeInteger,
  isRecord,
  oneOfNumber,
  oneOfString,
} from './scenarioSnapshotGuards'

const WINNER_POSITIONS = new Set<WinnerPosition>([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
const CURRENCY_VALUES = new Set<'GC' | 'SC'>(['GC', 'SC'])

function parseWinnerPosition(value: unknown): WinnerPosition | null {
  return oneOfNumber(value, WINNER_POSITIONS)
}

function parseCurrency(value: unknown): 'GC' | 'SC' | null {
  return oneOfString(value, CURRENCY_VALUES)
}

function parseTicketBalance(value: unknown): TicketBalance | null {
  if (!isRecord(value)) return null
  if (!isNonNegativeSafeInteger(value.regularTickets)) return null
  if (!isNonNegativeSafeInteger(value.goldenTickets)) return null
  if (!isNonNegativeSafeInteger(value.sessionTickets)) return null
  if (!isProgressRatio(value.goldenProgress) || !isProgressRatio(value.progressToNextTicket)) return null

  return {
    goldenProgress: value.goldenProgress,
    goldenTickets: value.goldenTickets,
    progressToNextTicket: value.progressToNextTicket,
    regularTickets: value.regularTickets,
    sessionTickets: value.sessionTickets,
  }
}

function isProgressRatio(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 && value <= 1
}

function parseWonResult(value: Record<string, unknown>): Extract<UserDrawResult, { type: 'won' }> | null {
  const position = parseWinnerPosition(value.position)
  if (position === null) return null
  if (!isNonNegativeFiniteNumber(value.amount)) return null
  if (!isNonNegativeFiniteNumber(value.scAmount)) return null
  if (!isNonNegativeFiniteNumber(value.freeSpins)) return null

  return {
    amount: value.amount,
    freeSpins: value.freeSpins,
    position,
    scAmount: value.scAmount,
    type: 'won',
  }
}

function parseUserDrawResult(value: unknown): UserDrawResult | null {
  if (!isRecord(value) || typeof value.type !== 'string') return null

  if (value.type === 'not_participated') return { type: 'not_participated' }
  if (value.type === 'lost') {
    return isNonNegativeSafeInteger(value.ticketsUsed) ? { ticketsUsed: value.ticketsUsed, type: 'lost' } : null
  }
  if (value.type === 'won') return parseWonResult(value)
  return null
}

function parseWinner(value: unknown): Winner | null {
  if (!isRecord(value)) return null
  const position = parseWinnerPosition(value.position)
  if (position === null || !isNonBlankString(value.displayName)) return null
  if (!isNonNegativeFiniteNumber(value.amount)) return null
  if (!isNonNegativeFiniteNumber(value.scAmount)) return null
  if (!isNonNegativeFiniteNumber(value.freeSpins)) return null
  if (typeof value.isCurrentUser !== 'boolean') return null
  const location = isNonBlankString(value.location) ? value.location : undefined

  return {
    amount: value.amount,
    displayName: value.displayName,
    freeSpins: value.freeSpins,
    isCurrentUser: value.isCurrentUser,
    ...(location === undefined ? {} : { location }),
    position,
    scAmount: value.scAmount,
  }
}

function parseWinners(value: unknown): Winner[] | null {
  if (!Array.isArray(value)) return null
  const winners = value.map(parseWinner)
  return winners.some((winner) => winner === null)
    ? null
    : winners.filter((winner): winner is Winner => winner !== null)
}

function parsePendingDraw(value: unknown): PendingDraw | null {
  if (!isRecord(value)) return null
  if (!isNonBlankString(value.periodId)) return null
  if (!isNonNegativeFiniteNumber(value.drawTime)) return null
  const result = parseUserDrawResult(value.result)
  const winners = parseWinners(value.winners)
  const currency = parseCurrency(value.currency)
  if (result === null || winners === null || currency === null) return null
  if (!isNonNegativeFiniteNumber(value.prizePool)) return null
  if (!isNonNegativeFiniteNumber(value.scPrizePool)) return null
  if (!isNonNegativeFiniteNumber(value.freeSpinsPerWinner)) return null
  if (!isNonNegativeSafeInteger(value.ticketsUsed)) return null
  if (!isNonNegativeSafeInteger(value.goldenTicketsUsed)) return null

  return {
    currency,
    drawTime: value.drawTime,
    freeSpinsPerWinner: value.freeSpinsPerWinner,
    goldenTicketsUsed: value.goldenTicketsUsed,
    periodId: value.periodId,
    prizePool: value.prizePool,
    result,
    scPrizePool: value.scPrizePool,
    ticketsUsed: value.ticketsUsed,
    winners,
  }
}

function parseUnclaimedReward(value: unknown): UnclaimedReward | null {
  if (!isRecord(value)) return null
  if (!isNonBlankString(value.periodId)) return null
  if (!isNonNegativeFiniteNumber(value.drawTime)) return null
  if (!isNonNegativeFiniteNumber(value.expirationTime)) return null
  const result = parseUserDrawResult(value.result)
  const currency = parseCurrency(value.currency)
  if (result === null || result.type !== 'won' || currency === null) return null

  return {
    currency,
    drawTime: value.drawTime,
    expirationTime: value.expirationTime,
    periodId: value.periodId,
    result,
  }
}

function parseDrawHistoryEntry(value: unknown): DrawHistoryEntry | null {
  if (!isRecord(value)) return null
  if (!isNonBlankString(value.periodId)) return null
  if (!isNonNegativeFiniteNumber(value.drawTime)) return null
  const result = parseUserDrawResult(value.result)
  const winners = parseWinners(value.winners)
  const currency = parseCurrency(value.currency)
  if (result === null || winners === null || currency === null) return null
  if (!isNonNegativeFiniteNumber(value.prizePool)) return null
  if (!isNonNegativeFiniteNumber(value.scPrizePool)) return null
  if (!isNonNegativeFiniteNumber(value.freeSpinsPerWinner)) return null
  if (!isNonNegativeSafeInteger(value.userTickets)) return null
  if (!isNonNegativeSafeInteger(value.userGoldenTickets)) return null

  return {
    currency,
    drawTime: value.drawTime,
    freeSpinsPerWinner: value.freeSpinsPerWinner,
    periodId: value.periodId,
    prizePool: value.prizePool,
    result,
    scPrizePool: value.scPrizePool,
    userGoldenTickets: value.userGoldenTickets,
    userTickets: value.userTickets,
    winners,
  }
}

function parseDrawHistory(value: unknown): DrawHistoryEntry[] | null {
  if (!Array.isArray(value)) return null
  const entries = value.map(parseDrawHistoryEntry)
  return entries.some((entry) => entry === null)
    ? null
    : entries.filter((entry): entry is DrawHistoryEntry => entry !== null)
}

function parseForceWinPosition(value: unknown): WinnerPosition | null {
  if (value === null) return null
  return parseWinnerPosition(value)
}

function hasValidNullablePendingDraw(value: unknown): boolean {
  return value === null || parsePendingDraw(value) !== null
}

function hasValidNullableUnclaimedReward(value: unknown): boolean {
  return value === null || parseUnclaimedReward(value) !== null
}

function createDefaultLotterySnapshot(): LotterySnapshot {
  return {
    drawHistory: [],
    forceLose: false,
    forceWinPosition: null,
    pendingDraw: null,
    tickets: structuredClone(INITIAL_LOTTERY_STATE.tickets),
    unclaimedReward: null,
  }
}

/** Extracts current Lottery simulator state for reusable scenario setups. */
export function extractLotterySnapshot(): LotterySnapshot {
  const state = useLotteryStore.getState()

  return {
    drawHistory: structuredClone(state.drawHistory),
    forceLose: state.forceLose,
    forceWinPosition: state.forceWinPosition,
    pendingDraw: structuredClone(state.pendingDraw),
    tickets: structuredClone(state.tickets),
    unclaimedReward: structuredClone(state.unclaimedReward),
  }
}

/** Normalizes imported or legacy Lottery simulator state. */
export function normalizeLotterySnapshot(snapshot: unknown): LotterySnapshot | undefined {
  if (snapshot === undefined) return undefined
  if (!isRecord(snapshot)) return createDefaultLotterySnapshot()

  return {
    drawHistory: parseDrawHistory(snapshot.drawHistory) ?? [],
    forceLose: snapshot.forceLose === true,
    forceWinPosition: parseForceWinPosition(snapshot.forceWinPosition),
    pendingDraw: snapshot.pendingDraw === null ? null : parsePendingDraw(snapshot.pendingDraw),
    tickets: parseTicketBalance(snapshot.tickets) ?? structuredClone(INITIAL_LOTTERY_STATE.tickets),
    unclaimedReward: snapshot.unclaimedReward === null ? null : parseUnclaimedReward(snapshot.unclaimedReward),
  }
}

/** Restores Lottery simulator state into the app store without replaying timers or dialogs. */
export function restoreLotterySnapshot(snapshot: LotterySnapshot): void {
  const currentState = useLotteryStore.getState()
  if (currentState._animationTimeoutId !== null) clearTimeout(currentState._animationTimeoutId)

  useLotteryStore.setState({
    drawAnimationPhase: 'idle',
    drawHistory: structuredClone(snapshot.drawHistory),
    forceLose: snapshot.forceLose,
    forceWinPosition: snapshot.forceWinPosition,
    isAnimationSkipped: false,
    isDialogOpen: false,
    isViewingDraw: false,
    pendingDraw: structuredClone(snapshot.pendingDraw),
    tickets: structuredClone(snapshot.tickets),
    unclaimedReward: structuredClone(snapshot.unclaimedReward),
    _animationTimeoutId: null,
  })
}

/** Returns true when an imported Lottery simulator snapshot is well-formed. */
export function isValidLotterySnapshot(snapshot: unknown): boolean {
  if (!isRecord(snapshot)) return false
  if (typeof snapshot.forceLose !== 'boolean') return false
  if (snapshot.forceWinPosition !== null && parseWinnerPosition(snapshot.forceWinPosition) === null) return false
  if (parseTicketBalance(snapshot.tickets) === null) return false
  if (!hasValidNullablePendingDraw(snapshot.pendingDraw)) return false
  if (!hasValidNullableUnclaimedReward(snapshot.unclaimedReward)) return false
  if (!Array.isArray(snapshot.drawHistory)) return false

  const drawHistory = parseDrawHistory(snapshot.drawHistory)
  return drawHistory !== null && drawHistory.length === snapshot.drawHistory.length
}
