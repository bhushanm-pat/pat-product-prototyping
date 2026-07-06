/**
 * Slot Machine Game Engine
 *
 * MIGRATED from Fruit Frenzy script.js
 * Core game logic - DO NOT REWRITE
 *
 * These functions are direct ports of the original game mechanics.
 * Changes are limited to:
 * - TypeScript types
 * - Passing dependencies as parameters instead of globals
 */

import { SYMBOLS, LINE_MAP, WINNING_SEQUENCES, GRID_COLS, GRID_ROWS } from './slotConfig'
import type { GridPosition, SpinResult, SlotGrid, SymbolIndex } from './slotTypes'

type RngFunction = () => number

/** Generates one random reel column for animation cycling or final fallback results. */
export function generateRandomReel(rng: RngFunction = Math.random): string[] {
  const column: string[] = []
  for (let row = 0; row < GRID_ROWS; row++) {
    const randomSymbol = SYMBOLS[randomIndex(SYMBOLS.length, rng)] ?? ''
    column.push(randomSymbol)
  }
  return column
}

/**
 * MIGRATED: Generate a random grid of symbols
 * Original: Part of initializeReels() that sets reelData
 *
 * Creates a 5x5 grid where each cell has a random symbol
 */
export function generateRandomGrid(rng: RngFunction = Math.random): SlotGrid {
  return Array.from({ length: GRID_COLS }, () => generateRandomReel(rng))
}

/**
 * MIGRATED: Get symbol indices for a payline
 * Original: getResultsLineFromReel(lineMap)
 *
 * @param lineMap - Array of [col, row] positions for the payline
 * @param reelData - Current grid state
 * @returns Array of symbol indices for the line
 */
export function getResultsLineFromReel(lineMap: GridPosition[], reelData: SlotGrid): SymbolIndex[] {
  const results: SymbolIndex[] = []

  for (let i = 0; i < lineMap.length; i++) {
    const pos = lineMap[i]
    if (!pos) continue
    const col = pos[0]
    const row = pos[1]
    const reelCol = reelData[col]
    if (!reelCol) continue
    const symbol = reelCol[row] ?? ''
    results.push(SYMBOLS.indexOf(symbol) as SymbolIndex)
  }

  return results
}

/**
 * MIGRATED: Get results for all active paylines
 * Original: getAllResults(linesToCheck)
 *
 * @param linesToCheck - Number of active paylines
 * @param reelData - Current grid state
 * @returns Array of symbol index arrays, one per payline
 */
export function getAllResults(linesToCheck: number, reelData: SlotGrid): SymbolIndex[][] {
  const allResults: SymbolIndex[][] = []

  for (let i = 0; i < linesToCheck; i++) {
    const lineMap = LINE_MAP[i]
    if (!lineMap) continue
    allResults.push(getResultsLineFromReel(lineMap, reelData))
  }

  return allResults
}

/**
 * MIGRATED: Check if results match a winning sequence
 * Original: resultsSequenceMatch(results, winningSequence)
 *
 * Matches from left to right - a [0,0,0] pattern matches
 * if the first 3 symbols are all 0, regardless of the rest
 *
 * @param results - Symbol indices on the payline
 * @param winningSequence - Pattern to match
 * @returns True if the results start with the winning sequence
 */
export function resultsSequenceMatch(results: SymbolIndex[], winningSequence: SymbolIndex[]): boolean {
  for (let i = 0; i < winningSequence.length; i++) {
    if (winningSequence[i] !== results[i]) {
      return false
    }
  }
  return true
}

function getWinningPayout(lineResults: SymbolIndex[]): number | null {
  for (const sequence of WINNING_SEQUENCES) {
    if (resultsSequenceMatch(lineResults, sequence[0])) {
      return sequence[1]
    }
  }

  return null
}

function addPaylineCells(winningCellsSet: Set<string>, payline: GridPosition[] | undefined): void {
  if (!payline) return

  payline.forEach((cell) => {
    const [col, row] = cell
    winningCellsSet.add(`${String(col)},${String(row)}`)
  })
}

function addAllGridCells(winningCellsSet: Set<string>): void {
  for (let col = 0; col < GRID_COLS; col++) {
    for (let row = 0; row < GRID_ROWS; row++) {
      winningCellsSet.add(`${String(col)},${String(row)}`)
    }
  }
}

function addMissingActiveLines(highlightLines: number[], currentBet: number): void {
  for (let i = 0; i < currentBet; i++) {
    if (!highlightLines.includes(i)) {
      highlightLines.push(i)
    }
  }
}

function getWinningCells(winningCellsSet: Set<string>): GridPosition[] {
  return Array.from(winningCellsSet).map((key) => {
    const [col, row] = key.split(',').map(Number)
    return [col, row] as GridPosition
  })
}

/**
 * MIGRATED: Check for wins on the current grid
 * Original: checkWin()
 *
 * Evaluates all active paylines and returns win information.
 * Also checks for jackpot (all symbols identical).
 *
 * @param currentBet - Number of active paylines
 * @param betPerLine - Bet amount per line
 * @param reelData - Current grid state
 * @param jackpot - Current jackpot value (for all-same-symbol bonus)
 * @returns SpinResult with win amount and winning cells
 */
