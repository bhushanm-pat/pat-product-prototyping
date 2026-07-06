/**
 * Payline Geometry
 *
 * Payline color definitions and coordinate calculation for SVG payline rendering.
 * Extracted from SlotMachine.tsx to reduce file size.
 */

import { LINE_MAP } from './slotConfig'

/**
 * Payline colors for visual feedback.
 * Uses CSS custom properties from tokens.css for theme consistency.
 * 9 distinct colors for 9 paylines.
 */
export const PAYLINE_COLORS = [
  'var(--color-payline-1)', // Line 1 - Red (middle row)
  'var(--color-payline-2)', // Line 2 - Green (second row)
  'var(--color-payline-3)', // Line 3 - Amber (fourth row)
  'var(--color-payline-4)', // Line 4 - Blue (top row)
  'var(--color-payline-5)', // Line 5 - Purple (bottom row)
  'var(--color-payline-6)', // Line 6 - Pink (diagonal down)
  'var(--color-payline-7)', // Line 7 - Teal (diagonal up)
  'var(--color-payline-8)', // Line 8 - Orange (V-shape)
  'var(--color-payline-9)', // Line 9 - Cyan (inverted V)
]

/**
 * Calculate SVG coordinates for payline drawing.
 * Maps grid positions to pixel coordinates within the SVG viewport.
 */
export function getPaylinePoints(lineIndex: number, cellWidth: number, cellHeight: number, gap: number): string {
  const line = LINE_MAP[lineIndex]
  if (!line) return ''
  return line
    .map(([col, row]) => {
      const x = col * (cellWidth + gap) + cellWidth / 2
      const y = row * (cellHeight + gap) + cellHeight / 2
      return `${String(x)},${String(y)}`
    })
    .join(' ')
}
