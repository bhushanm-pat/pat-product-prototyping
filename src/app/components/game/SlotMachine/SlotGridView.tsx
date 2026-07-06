import type { RefObject } from 'react'

import { sx } from '@/shared/utils/sx'

import { GRID_COLS, GRID_ROWS, SYMBOLS } from './slotConfig'
import { isCellWinning } from './slotEngine'
import type { GridPosition, SlotGrid } from './slotTypes'
import { PAYLINE_COLORS, getPaylinePoints } from './paylineGeometry'

const CELL_WIDTH = 60
const CELL_HEIGHT = 60
const CELL_GAP = 4

interface SlotGridViewProps {
  currentBet: number
  grid: SlotGrid
  gridRef: RefObject<HTMLDivElement | null>
  highlightLines: number[]
  isSpinning: boolean
  showPaylines: boolean
  spinningReels: boolean[]
  winningCells: GridPosition[]
}

function PaylineOverlay({
  currentBet,
  highlightLines,
  showPaylines,
}: {
  currentBet: number
  highlightLines: number[]
  showPaylines: boolean
}) {
  return (
    <svg
      data-testid='slot-paylines-svg'
      className='absolute pointer-events-none z-10'
      style={sx({
        top: '12px',
        left: '12px',
        width: 'calc(100% - 24px)',
        height: 'calc(100% - 24px)',
        overflow: 'visible',
      })}
      viewBox={`0 0 ${String(GRID_COLS * (CELL_WIDTH + CELL_GAP) - CELL_GAP)} ${String(
        GRID_ROWS * (CELL_HEIGHT + CELL_GAP) - CELL_GAP,
      )}`}
      preserveAspectRatio='xMidYMid meet'
    >
      <defs>
        <filter id='paylineGlow' x='-50%' y='-50%' width='200%' height='200%'>
          <feGaussianBlur stdDeviation='2' result='blur' />
          <feMerge>
            <feMergeNode in='blur' />
            <feMergeNode in='SourceGraphic' />
          </feMerge>
        </filter>
      </defs>
      {showPaylines &&
        highlightLines.length === 0 &&
        Array.from({ length: currentBet }, (_, i) => (
          <polyline
            key={`preview-${String(i)}`}
            points={getPaylinePoints(i, CELL_WIDTH, CELL_HEIGHT, CELL_GAP)}
            fill='none'
            stroke={PAYLINE_COLORS[i % PAYLINE_COLORS.length]}
            strokeWidth='5'
            strokeLinecap='round'
            strokeLinejoin='round'
            opacity='0.9'
          />
        ))}
      {highlightLines.map((lineIndex) => (
        <polyline
          key={lineIndex}
          points={getPaylinePoints(lineIndex, CELL_WIDTH, CELL_HEIGHT, CELL_GAP)}
          fill='none'
          stroke={PAYLINE_COLORS[lineIndex % PAYLINE_COLORS.length]}
          strokeWidth='5'
          strokeLinecap='round'
          strokeLinejoin='round'
          opacity='1'
          filter='url(#paylineGlow)'
          className='animate-pulse'
        />
      ))}
    </svg>
  )
}

/** Renders the 5x5 symbol grid and active/winning payline overlay. */
export function SlotGridView({
  currentBet,
  grid,
  gridRef,
  highlightLines,
  isSpinning,
  showPaylines,
  spinningReels,
  winningCells,
}: SlotGridViewProps) {
  return (
    <div
      ref={gridRef}
      className='relative rounded-xl p-3'
      style={sx({
        backgroundColor: 'var(--color-surface-elevated)',
        border: '2px solid var(--color-border-default)',
        boxShadow: 'var(--shadow-elevated)',
        overflow: 'visible',
      })}
    >
      <div
        className='grid gap-1'
        style={sx({
          gridTemplateColumns: `repeat(${String(GRID_COLS)}, 1fr)`,
          gridTemplateRows: `repeat(${String(GRID_ROWS)}, 1fr)`,
        })}
      >
        {Array.from({ length: GRID_ROWS }, (_, row) =>
          Array.from({ length: GRID_COLS }, (_, col) => {
            const symbol = grid[col]?.[row] || SYMBOLS[0]
            const isWinning = isCellWinning(col, row, winningCells)
            const isReelSpinning = spinningReels[col]

            return (
              <div
                key={`${String(col)}-${String(row)}`}
                className='aspect-square flex items-center justify-center rounded-lg transition-all duration-200'
                style={sx({
                  backgroundColor: isWinning
                    ? 'oklch(from var(--color-success) l c h / 0.2)'
                    : 'var(--color-surface-canvas)',
                  border: isWinning ? '2px solid var(--color-success)' : '1px solid var(--color-border-subtle)',
                  boxShadow: isWinning ? 'var(--shadow-glow-cyan)' : 'none',
                  transform: isReelSpinning ? 'scale(0.95)' : 'scale(1)',
                  opacity: isReelSpinning ? 0.8 : 1,
                })}
              >
                <img
                  src={symbol}
                  alt=''
                  className='w-10 h-10 object-contain'
                  style={sx({
                    filter: isReelSpinning ? 'blur(2px)' : 'none',
                  })}
                />
              </div>
            )
          }),
        )}
      </div>

      {(showPaylines || highlightLines.length > 0) && !isSpinning && (
        <PaylineOverlay currentBet={currentBet} highlightLines={highlightLines} showPaylines={showPaylines} />
      )}
    </div>
  )
}
