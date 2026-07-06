import { describe, expect, it } from 'vitest'
import {
  canStartSlotSpin,
  clampSlotLineCount,
  createEmptySpinResult,
  createSlotBetSnapshot,
  getSlotLotteryTicketsEarned,
} from './slotMachineModel'
import type { SlotMachineState } from './slotTypes'

const BASE_STATE: SlotMachineState = {
  balance: 1000,
  currentBet: 9,
  betPerLine: 10,
  freeSpins: 0,
  jackpot: 10000,
  isSpinning: false,
  isAutoSpin: false,
  soundEnabled: true,
}

describe('slotMachineModel', () => {
  it('creates fresh empty spin results for aborted spins', () => {
    const first = createEmptySpinResult()
    first.winningCells.push([0, 0])
    first.highlightLines.push(0)

    expect(createEmptySpinResult()).toEqual({
      winAmount: 0,
      totalBet: 0,
      winningCells: [],
      highlightLines: [],
    })
  })

  it('builds a parent-facing bet snapshot from state and effective balance', () => {
    expect(createSlotBetSnapshot({ ...BASE_STATE, currentBet: 3, betPerLine: 50, freeSpins: 2 }, 725)).toEqual({
      balance: 725,
      activeLines: 3,
      betPerLine: 50,
      totalBet: 150,
      isSpinning: false,
      freeSpins: 2,
    })
  })

  it('allows paid spins only when idle and affordable unless free spins remain', () => {
    expect(canStartSlotSpin(BASE_STATE, 90, 90)).toBe(true)
    expect(canStartSlotSpin(BASE_STATE, 89, 90)).toBe(false)
    expect(canStartSlotSpin({ ...BASE_STATE, freeSpins: 1 }, 0, 90)).toBe(true)
    expect(canStartSlotSpin({ ...BASE_STATE, isSpinning: true, freeSpins: 1 }, 1000, 90)).toBe(false)
  })

  it('clamps requested active lines to the configured payline range', () => {
    expect([clampSlotLineCount(-3), clampSlotLineCount(0), clampSlotLineCount(5), clampSlotLineCount(99)]).toEqual([
      1, 1, 5, 9,
    ])
  })

  it('awards lottery tickets only while collecting and only for positive wagers', () => {
    expect(getSlotLotteryTicketsEarned(90, 0.25, 'collecting')).toBe(22.5)
    expect(getSlotLotteryTicketsEarned(90, 0.25, 'draw_available')).toBe(0)
    expect(getSlotLotteryTicketsEarned(90, 0.25, 'claim_available')).toBe(0)
    expect(getSlotLotteryTicketsEarned(0, 0.25, 'collecting')).toBe(0)
  })
})
