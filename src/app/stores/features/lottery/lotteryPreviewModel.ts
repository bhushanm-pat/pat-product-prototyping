import type {
  LotteryConfig,
  PendingDraw,
  QualificationPeriod,
  TicketBalance,
  UnclaimedReward,
  WinnerPosition,
} from '@/app/types/lottery'
import { createClaimPreviewReward, createPreviewDraw, createWonPreviewDraw } from './lotteryDrawModel'

type LotteryDrawAnimationPhase = 'idle' | 'animating' | 'results'

/** Store patch produced by pure lottery preview-mode construction. */
export interface LotteryPreviewPatch {
  forceWinPosition: WinnerPosition | null
  forceLose: boolean
  isAnimationSkipped: boolean
  pendingDraw?: PendingDraw | null
  unclaimedReward?: UnclaimedReward
  isViewingDraw?: boolean
  drawAnimationPhase?: LotteryDrawAnimationPhase
}

interface PreviewPatchParams {
  config: LotteryConfig
  tickets: TicketBalance
  currentPeriod: QualificationPeriod | null
  nowMs: number
}

interface ResultPreviewPatchParams extends PreviewPatchParams {
  ticketCount: number
}

const previewBaseReset = {
  forceWinPosition: null,
  forceLose: false,
  isAnimationSkipped: false,
} satisfies Pick<LotteryPreviewPatch, 'forceWinPosition' | 'forceLose' | 'isAnimationSkipped'>

/** Build the patch for the active lottery preview state. */
export function buildActivePreviewPatch(): LotteryPreviewPatch {
  return { ...previewBaseReset, pendingDraw: null, isViewingDraw: false, drawAnimationPhase: 'idle' }
}

/** Build the patch for the animated draw lottery preview state. */
export function buildDrawPreviewPatch(params: PreviewPatchParams): LotteryPreviewPatch | null {
  if (!params.currentPeriod) return null

  return {
    ...previewBaseReset,
    pendingDraw: createPreviewDraw({
      config: params.config,
      tickets: params.tickets,
      periodId: params.currentPeriod.id,
      drawTime: params.nowMs,
      ticketCount: params.tickets.regularTickets || 10,
      forceWinPosition: null,
      forceLose: false,
    }),
    isViewingDraw: true,
    drawAnimationPhase: 'animating',
    isAnimationSkipped: false,
  }
}

/** Build the patch for a winning lottery preview result. */
export function buildWinPreviewPatch(params: ResultPreviewPatchParams): LotteryPreviewPatch | null {
  if (!params.currentPeriod) return null

  const pendingDraw = createWonPreviewDraw({
    config: params.config,
    tickets: params.tickets,
    periodId: params.currentPeriod.id,
    drawTime: params.nowMs,
    ticketCount: params.ticketCount,
  })
  if (!pendingDraw) return null

  return buildResultPreviewPatch(pendingDraw)
}

/** Build the patch for a losing lottery preview result. */
export function buildFailPreviewPatch(params: ResultPreviewPatchParams): LotteryPreviewPatch | null {
  if (!params.currentPeriod) return null

  return buildResultPreviewPatch(
    createPreviewDraw({
      config: params.config,
      tickets: params.tickets,
      periodId: params.currentPeriod.id,
      drawTime: params.nowMs,
      ticketCount: params.ticketCount,
      forceWinPosition: null,
      forceLose: true,
    }),
  )
}

/** Build the patch for a claimable lottery preview reward. */
export function buildClaimPreviewPatch(params: Omit<PreviewPatchParams, 'tickets'>): LotteryPreviewPatch {
  return {
    ...previewBaseReset,
    pendingDraw: null,
    isViewingDraw: false,
    drawAnimationPhase: 'idle',
    unclaimedReward: createClaimPreviewReward({
      config: params.config,
      periodId: params.currentPeriod?.id || 'demo-period',
      nowMs: params.nowMs,
    }),
  }
}

function buildResultPreviewPatch(pendingDraw: PendingDraw): LotteryPreviewPatch {
  return {
    forceWinPosition: null,
    forceLose: false,
    isAnimationSkipped: true,
    pendingDraw,
    isViewingDraw: true,
    drawAnimationPhase: 'results',
  }
}
