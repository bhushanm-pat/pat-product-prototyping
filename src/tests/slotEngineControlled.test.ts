import { describe, expect, it } from 'vitest'
import {
  generateWinningGrid,
  generateLosingGrid,
  generateControlledGrid,
  checkWin,
} from '@/app/components/game/SlotMachine/slotEngine'
import { GRID_COLS, GRID_ROWS, LINE_MAP } from '@/app/components/game/SlotMachine/slotConfig'
import { nth } from '@/tests/setup'

describe('Controlled Grid Generation', () => {
  describe('generateWinningGrid', () => {
    it('generateWinningGrid_whenCalled_shouldReturnGridWithCorrectDimensions', () => {
      const grid = generateWinningGrid()
      expect(grid).toHaveLength(GRID_COLS)
      grid.forEach((column) => {
        expect(column).toHaveLength(GRID_ROWS)
      })
    })

    it('generateWinningGrid_whenCalled_shouldHaveMatchingSymbolsOnTargetPayline', () => {
      const grid = generateWinningGrid(0)
      const payline = nth(LINE_MAP, 0)

      // Get symbols on the payline
      const symbols = payline.map(([col, row]) => nth(grid, col)[row]!)

      // First 3 symbols should match (minimum for a win)
      expect(symbols[0]).toBe(symbols[1])
      expect(symbols[1]).toBe(symbols[2])
    })
  })

  describe('generateLosingGrid', () => {
    it('generateLosingGrid_whenCalled_shouldReturnGridWithCorrectDimensions', () => {
      const grid = generateLosingGrid()
      expect(grid).toHaveLength(GRID_COLS)
      grid.forEach((column) => {
        expect(column).toHaveLength(GRID_ROWS)
      })
    })

    it('generateLosingGrid_whenCalled_shouldProduceNoWins', () => {
      // Run multiple times to ensure consistency
      for (let i = 0; i < 10; i++) {
        const grid = generateLosingGrid()
        // Check with all paylines active
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).toBe(0)
      }
    })

    it('generateLosingGrid_whenCalled_shouldHaveNoMatchingPairsOnAnyPayline', () => {
      const grid = generateLosingGrid()

      // Check each payline
      for (let lineIndex = 0; lineIndex < LINE_MAP.length; lineIndex++) {
        const payline = nth(LINE_MAP, lineIndex)
        const symbols = payline.map(([col, row]) => nth(grid, col)[row]!)

        // First two symbols should NOT match (prevents any win)
        expect(symbols[0]).not.toBe(symbols[1])
      }
    })
  })

  describe('generateControlledGrid', () => {
    it('generateControlledGrid_whenForcedLose_shouldProduceLosingGrid', () => {
      for (let i = 0; i < 5; i++) {
        const grid = generateControlledGrid('lose', 50)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).toBe(0)
      }
    })

    it('generateControlledGrid_whenNoForcedOutcomeAnd0Probability_shouldAlwaysLose', () => {
      for (let i = 0; i < 10; i++) {
        const grid = generateControlledGrid(null, 0)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).toBe(0)
      }
    })

    describe('probability-based outcomes', () => {
      it('generateControlledGrid_whenProbabilityRollAboveThreshold_shouldLose', () => {
        // With 50% win probability, 60 >= 50 means lose
        const grid = generateControlledGrid(null, 50, () => 0.6)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).toBe(0)
      })

      it('generateControlledGrid_whenProbabilityRollBelowThreshold_shouldWin', () => {
        // With 50% win probability, 30 < 50 means win
        const grid = generateControlledGrid(null, 50, () => 0.3)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        // Win scenario: winAmount must be positive, and winning cells must exist
        const noWin = checkWin(
          LINE_MAP.length,
          10,
          generateControlledGrid(null, 0, () => 0.3),
          0,
        )
        expect(result.winAmount).not.toEqual(noWin.winAmount)
        expect(result.highlightLines.length).not.toEqual(noWin.highlightLines.length)
      })

      it('generateControlledGrid_whenProbability100_shouldAlwaysWin', () => {
        const grid = generateControlledGrid(null, 100, () => 0.99)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).not.toEqual(0)
        expect(result.highlightLines).not.toStrictEqual([])
      })

      it('generateControlledGrid_whenForcedWin_overridesProbability', () => {
        // Even with 0% probability, forced win should produce a win
        const grid = generateControlledGrid('win', 0, () => 0.99)
        const result = checkWin(LINE_MAP.length, 10, grid, 0)
        expect(result.winAmount).not.toEqual(0)
        expect(result.highlightLines).not.toStrictEqual([])
      })
    })
  })

  describe('generateWinningGrid payline targeting', () => {
    it('generates winning grid for each payline index', () => {
      for (let lineIndex = 0; lineIndex < LINE_MAP.length; lineIndex++) {
        const grid = generateWinningGrid(lineIndex)
        const payline = nth(LINE_MAP, lineIndex)
        const symbols = payline.map(([col, row]) => nth(grid, col)[row]!)

        // At least first 3 symbols should match for a win
        expect(symbols[0]).toBe(symbols[1])
        expect(symbols[1]).toBe(symbols[2])
      }
    })
  })
})
