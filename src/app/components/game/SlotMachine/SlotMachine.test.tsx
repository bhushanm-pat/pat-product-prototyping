/**
 * SlotMachine Migration Tests
 *
 * Tests to verify the migrated Fruit Frenzy slot machine
 * works correctly with the same game logic.
 */

import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { nth } from '@/tests/setup'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { SlotMachine } from './SlotMachine'
import { BET_OPTIONS, GRID_COLS, GRID_ROWS, LINE_MAP, SYMBOLS, WINNING_SEQUENCES } from './slotConfig'
import {
  calculateTotalBet,
  checkWin,
  generateRandomGrid,
  getAllResults,
  getResultsLineFromReel,
  isCellWinning,
  resultsSequenceMatch,
} from './slotEngine'
import type { GridPosition, SlotGrid, SymbolIndex } from './slotTypes'

/** Shorthand for `nth(SYMBOLS, i)` to keep grid literals readable. */
const S = (i: number): string => nth(SYMBOLS, i)

// Mock audio to avoid actual sound playback during tests
vi.mock('./AudioManager', () => ({
  audioManager: {
    play: vi.fn(),
    stop: vi.fn(),
    mute: vi.fn(),
    unmute: vi.fn(),
  },
  initializeSlotAudio: vi.fn(),
}))

describe('slotConfig', () => {
  describe('SYMBOLS', () => {
    it('should have exactly 8 fruit symbols', () => {
      expect(SYMBOLS).toHaveLength(8)
    })

    it('should have valid image paths', () => {
      SYMBOLS.forEach((symbol) => {
        expect(symbol).toMatch(/^\/assets\/images\/slots\/\w+\.webp$/)
      })
    })

    it('should include all expected fruits', () => {
      const expectedFruits = ['apple', 'banana', 'cherry', 'orange', 'lemon', 'watermelon', 'strawberry', 'mango']
      expectedFruits.forEach((fruit) => {
        expect(SYMBOLS.some((s) => s.includes(fruit))).toBe(true)
      })
    })
  })

  describe('LINE_MAP', () => {
    it('should have 9 paylines for 5-row grid', () => {
      expect(LINE_MAP).toHaveLength(9)
    })

    it('should have 5 positions per payline (one per column)', () => {
      LINE_MAP.forEach((line) => {
        expect(line).toHaveLength(GRID_COLS)
      })
    })

    it('should only reference valid row indices (0-4)', () => {
      const allRows = LINE_MAP.flatMap((line) => line.map((position) => position[1]))
      const invalidRows = allRows.filter((row) => row < 0 || row >= GRID_ROWS)
      expect(invalidRows).toEqual([])
    })

    it('should only reference valid column indices (0-4)', () => {
      LINE_MAP.forEach((line) => {
        line.forEach((position, idx) => {
          const col = position[0]
          expect(col).toBe(idx) // Each position should be in order by column
        })
      })
    })

    it('should have line 1 as middle row horizontal', () => {
      const middleRow = nth(LINE_MAP, 0)
      middleRow.forEach((position) => {
        const row = position[1]
        expect(row).toBe(2) // Middle row in 5-row grid is index 2
      })
    })
  })

  describe('WINNING_SEQUENCES', () => {
    it('should have winning sequences for all 8 symbols', () => {
      const symbolsWithSequences = new Set<number>()
      WINNING_SEQUENCES.forEach((entry) => {
        const pattern = entry[0]
        symbolsWithSequences.add(nth(pattern, 0))
      })
      expect(symbolsWithSequences.size).toBe(8)
    })

    it('should have sequences ordered from longest to shortest per symbol', () => {
      // Group sequences by starting symbol
      const bySymbol = new Map<number, number[][]>()
      WINNING_SEQUENCES.forEach((entry) => {
        const pattern = entry[0]
        const symbol = nth(pattern, 0)
        if (!bySymbol.has(symbol)) bySymbol.set(symbol, [])
        bySymbol.get(symbol)?.push(pattern)
      })

      // Verify descending order by length for each symbol
      bySymbol.forEach((sequences) => {
        for (let i = 1; i < sequences.length; i++) {
          expect(nth(sequences, i - 1).length).toBeGreaterThanOrEqual(nth(sequences, i).length)
        }
      })
    })

    it('should have positive payout values', () => {
      const nonPositive = WINNING_SEQUENCES.filter((entry) => entry[1] <= 0)
      expect(nonPositive).toEqual([])
    })

    it('should have highest payout for mango (symbol 7) 5-of-a-kind', () => {
      const mango5 = WINNING_SEQUENCES.find((entry) => {
        const pattern = entry[0]
        return pattern.length === 5 && pattern.every((s) => s === 7)
      })
      // mango5 must exist and have the highest payout
      expect(mango5![1]).toBe(2500)
    })
  })

  describe('BET_OPTIONS', () => {
    it('should have valid bet amounts', () => {
      expect(BET_OPTIONS).toEqual([10, 20, 50, 100])
    })
  })
})