export function checkWin(currentBet: number, betPerLine: number, reelData: SlotGrid, jackpot: number = 0): SpinResult {
  let winAmount = 0
  const winningCellsSet = new Set<string>()
  const highlightLines: number[] = []

  // Get symbol results for all active paylines
  const allResults = getAllResults(currentBet, reelData)

  // Check each payline for wins
  for (let i = 0; i < allResults.length; i++) {
    const lineResults = allResults[i]
    if (!lineResults) continue
    const payout = getWinningPayout(lineResults)
    if (payout === null) continue

    winAmount += payout * betPerLine
    highlightLines.push(i)
    addPaylineCells(winningCellsSet, LINE_MAP[i])
  }

  // MIGRATED: Check for jackpot (all symbols identical)
  const allSymbols = reelData.flat()
  if (allSymbols.every((s) => s === allSymbols[0])) {
    winAmount += jackpot
    addAllGridCells(winningCellsSet)
    addMissingActiveLines(highlightLines, currentBet)
  }

  const winningCells = getWinningCells(winningCellsSet)

  return { winAmount, totalBet: calculateTotalBet(currentBet, betPerLine), winningCells, highlightLines }
}

/**
 * Utility: Check if a cell is in the winning cells list
 */
export function isCellWinning(col: number, row: number, winningCells: GridPosition[]): boolean {
  return winningCells.some(([c, r]) => c === col && r === row)
}

/**
 * Utility: Get the total bet for current settings
 */
export function calculateTotalBet(currentBet: number, betPerLine: number): number {
  return currentBet * betPerLine
}

// ============================================
// Controlled Grid Generation (for testing)
// ============================================

/**
 * Generate a grid guaranteed to have a winning combination.
 *
 * Creates a grid where the first payline (middle row) has matching
 * symbols at the start, ensuring a win. The rest of the grid is
 * filled with random symbols.
 *
 * @param targetPayline - Which payline to place the win on (default: 0, middle row)
 * @returns A SlotGrid guaranteed to produce a win
 */
export function generateWinningGrid(targetPayline: number = 0, rng: RngFunction = Math.random): SlotGrid {
  // Start with a random grid
  const grid: SlotGrid = generateRandomGrid(rng)

  // Get the target payline definition
  const payline = LINE_MAP[targetPayline] ?? LINE_MAP[0]
  if (!payline) return grid

  // Pick a random symbol for the winning sequence
  // Use a simpler symbol (lower index) for more common wins
  const winningSymbolIndex = randomIndex(4, rng) // First 4 symbols
  const winningSymbol = SYMBOLS[winningSymbolIndex] ?? ''

  // Place matching symbols on at least the first 3 positions of the payline
  // (minimum for a win based on WINNING_SEQUENCES)
  const matchLength = 3 + randomIndex(3, rng) // 3-5 matching symbols

  for (let i = 0; i < Math.min(matchLength, payline.length); i++) {
    const pos = payline[i]
    if (!pos) continue
    const [col, row] = pos
    const reelCol = grid[col]
    if (reelCol) reelCol[row] = winningSymbol
  }

  return grid
}

function pickDifferentSymbol(symbol: string | undefined, rng: RngFunction): string | undefined {
  const availableSymbols = SYMBOLS.filter((s) => s !== symbol)
  return availableSymbols[randomIndex(availableSymbols.length, rng)]
}

function fixPaylineMatch(grid: SlotGrid, payline: GridPosition[] | undefined, rng: RngFunction): boolean {
  const pos0 = payline?.[0]
  const pos1 = payline?.[1]
  if (!pos0 || !pos1) return false

  const [col0, row0] = pos0
  const [col1, row1] = pos1
  const reelCol0 = grid[col0]
  const reelCol1 = grid[col1]
  if (!reelCol0 || !reelCol1) return false

  const symbol0 = reelCol0[row0]
  if (symbol0 !== reelCol1[row1]) return false

  const newSymbol = pickDifferentSymbol(symbol0, rng)
  if (newSymbol) reelCol1[row1] = newSymbol
  return true
}

function fixGridMatches(grid: SlotGrid, rng: RngFunction): boolean {
  let hasMatch = false
  for (const payline of LINE_MAP) {
    hasMatch = fixPaylineMatch(grid, payline, rng) || hasMatch
  }
  return hasMatch
}

/**
 * Generate a grid guaranteed to have no winning combinations.
 *
 * Uses a post-processing approach: starts with a random grid, then
 * iteratively fixes any paylines that would produce wins by changing
 * symbols until no winning combinations remain.
 *
 * @returns A SlotGrid guaranteed to produce a loss
 */
export function generateLosingGrid(rng: RngFunction = Math.random): SlotGrid {
  // Start with a random grid
  const grid: SlotGrid = generateRandomGrid(rng)

  // Maximum iterations to prevent infinite loops (should never happen with 8 symbols)
  const MAX_ITERATIONS = 100
  let iterations = 0

  // Keep fixing until no payline has matching first two symbols
  let hasMatch = true
  while (hasMatch && iterations < MAX_ITERATIONS) {
    iterations++
    hasMatch = fixGridMatches(grid, rng)
  }

  return grid
}

/**
 * Generate a grid based on forced outcome or probability.
 *
 * This is the main entry point for controlled grid generation.
 * It checks for a forced outcome first, then uses probability
 * to decide between a winning or losing grid.
 *
 * @param forcedOutcome - 'win', 'lose', or null for probability-based
 * @param winProbability - Win probability percentage (0-100), used when no forced outcome
 * @returns A SlotGrid based on the control parameters
 */
export function generateControlledGrid(
  forcedOutcome: 'win' | 'lose' | null,
  winProbability: number,
  rng: RngFunction = Math.random,
): SlotGrid {
  // If there's a forced outcome, use it
  if (forcedOutcome === 'win') {
    return generateWinningGrid(0, rng)
  }
  if (forcedOutcome === 'lose') {
    return generateLosingGrid(rng)
  }

  // Otherwise, use probability to decide
  const roll = rng() * 100
  if (roll < winProbability) {
    return generateWinningGrid(0, rng)
  } else {
    return generateLosingGrid(rng)
  }
}

function randomIndex(length: number, rng: RngFunction): number {
  return Math.floor(rng() * length)
}
