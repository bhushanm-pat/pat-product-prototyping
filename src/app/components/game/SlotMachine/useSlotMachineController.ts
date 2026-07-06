import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { useSlotAudioInitialization, useSlotMachineControls } from './slotMachineControllerControls'
import { useSlotMachineTimerRefs, useSyncedSlotMachineStateRef } from './slotMachineControllerTimers'
import { useSlotReelAnimation } from './slotMachineReelAnimation'
import { useSlotSpin } from './slotMachineSpinController'
import { DEFAULT_BALANCE, DEFAULT_BET_PER_LINE, DEFAULT_JACKPOT, LINE_MAP } from './slotConfig'
import { generateRandomGrid } from './slotEngine'
import { createSlotBetSnapshot } from './slotMachineModel'
import type {
  GridPosition,
  SlotBetSnapshot,
  SlotGrid,
  SlotMachineProps,
  SlotMachineState,
  SpinResult,
} from './slotTypes'

/** Callback and balance inputs needed by the SlotMachine controller. */
export interface UseSlotMachineControllerParams {
  /** Callback when a spin completes. */
  onSpinComplete?: SlotMachineProps['onSpinComplete']
  /** Callback when spin starts. */
  onSpinStart?: SlotMachineProps['onSpinStart']
  /** External balance to use instead of internal state. */
  externalBalance?: SlotMachineProps['externalBalance']
  /** Callback when the current balance changes after bet or win settlement. */
  onBalanceChange?: SlotMachineProps['onBalanceChange']
  /** Callback when the current bet snapshot changes. */
  onBetSnapshotChange?: SlotMachineProps['onBetSnapshotChange']
}

/** State and actions consumed by the SlotMachine presentation shell. */
export interface UseSlotMachineControllerResult {
  /** Current 5x5 symbol grid. */
  grid: SlotGrid
  /** Ref attached to the rendered grid element. */
  gridRef: RefObject<HTMLDivElement | null>
  /** Current slot machine state. */
  gameState: SlotMachineState
  /** Balance used for display and spin eligibility. */
  effectiveBalance: number
  /** Current bet snapshot emitted to parent shell components. */
  betSnapshot: SlotBetSnapshot
  /** Total wager for the current active-line and bet-per-line setup. */
  totalBet: number
  /** Winning grid cells from the most recent spin. */
  winningCells: GridPosition[]
  /** Winning payline indexes from the most recent spin. */
  highlightLines: number[]
  /** Most recent win amount. */
  lastWin: number
  /** Whether active paylines are shown over the grid. */
  showPaylines: boolean
  /** Reel indexes currently animating. */
  spinningReels: boolean[]
  /** Toggle active payline preview visibility. */
  togglePaylines: () => void
  /** Set the active payline count after clamping to valid lines. */
  setLines: (lines: number) => void
  /** Set the wager per active line when the value is valid. */
  setBetPerLine: (bet: number) => void
  /** Mute or unmute slot sounds. */
  toggleSound: () => void
  /** Trigger a slot spin. */
  spin: () => Promise<SpinResult>
}

function createInitialGameState(): SlotMachineState {
  return {
    balance: DEFAULT_BALANCE,
    currentBet: LINE_MAP.length,
    betPerLine: DEFAULT_BET_PER_LINE,
    freeSpins: 0,
    jackpot: DEFAULT_JACKPOT,
    isSpinning: false,
    isAutoSpin: false,
    soundEnabled: true,
  }
}

/**
 * Owns the SlotMachine state, timers, spin orchestration, and external side effects.
 *
 * @param params - Callback and balance inputs from the public SlotMachine component.
 * @returns Controller state and actions for the presentational SlotMachine shell.
 */
export function useSlotMachineController({
  onSpinComplete,
  onSpinStart,
  externalBalance,
  onBalanceChange,
  onBetSnapshotChange,
}: UseSlotMachineControllerParams): UseSlotMachineControllerResult {
  const useExternalBalance = externalBalance !== undefined
  const [grid, setGrid] = useState<SlotGrid>(() => generateRandomGrid())
  const [gameState, setGameState] = useState<SlotMachineState>(() => createInitialGameState())
  const [winningCells, setWinningCells] = useState<GridPosition[]>([])
  const [highlightLines, setHighlightLines] = useState<number[]>([])
  const [lastWin, setLastWin] = useState<number>(0)
  const [showPaylines, setShowPaylines] = useState<boolean>(true)
  const [spinningReels, setSpinningReels] = useState<boolean[]>([false, false, false, false, false])
  const gridRef = useRef<HTMLDivElement>(null)
  const gameStateRef = useSyncedSlotMachineStateRef(gameState)
  const timerRefs = useSlotMachineTimerRefs()
  const effectiveBalance = useExternalBalance ? externalBalance : gameState.balance
  const betSnapshot = useMemo(() => createSlotBetSnapshot(gameState, effectiveBalance), [effectiveBalance, gameState])
  const spinReel = useSlotReelAnimation({ ...timerRefs, setGrid, setSpinningReels })
  const spin = useSlotSpin({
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
  })
  const controls = useSlotMachineControls(setGameState, setShowPaylines)

  useSlotAudioInitialization()

  useEffect(() => {
    onBetSnapshotChange?.(betSnapshot)
  }, [onBetSnapshotChange, betSnapshot])

  return {
    grid,
    gridRef,
    gameState,
    effectiveBalance,
    betSnapshot,
    totalBet: betSnapshot.totalBet,
    winningCells,
    highlightLines,
    lastWin,
    showPaylines,
    spinningReels,
    ...controls,
    spin,
  }
}