describe('slotEngine', () => {
  describe('generateRandomGrid', () => {
    it('should generate a grid with correct dimensions', () => {
      const grid = generateRandomGrid()
      expect(grid).toHaveLength(GRID_COLS)
      grid.forEach((column) => {
        expect(column).toHaveLength(GRID_ROWS)
      })
    })

    it('should only contain valid symbols', () => {
      const grid = generateRandomGrid()
      grid.forEach((column) => {
        column.forEach((symbol) => {
          expect(SYMBOLS).toContain(symbol)
        })
      })
    })

    it('should generate different grids on subsequent calls', () => {
      const grids = Array.from({ length: 10 }, () => generateRandomGrid())
      const uniqueGrids = new Set(grids.map((g) => JSON.stringify(g)))
      // With 8 symbols and 15 cells, probability of all identical is near zero
      expect(uniqueGrids.size).not.toBe(1)
    })
  })

  describe('getResultsLineFromReel', () => {
    it('should extract correct symbols for a payline', () => {
      // Create a known 5x5 grid
      const grid: SlotGrid = [
        [S(0), S(1), S(2), S(3), S(4)], // Col 0
        [S(5), S(6), S(7), S(0), S(1)], // Col 1
        [S(2), S(3), S(4), S(5), S(6)], // Col 2
        [S(7), S(0), S(1), S(2), S(3)], // Col 3
        [S(4), S(5), S(6), S(7), S(0)], // Col 4
      ]

      // Middle row payline (row index 2 in 5-row grid)
      const middleRow = nth(LINE_MAP, 0)
      const results = getResultsLineFromReel(middleRow, grid)

      // Should get row 2 from each column: 2, 7, 4, 1, 6
      expect(results).toEqual([2, 7, 4, 1, 6])
    })
  })

  describe('getAllResults', () => {
    it('should return results for specified number of lines', () => {
      const grid = generateRandomGrid()
      const results3 = getAllResults(3, grid)
      const results5 = getAllResults(5, grid)

      expect(results3).toHaveLength(3)
      expect(results5).toHaveLength(5)
    })

    it('should return arrays of valid symbol indices', () => {
      const grid = generateRandomGrid()
      const results = getAllResults(5, grid)
      const validIndices = new Set(SYMBOLS.map((_, i) => i))

      results.forEach((line) => {
        expect(line).toHaveLength(5)
        const invalidSymbols = line.filter((idx) => !validIndices.has(idx))
        expect(invalidSymbols).toEqual([])
      })
    })
  })

  describe('resultsSequenceMatch', () => {
    it('should match when results start with winning sequence', () => {
      const results: SymbolIndex[] = [0, 0, 0, 1, 2]
      const sequence: SymbolIndex[] = [0, 0, 0]
      expect(resultsSequenceMatch(results, sequence)).toBe(true)
    })

    it('should not match when results differ from sequence', () => {
      const results: SymbolIndex[] = [0, 1, 0, 1, 2]
      const sequence: SymbolIndex[] = [0, 0, 0]
      expect(resultsSequenceMatch(results, sequence)).toBe(false)
    })

    it('should match exact 5-of-a-kind', () => {
      const results: SymbolIndex[] = [3, 3, 3, 3, 3]
      const sequence: SymbolIndex[] = [3, 3, 3, 3, 3]
      expect(resultsSequenceMatch(results, sequence)).toBe(true)
    })

    it('should match 2-of-a-kind at start', () => {
      const results: SymbolIndex[] = [5, 5, 1, 2, 3]
      const sequence: SymbolIndex[] = [5, 5]
      expect(resultsSequenceMatch(results, sequence)).toBe(true)
    })
  })

  describe('checkWin', () => {
    it('should return zero win for no matches', () => {
      // Create 5x5 grid with no winning combinations
      const grid: SlotGrid = [
        [S(0), S(1), S(2), S(3), S(4)],
        [S(5), S(6), S(7), S(0), S(1)],
        [S(2), S(3), S(4), S(5), S(6)],
        [S(7), S(0), S(1), S(2), S(3)],
        [S(4), S(5), S(6), S(7), S(0)],
      ]

      const result = checkWin(9, 10, grid)
      expect(result.winAmount).toBe(0)
      expect(result.winningCells).toHaveLength(0)
      expect(result.highlightLines).toHaveLength(0)
    })

    it('should detect 3-of-a-kind win on middle row', () => {
      // Create 5x5 grid with 3 apples on middle row (row index 2)
      const apple = S(0)
      const grid: SlotGrid = [
        [S(1), S(2), apple, S(3), S(4)], // Col 0, row 2 = apple
        [S(5), S(6), apple, S(0), S(1)], // Col 1, row 2 = apple
        [S(2), S(3), apple, S(5), S(6)], // Col 2, row 2 = apple
        [S(7), S(0), S(1), S(2), S(3)], // Different
        [S(4), S(5), S(6), S(7), S(0)], // Different
      ]

      const result = checkWin(1, 10, grid) // Only checking line 1 (middle row)
      // 3 apples (symbol 0) pays 5x — verify exact expected payout
      expect(result.winAmount).toBe(50) // 5 * 10 (bet per line)
      expect(result.highlightLines).toContain(0)
    })

    it('should detect jackpot when all symbols identical', () => {
      // Create 5x5 grid with all apples
      const grid = Array.from({ length: GRID_COLS }, () => Array.from({ length: GRID_ROWS }, () => S(0)))

      const result = checkWin(9, 10, grid, 10000)
      // Apple 5-of-a-kind = 125x per line. 9 lines * 125 * 10 = 11250 + 10000 jackpot = 21250
      expect(result.winAmount).toBe(21250)
      // All cells should be winning
      expect(result.winningCells.length).toBe(GRID_COLS * GRID_ROWS)
    })

    it('should calculate payout correctly', () => {
      // Create 5x5 grid with 5 mangos (highest value) on middle row (row index 2)
      const mango = S(7)
      const grid: SlotGrid = [
        [S(0), S(1), mango, S(3), S(4)],
        [S(1), S(2), mango, S(4), S(5)],
        [S(2), S(3), mango, S(5), S(6)],
        [S(3), S(4), mango, S(6), S(7)],
        [S(4), S(5), mango, S(7), S(0)],
      ]

      const betPerLine = 10
      const result = checkWin(1, betPerLine, grid)

      // 5 mangos pays 2500x bet per line
      expect(result.winAmount).toBe(2500 * betPerLine)
    })
  })

  describe('isCellWinning', () => {
    it('should return true for cells in winning list', () => {
      const winningCells = [
        [0, 1],
        [1, 1],
        [2, 1],
      ] as GridPosition[]
      expect(isCellWinning(0, 1, winningCells)).toBe(true)
      expect(isCellWinning(1, 1, winningCells)).toBe(true)
      expect(isCellWinning(2, 1, winningCells)).toBe(true)
    })

    it('should return false for cells not in winning list', () => {
      const winningCells = [
        [0, 1],
        [1, 1],
        [2, 1],
      ] as GridPosition[]
      expect(isCellWinning(0, 0, winningCells)).toBe(false)
      expect(isCellWinning(3, 1, winningCells)).toBe(false)
    })
  })

  describe('calculateTotalBet', () => {
    it('should multiply lines by bet per line', () => {
      expect(calculateTotalBet(1, 10)).toBe(10)
      expect(calculateTotalBet(5, 10)).toBe(50)
      expect(calculateTotalBet(3, 50)).toBe(150)
      expect(calculateTotalBet(5, 100)).toBe(500)
    })
  })
})

