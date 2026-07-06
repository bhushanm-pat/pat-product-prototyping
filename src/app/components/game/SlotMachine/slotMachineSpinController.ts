import { useCallback, useMemo, type Dispatch, type RefObject, type SetStateAction } from 'react'
import { useShallow } from 'zustand/react/shallow'
import { useLotteryStore, useUIState } from '@/app/stores/features/useLotteryStore'
import { useSlotMachineStore } from '@/app/stores/features/useSlotMachineStore'
import { audioManager } from './AudioManager'
import { createSlotSpinEffects } from './createSlotSpinEffects'
import { BASE_SPIN_DURATION_MS, GRID_COLS, REEL_STAGGER_MS } from './slotConfig'
import { calculateTotalBet, checkWin, generateControlledGrid } from './slotEngine'
import { canStartSlotSpin, createEmptySpinResult, getSlotLotteryTicketsEarned } from './slotMachineModel'
import type { GridPosition, SlotGrid, SlotMachineProps, SlotMachineState, SpinResult } from './slotTypes'

type StateSetter<T> = Dispatch<SetStateAction<T>>

interface UseSlotSpinParams {
  effectiveBalance: number
  useExternalBalance: boolean
  gameStateRef: RefObject<SlotMachineState>
  setGrid: StateSetter<SlotGrid>
  setGameState: StateSetter<SlotMachineState>
  setWinningCells: StateSetter<GridPosition[]>
  setHighlightLines: StateSetter<number[]>
  setLastWin: StateSetter<number>
  spinReel: (reelIndex: number, duration: number, predeterminedResult?: string[]) => Promise<string[]>
  onSpinComplete?: SlotMachineProps['onSpinComplete']
  onSpinStart?: SlotMachineProps['onSpinStart']
  onBalanceChange?: SlotMachineProps['onBalanceChange']
}

interface SpinCostContext {
  currentTotalBet: number
  effectiveBalance: number
  useExternalBalance: boolean
  freeSpins: number
  ticketsPerSC: number
  lotteryUIState: ReturnType<typeof useUIState>
  earnTickets: (tickets: number) => void
  onBalanceChange?: SlotMachineProps['onBalanceChange']
  setGameState: StateSetter<SlotMachineState>
}

interface SpinWinningsContext {
  winAmount: number
  currentTotalBet: number
  effectiveBalance: number
  useExternalBalance: boolean
  onBalanceChange?: SlotMachineProps['onBalanceChange']
  setGameState: StateSetter<SlotMachineState>
}

function useLotteryTicketContext() {
  const { earnTickets, config: drawConfig } = useLotteryStore(
    useShallow((state) => ({
      earnTickets: state.earnTickets,
      config: state.config,
    })),
  )
  const lotteryUIState = useUIState()

  return { earnTickets, ticketsPerSC: drawConfig.ticketsPerSC, lotteryUIState }
}

function deductSpinCost({
  currentTotalBet,
  effectiveBalance,
  useExternalBalance,
  freeSpins,
  ticketsPerSC,
  lotteryUIState,
  earnTickets,
  onBalanceChange,
  setGameState,
}: SpinCostContext): void {
  if (freeSpins > 0) {
    setGameState((prev) => ({ ...prev, freeSpins: prev.freeSpins - 1 }))
    return
  }

  if (!useExternalBalance) {
    setGameState((prev) => ({ ...prev, balance: prev.balance - currentTotalBet }))
    return
  }

  onBalanceChange?.(-currentTotalBet, effectiveBalance - currentTotalBet)
  const ticketsEarned = getSlotLotteryTicketsEarned(currentTotalBet, ticketsPerSC, lotteryUIState)
  if (ticketsEarned > 0) {
    earnTickets(ticketsEarned)
  }
}

function settleSpinWinnings({
  winAmount,
  currentTotalBet,
  effectiveBalance,
  useExternalBalance,
  onBalanceChange,
  setGameState,
}: SpinWinningsContext): void {
  if (winAmount <= 0) return

  if (useExternalBalance) {
    onBalanceChange?.(winAmount, effectiveBalance - currentTotalBet + winAmount)
    return
  }

  setGameState((prev) => ({ ...prev, balance: prev.balance + winAmount }))
}

