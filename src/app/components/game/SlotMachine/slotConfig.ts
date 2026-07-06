/**
 * Slot Machine Configuration
 *
 * MIGRATED from Fruit Frenzy script.js
 * DO NOT REWRITE - this is proven game logic
 *
 * Changes from original:
 * - Image paths updated to /assets/images/slots/
 * - TypeScript types added
 */

import type { PaylineDefinition, WinningSequence } from './slotTypes'

/**
 * MIGRATED: Fruit symbols (image paths)
 * Original: images/apple.png, etc.
 * Updated paths for project structure
 */
export const SYMBOLS: string[] = [
  '/assets/images/slots/apple.webp',
  '/assets/images/slots/banana.webp',
  '/assets/images/slots/cherry.webp',
  '/assets/images/slots/orange.webp',
  '/assets/images/slots/lemon.webp',
  '/assets/images/slots/watermelon.webp',
  '/assets/images/slots/strawberry.webp',
  '/assets/images/slots/mango.webp',
]

/**
 * Grid dimensions
 * 5x5 grid (5 columns, 5 rows) - matches original Fruit Frenzy
 */
export const GRID_COLS = 5
export const GRID_ROWS = 5

/**
 * MIGRATED: Payline definitions for 5x5 grid
 * Original Fruit Frenzy 9 paylines
 *
 * Each line is an array of [column, row] positions
 * Rows: 0=top, 1=second, 2=middle, 3=fourth, 4=bottom
 */
export const LINE_MAP: PaylineDefinition[] = [
  // Line 1: Middle row (horizontal)
  [
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
  ],
  // Line 2: Second row (horizontal)
  [
    [0, 1],
    [1, 1],
    [2, 1],
    [3, 1],
    [4, 1],
  ],
  // Line 3: Fourth row (horizontal)
  [
    [0, 3],
    [1, 3],
    [2, 3],
    [3, 3],
    [4, 3],
  ],
  // Line 4: Top row (horizontal)
  [
    [0, 0],
    [1, 0],
    [2, 0],
    [3, 0],
    [4, 0],
  ],
  // Line 5: Bottom row (horizontal)
  [
    [0, 4],
    [1, 4],
    [2, 4],
    [3, 4],
    [4, 4],
  ],
  // Line 6: Diagonal down (top-left to bottom-right)
  [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
  ],
  // Line 7: Diagonal up (bottom-left to top-right)
  [
    [0, 4],
    [1, 3],
    [2, 2],
    [3, 1],
    [4, 0],
  ],
  // Line 8: V-shape
  [
    [0, 1],
    [1, 2],
    [2, 3],
    [3, 2],
    [4, 1],
  ],
  // Line 9: Inverted V-shape
  [
    [0, 3],
    [1, 2],
    [2, 1],
    [3, 2],
    [4, 3],
  ],
]

/**
 * MIGRATED: Winning sequences and payouts
 * EXACT COPY from Fruit Frenzy - DO NOT MODIFY PAYOUT VALUES
 *
 * Format: [symbolPattern, multiplier]
 * symbolPattern is indices into SYMBOLS array
 * Payout = multiplier * betPerLine
 */
export const WINNING_SEQUENCES: WinningSequence[] = [
  // Apple (index 0)
  [[0, 0, 0, 0, 0], 125],
  [[0, 0, 0, 0], 25],
  [[0, 0, 0], 5],
  [[0, 0], 2],

  // Banana (index 1)
  [[1, 1, 1, 1, 1], 125],
  [[1, 1, 1, 1], 50],
  [[1, 1, 1], 5],
  [[1, 1], 2],

  // Cherry (index 2)
  [[2, 2, 2, 2, 2], 200],
  [[2, 2, 2, 2], 50],
  [[2, 2, 2], 10],
  [[2, 2], 5],

  // Orange (index 3)
  [[3, 3, 3, 3, 3], 250],
  [[3, 3, 3, 3], 50],
  [[3, 3, 3], 10],
  [[3, 3], 5],

  // Lemon (index 4)
  [[4, 4, 4, 4, 4], 350],
  [[4, 4, 4, 4], 75],
  [[4, 4, 4], 10],
  [[4, 4], 5],

  // Watermelon (index 5)
  [[5, 5, 5, 5, 5], 400],
  [[5, 5, 5, 5], 80],
  [[5, 5, 5], 20],
  [[5, 5], 10],

  // Strawberry (index 6)
  [[6, 6, 6, 6, 6], 500],
  [[6, 6, 6, 6], 100],
  [[6, 6, 6], 25],
  [[6, 6], 10],

  // Mango (index 7) - highest value symbol
  [[7, 7, 7, 7, 7], 2500],
  [[7, 7, 7, 7], 250],
  [[7, 7, 7], 50],
  [[7, 7], 25],
]

/**
 * MIGRATED: Available bet amounts per line
 */
export const BET_OPTIONS: number[] = [10, 20, 50, 100]

/**
 * MIGRATED: Default game state values
 */
export const DEFAULT_BALANCE = 100000
export const DEFAULT_BET_PER_LINE = 10
export const DEFAULT_JACKPOT = 10000

/**
 * MIGRATED: Animation timing (milliseconds)
 * From spinReel() function
 */
export const SPIN_INTERVAL_MS = 80
export const BASE_SPIN_DURATION_MS = 1200
export const REEL_STAGGER_MS = 200
