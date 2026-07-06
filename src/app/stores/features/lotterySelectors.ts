/**
 * Lottery Store Selectors & Hooks
 *
 * React hooks for accessing lottery store state.
 * Uses useShallow for performance optimization with Zustand 5.
 */

import { useShallow } from 'zustand/react/shallow'
import { useLotteryStore } from './useLotteryStore'
import type { LotteryUIState } from '@/app/types/lottery'
import { useCurrentTime } from '@/app/hooks/useCurrentTime'

function getRemainingSeconds(targetTime: number, nowMs: number): number {
  return Math.max(0, Math.floor((targetTime - nowMs) / 1000))
}

/** Get the current UI state (three-state model) */
export function useUIState(): LotteryUIState {
  const pendingDraw = useLotteryStore((state) => state.pendingDraw)
  const unclaimedReward = useLotteryStore((state) => state.unclaimedReward)
  const { nowMs } = useCurrentTime({ enabled: pendingDraw === null && unclaimedReward !== null, intervalMs: 1000 })

  // Priority: draw_available > claim_available > collecting
  if (pendingDraw) return 'draw_available'
  if (unclaimedReward) return nowMs > unclaimedReward.expirationTime ? 'collecting' : 'claim_available'
  return 'collecting'
}

/** Get current qualification period */
export function useCurrentPeriod() {
  return useLotteryStore((state) => state.currentPeriod)
}

/** Get pending draw (if any) */
export function usePendingDraw() {
  return useLotteryStore((state) => state.pendingDraw)
}

/** Get unclaimed reward (if any) */
export function useUnclaimedReward() {
  return useLotteryStore((state) => state.unclaimedReward)
}

/** Get ticket balance */
export function useTicketBalance() {
  return useLotteryStore(useShallow((state) => state.tickets))
}

/** Get draw history */
export function useDrawHistory() {
  return useLotteryStore((state) => state.drawHistory)
}

/** Get dialog state */
export function useLotteryDialogState() {
  return useLotteryStore(
    useShallow((state) => ({
      isOpen: state.isDialogOpen,
      open: state.openDialog,
      close: state.closeDialog,
    })),
  )
}

/** Get draw viewing state */
export function useDrawViewingState() {
  return useLotteryStore(
    useShallow((state) => ({
      isViewingDraw: state.isViewingDraw,
      animationPhase: state.drawAnimationPhase,
      isAnimationSkipped: state.isAnimationSkipped,
    })),
  )
}

/** Get all actions (stable reference) */
export function useLotteryActions() {
  return useLotteryStore(
    useShallow((state) => ({
      initialize: state.initialize,
      cleanup: state.cleanup,
      earnTickets: state.earnTickets,
      setTickets: state.setTickets,
      resetTickets: state.resetTickets,
      simulateWager: state.simulateWager,
      startViewingDraw: state.startViewingDraw,
      skipAnimation: state.skipAnimation,
      finishViewingDraw: state.finishViewingDraw,
      claimReward: state.claimReward,
      openDialog: state.openDialog,
      closeDialog: state.closeDialog,
      setConfig: state.setConfig,
      setForceWin: state.setForceWin,
      setForceLose: state.setForceLose,
      triggerImmediatePeriodEnd: state.triggerImmediatePeriodEnd,
      simulateTicketEarning: state.simulateTicketEarning,
      preparePreviewMode: state.preparePreviewMode,
      setCountdownTo: state.setCountdownTo,
      reset: state.reset,
    })),
  )
}

/** Get countdown to period end in seconds (updates every second) */
export function usePeriodCountdown(): number {
  const period = useCurrentPeriod()
  const { nowMs } = useCurrentTime({ enabled: period !== null, intervalMs: 1000 })
  return period ? getRemainingSeconds(period.endTime, nowMs) : 0
}

/** Get formatted countdown string (MM:SS for periods under 1 hour) */
export function useFormattedCountdown(): string {
  const seconds = usePeriodCountdown()

  if (seconds <= 0) return '00:00'

  const minutes = Math.floor(seconds / 60)
  const secs = seconds % 60

  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}

/** Get countdown to reward expiration in seconds (updates every second) */
export function useRewardExpirationCountdown(): number {
  const unclaimedReward = useUnclaimedReward()
  const { nowMs } = useCurrentTime({ enabled: unclaimedReward !== null, intervalMs: 1000 })
  return unclaimedReward ? getRemainingSeconds(unclaimedReward.expirationTime, nowMs) : 0
}

/** Get formatted expiration countdown string (MM:SS or HH:MM:SS) */
export function useFormattedExpirationCountdown(): string {
  const seconds = useRewardExpirationCountdown()

  if (seconds <= 0) return '00:00'

  const hours = Math.floor(seconds / 3600)
  const minutes = Math.floor((seconds % 3600) / 60)
  const secs = seconds % 60

  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
  }

  return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
}
