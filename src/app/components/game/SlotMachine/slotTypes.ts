/**
 * Slot Machine Types
 *
 * Type definitions extracted from Fruit Frenzy slot machine.
 * These types describe the existing game logic structure.
 */

/** Symbol index in the SYMBOLS array (0-7 for 8 fruit symbols) */
export type SymbolIndex = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

/**
 * Position on the slot grid
 * [column, row] where column is 0-4 and row is 0-4 (5x5 grid)
 */
export type GridPosition = [number, number]

/**
 * Payline definition - array of grid positions that form a line
 * Each payline has 5 positions (one per column)
 */
export type PaylineDefinition = GridPosition[]

/**
 * Winning sequence definition
 * [pattern, payout] where pattern is array of symbol indices
 * that must appear consecutively from left to right
 */
export type WinningSequence = [SymbolIndex[], number]

/**
 * Result of a spin
 * Matches the return type of checkWin() from Fruit Frenzy
 */
export interface SpinResult {
  /** Total win amount (sum of all line wins) */
  winAmount: number
  /** Total bet the spin settled with (0 for aborted spins) */
  totalBet: number
  /** Grid positions of symbols that contributed to wins */
  winningCells: GridPosition[]
  /** Indices of paylines that won */
  highlightLines: number[]
}

/**
 * Current state of the slot machine
 * Mirrors the game state variables from Fruit Frenzy
 */
export interface SlotMachineState {
  /** Current balance in coins */
  balance: number
  /** Number of active paylines (1-9) */
  currentBet: number
  /** Bet amount per line */
  betPerLine: number
  /** Remaining free spins */
  freeSpins: number
  /** Current jackpot value */
  jackpot: number
  /** Whether reels are currently spinning */
  isSpinning: boolean
  /** Whether auto-spin is enabled */
  isAutoSpin: boolean
  /** Whether sound is enabled */
  soundEnabled: boolean
}

/**
 * The 5x5 grid of symbols
 * grid[column][row] = symbol image path
 */
export type SlotGrid = string[][]

/**
 * Props for the SlotMachine React component
 */
export interface SlotMachineProps {
  /** Additional CSS classes */
  className?: string
  /** Callback when a spin completes */
  onSpinComplete?: (result: SpinResult) => void
  /** Callback when spin starts */
  onSpinStart?: () => void
  /**
   * External balance to use instead of internal state.
   * When provided, the slot machine will use this value for display
   * and spin eligibility checks.
   */
  externalBalance?: number
  /**
   * Callback when balance changes due to spin bet or win.
   * @param delta - Amount changed (negative for bet, positive for win)
   * @param newBalance - The new balance after the change
   */
  onBalanceChange?: (delta: number, newBalance: number) => void
  /** Callback when current bet setup or effective balance changes. */
  onBetSnapshotChange?: (snapshot: SlotBetSnapshot) => void
}

export interface SlotBetSnapshot {
  balance: number
  activeLines: number
  betPerLine: number
  totalBet: number
  isSpinning: boolean
  freeSpins: number
}

/**
 * Ref handle for imperative control of the slot machine
 */
export interface SlotMachineHandle {
  /** Trigger a spin */
  spin: () => Promise<SpinResult>
  /** Check if currently spinning */
  isSpinning: boolean
}
