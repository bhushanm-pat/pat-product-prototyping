/**
 * Lottery Store Helper Functions
 *
 * Store helper functions and side-effect adapters used by the lottery store.
 */

import { DEFAULT_LOTTERY_CONFIG } from '@/app/config/lottery'
import { useFireworkStore, type FireworkConfig } from './useFireworkStore'
import { useInboxStore } from './useInboxStore'
import type {
  DrawHistoryEntry,
  LotteryConfig,
  PendingDraw,
  QualificationPeriod,
  TicketBalance,
  UnclaimedReward,
  UserDrawResult,
  WinnerPosition,
} from '@/app/types/lottery'
import type { LotteryNotification } from '@/app/types/inbox'
import { createTimestampId } from '@/shared/utils/ids'

type RngFunction = () => number

// =============================================================================
// STORE TYPES
// =============================================================================

export interface LotteryState {
  currentPeriod: QualificationPeriod | null
  tickets: TicketBalance
  pendingDraw: PendingDraw | null
  unclaimedReward: UnclaimedReward | null
  drawHistory: DrawHistoryEntry[]
  config: LotteryConfig
  isDialogOpen: boolean
  isViewingDraw: boolean
  drawAnimationPhase: 'idle' | 'animating' | 'results'
  isAnimationSkipped: boolean
  forceWinPosition: WinnerPosition | null
  forceLose: boolean
  _intervalId: ReturnType<typeof setInterval> | null
  _animationTimeoutId: ReturnType<typeof setTimeout> | null
}

export interface LotteryActions {
  initialize: () => void
  cleanup: () => void
  earnTickets: (amount: number) => void
  setTickets: (amount: number) => void
  resetTickets: () => void
  simulateWager: (amount: number) => void
  startViewingDraw: () => void
  skipAnimation: () => void
  finishViewingDraw: () => void
  claimReward: () => void
  openDialog: () => void
  closeDialog: () => void
  setConfig: (config: Partial<LotteryConfig>) => void
  setForceWin: (position: WinnerPosition | null) => void
  setForceLose: (value: boolean) => void
  triggerImmediatePeriodEnd: () => void
  simulateTicketEarning: (amount: number) => void
  preparePreviewMode: (mode: 'active' | 'draw' | 'win' | 'fail' | 'claim') => void
  setCountdownTo: (seconds: number) => void
  reset: () => void
}

export type LotteryStore = LotteryState & LotteryActions

export const INITIAL_LOTTERY_STATE: Omit<LotteryState, keyof LotteryActions> = {
  currentPeriod: null,
  tickets: {
    regularTickets: 0,
    goldenTickets: 0,
    sessionTickets: 0,
    goldenProgress: 0,
    progressToNextTicket: 0,
  },
  pendingDraw: null,
  unclaimedReward: null,
  drawHistory: [],
  config: DEFAULT_LOTTERY_CONFIG,
  isDialogOpen: false,
  isViewingDraw: false,
  drawAnimationPhase: 'idle',
  isAnimationSkipped: false,
  forceWinPosition: null,
  forceLose: false,
  _intervalId: null,
  _animationTimeoutId: null,
}

/** Generate a unique period ID */
export function generatePeriodId(rng: RngFunction = Math.random): string {
  return createTimestampId('period', { rng })
}

/** Firework configuration for lottery win celebration */
const LOTTERY_WIN_FIREWORK_CONFIG: Partial<FireworkConfig> = {
  particleType: 'images',
  burstCount: 5,
  particlesPerBurst: 50,
  spreadWidth: 250,
  spreadHeight: 200,
  duration: 1.5,
  gravityDistance: 100,
}

/**
 * Triggers firework celebration for lottery wins.
 * Called when draw results are shown and user won a prize.
 *
 * Passes the win preset as per-trigger overrides so the persistent firework
 * config (and the demo-ui editor settings) are never mutated.
 */
export function triggerLotteryWinFirework(): void {
  useFireworkStore.getState().trigger(LOTTERY_WIN_FIREWORK_CONFIG)
}

/** Calculate the current period start and end times aligned to period intervals */
export function calculateCurrentPeriodBoundaries(config: LotteryConfig): { startTime: number; endTime: number } {
  const now = Date.now()
  const periodMs = config.periodMinutes * 60 * 1000

  // Find the current period boundaries (aligned to period intervals)
  const startTime = Math.floor(now / periodMs) * periodMs
  const endTime = startTime + periodMs

  return { startTime, endTime }
}

/** Build and send a lottery draw notification to the inbox */
export function sendLotteryDrawNotification(
  pendingDraw: PendingDraw,
  userResult: UserDrawResult,
  totalTicketsForDraw: number,
): void {
  if (totalTicketsForDraw < 1) return
  const isWin = userResult.type === 'won'
  const notification: LotteryNotification = {
    id: `lottery-${pendingDraw.periodId}`,
    type: 'lottery',
    createdAt: new Date(pendingDraw.drawTime).toISOString(),
    status: 'unread',
    data: {
      periodId: pendingDraw.periodId,
      resultType: userResult.type,
      prizeAmount: isWin ? (userResult as { amount: number }).amount : undefined,
      position: isWin ? (userResult as { position: WinnerPosition }).position : undefined,
      currency: pendingDraw.currency,
      ticketsUsed: totalTicketsForDraw,
      drawTime: new Date(pendingDraw.drawTime).toISOString(),
      image: isWin ? '/assets/images/lottery/icons/trophy-gold.webp' : '/assets/images/lottery/icons/medal-bronze.webp',
    },
  }
  useInboxStore.getState().addNotification(notification)
}