describe('SlotMachine Component', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('should render without crashing', () => {
    render(<SlotMachine />)
    expect(screen.getByText('Balance')).toBeInTheDocument()
    expect(screen.getByText('Jackpot')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /spin/i })).toBeInTheDocument()
  })

  it('should display initial balance', () => {
    render(<SlotMachine />)
    expect(screen.getByText('100,000')).toBeInTheDocument()
  })

  it('should display initial jackpot', () => {
    render(<SlotMachine />)
    expect(screen.getByText('10,000')).toBeInTheDocument()
  })

  it('should have lines control with default of 9', () => {
    render(<SlotMachine />)
    expect(screen.getByText('Lines')).toBeInTheDocument()
    expect(screen.getByText('9')).toBeInTheDocument()
  })

  it('should have bet control', () => {
    render(<SlotMachine />)
    expect(screen.getByText('SC')).toBeInTheDocument()
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('should display total bet', () => {
    render(<SlotMachine />)
    expect(screen.getByText('Total SC')).toBeInTheDocument()
    // 9 lines * 10 bet = 90
    expect(screen.getByText('90')).toBeInTheDocument()
  })

  it('should have sound toggle button', () => {
    render(<SlotMachine />)
    expect(screen.getByRole('button', { name: /mute sounds/i })).toBeInTheDocument()
  })

  it('should render 25 symbol cells (5x5 grid)', () => {
    render(<SlotMachine />)
    const images = screen.getAllByRole('presentation', { hidden: true })
    const slotImages = images.filter((img) => (img as HTMLImageElement).src.includes('/assets/images/slots/'))
    expect(slotImages.length).toBe(25)
  })

  it('should render 9 payline polylines when showPaylines is enabled', () => {
    render(<SlotMachine />)
    // eslint-disable-next-line testing-library/no-node-access -- SVG children (polyline) can't be queried via testing-library
    const polylines = screen.getByTestId('slot-paylines-svg').querySelectorAll('polyline')
    expect(polylines.length).toBe(9)

    // All 9 paylines should have different, non-empty point coordinates
    const pointsSet = new Set<string>()
    polylines.forEach((polyline) => {
      const points = polyline.getAttribute('points') ?? ''
      pointsSet.add(points)
    })
    // 9 unique coordinate strings (no duplicates, no empty)
    expect(pointsSet.size).toBe(9)
    expect(pointsSet.has('')).toBe(false)
  })

  it('should disable spin button when spinning', () => {
    render(<SlotMachine />)
    const spinButton = screen.getByRole('button', { name: /spin/i })

    fireEvent.click(spinButton)

    expect(spinButton).toBeDisabled()
    expect(screen.getByText('Spinning...')).toBeInTheDocument()
  })

  it('should call onSpinComplete callback after spin', async () => {
    vi.useRealTimers() // Use real timers for this test
    const onSpinComplete = vi.fn()
    render(<SlotMachine onSpinComplete={onSpinComplete} />)

    const spinButton = screen.getByRole('button', { name: /spin/i })
    fireEvent.click(spinButton)

    // Wait for spin to complete (base duration + 4 * stagger = ~2000ms)
    await waitFor(
      () => {
        expect(onSpinComplete).toHaveBeenCalled()
      },
      { timeout: 3000 },
    )
  }, 10000)

  it('should call onSpinStart callback when spin begins', () => {
    const onSpinStart = vi.fn()
    render(<SlotMachine onSpinStart={onSpinStart} />)

    const spinButton = screen.getByRole('button', { name: /spin/i })
    fireEvent.click(spinButton)

    expect(onSpinStart).toHaveBeenCalled()
  })

  it('should allow changing number of lines', () => {
    render(<SlotMachine />)

    // Find minus button for lines
    const minusButtons = screen.getAllByRole('button', { name: '-' })
    const linesMinusButton = nth(minusButtons, 0)

    fireEvent.click(linesMinusButton)

    // Default is 9, after clicking minus should be 8
    expect(screen.getByText('8')).toBeInTheDocument()
  })

  it('should allow changing bet per line', () => {
    render(<SlotMachine />)

    const betSelect = screen.getByRole('combobox')
    fireEvent.change(betSelect, { target: { value: '50' } })

    // Total bet should update (9 lines * 50 = 450)
    expect(screen.getByText('450')).toBeInTheDocument()
  })

  it('should toggle sound when sound button clicked', () => {
    render(<SlotMachine />)

    const soundButton = screen.getByRole('button', { name: /mute sounds/i })
    fireEvent.click(soundButton)

    expect(screen.getByRole('button', { name: /unmute sounds/i })).toBeInTheDocument()
  })
})