function playSpinResultSound(soundEnabled: boolean, winAmount: number): void {
  if (!soundEnabled) return
  audioManager.play(winAmount > 0 ? 'win' : 'lose')
}

function clearSpinDisplay({
  setWinningCells,
  setHighlightLines,
  setLastWin,
}: Pick<UseSlotSpinParams, 'setWinningCells' | 'setHighlightLines' | 'setLastWin'>): void {
  setWinningCells([])
  setHighlightLines([])
  setLastWin(0)
}

/**
 * Creates the SlotMachine spin callback that settles costs, reels, wins, sounds, and side effects.
 *
 * @param params - Current balance mode, state refs, setters, reel callback, and public callbacks.
 * @returns Async spin callback consumed by the public SlotMachine controller.
 */
export function useSlotSpin({
  effectiveBalance,
  useExternalBalance,
  gameStateRef,
  setGrid,
  setGameState,
  setWinningCells,
  setHighlightLines,
  setLastWin,
  spinReel,
  onSpinComplete,
  onSpinStart,
  onBalanceChange,
}: UseSlotSpinParams): () => Promise<SpinResult> {
  const recordSpinEffects = useMemo(() => createSlotSpinEffects(), [])
  const { earnTickets, ticketsPerSC, lotteryUIState } = useLotteryTicketContext()

  return useCallback(async (): Promise<SpinResult> => {
    const { currentBet, betPerLine, freeSpins, jackpot, soundEnabled } = gameStateRef.current
    const currentTotalBet = calculateTotalBet(currentBet, betPerLine)

    if (!canStartSlotSpin(gameStateRef.current, effectiveBalance, currentTotalBet)) {
      return createEmptySpinResult()
    }

    clearSpinDisplay({ setWinningCells, setHighlightLines, setLastWin })
    setGameState((prev) => ({ ...prev, isSpinning: true }))
    onSpinStart?.()

    deductSpinCost({
      currentTotalBet,
      effectiveBalance,
      useExternalBalance,
      freeSpins,
      ticketsPerSC,
      lotteryUIState,
      earnTickets,
      onBalanceChange,
      setGameState,
    })

    if (soundEnabled) {
      audioManager.play('spin')
    }

    const { consumeForcedOutcome, winProbability, setLastOutcome } = useSlotMachineStore.getState()
    const controlledGrid = generateControlledGrid(consumeForcedOutcome(), winProbability)
    const finalGrid = await Promise.all(
      Array.from({ length: GRID_COLS }, (_, i) =>
        spinReel(i, BASE_SPIN_DURATION_MS + i * REEL_STAGGER_MS, controlledGrid[i]),
      ),
    )
    const result = checkWin(currentBet, betPerLine, finalGrid, jackpot)

    setGrid(finalGrid)
    setWinningCells(result.winningCells)
    setHighlightLines(result.highlightLines)
    setLastWin(result.winAmount)
    playSpinResultSound(soundEnabled, result.winAmount)
    settleSpinWinnings({
      winAmount: result.winAmount,
      currentTotalBet,
      effectiveBalance,
      useExternalBalance,
      onBalanceChange,
      setGameState,
    })
    setGameState((prev) => ({ ...prev, isSpinning: false }))
    onSpinComplete?.(result)
    recordSpinEffects({ totalBet: currentTotalBet, winAmount: result.winAmount })
    setLastOutcome(result.winAmount > 0 ? 'win' : 'lose')

    return result
  }, [
    earnTickets,
    effectiveBalance,
    gameStateRef,
    lotteryUIState,
    onBalanceChange,
    onSpinComplete,
    onSpinStart,
    recordSpinEffects,
    setGameState,
    setGrid,
    setHighlightLines,
    setLastWin,
    setWinningCells,
    spinReel,
    ticketsPerSC,
    useExternalBalance,
  ])
}
