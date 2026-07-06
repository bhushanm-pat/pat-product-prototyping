import type { LotteryUIState } from '@/app/types/lottery'
import { LINE_MAP } from './slotConfig'
import { calculateTotalBet } from './slotEngine'
import type { SlotBetSnapshot, SlotMachineState, SpinResult } from './slotTypes'

/**
 * Creates the no-op spin result returned when a spin cannot start.
 */
export function createEmptySpinResult(): SpinResult {
  return { winAmount: 0, totalBet: 0, winningCells: [], highlightLines: [] }
}

/**
 * Builds the current bet snapshot emitted to parent shell components.
 */
export function createSlotBetSnapshot(state: SlotMachineState, effectiveBalance: number): SlotBetSnapshot {
  return {
    balance: effectiveBalance,
    activeLines: state.currentBet,
    betPerLine: state.betPerLine,
    totalBet: calculateTotalBet(state.currentBet, state.betPerLine),
    isSpinning: state.isSpinning,
    freeSpins: state.freeSpins,
  }
}

/**
 * Returns whether current machine state can start a paid or free spin.
 */
export function canStartSlotSpin(state: SlotMachineState, effectiveBalance: number, totalBet: number): boolean {
  if (state.isSpinning) return false
  return state.freeSpins > 0 || effectiveBalance >= totalBet
}

/**
 * Clamps requested active lines to the slot machine's valid payline range.
 */
export function clampSlotLineCount(lines: number): number {
  return Math.max(1, Math.min(lines, LINE_MAP.length))
}

/**
 * Calculates lottery tickets earned by a slot wager in the collecting phase.
 */
export function getSlotLotteryTicketsEarned(
  totalBet: number,
  ticketsPerSC: number,
  lotteryUIState: LotteryUIState,
): number {
  if (lotteryUIState !== 'collecting') return 0

  const ticketsEarned = totalBet * ticketsPerSC
  return ticketsEarned > 0 ? ticketsEarned : 0
}
