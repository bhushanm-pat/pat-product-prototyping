/**
 * SlotMachine Component Exports
 *
 * MIGRATED from Fruit Frenzy slot machine
 *
 * This module provides a fully functional slot machine with:
 * - 5x3 grid of fruit symbols
 * - 5 configurable paylines
 * - Staggered reel animations
 * - Win detection and highlighting
 * - Sound effects
 * - Project theming integration
 */

// Main component
export { SlotMachine } from './SlotMachine'

// Types
export type {
  SlotMachineProps,
  SlotMachineHandle,
  SlotMachineState,
  SlotBetSnapshot,
  SpinResult,
  SlotGrid,
  GridPosition,
  SymbolIndex,
} from './slotTypes'

// Engine functions (for testing or advanced use)
export {
  generateRandomGrid,
  checkWin,
  isCellWinning,
  calculateTotalBet,
  getAllResults,
  resultsSequenceMatch,
} from './slotEngine'

// Config (for testing or customization)
export { SYMBOLS, LINE_MAP, WINNING_SEQUENCES, BET_OPTIONS, GRID_COLS, GRID_ROWS } from './slotConfig'

// Audio (for external control)
export { audioManager, initializeSlotAudio } from './AudioManager'
