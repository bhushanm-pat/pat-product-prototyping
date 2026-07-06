/**
 * Color conversion utilities for chain offer reward rendering.
 *
 * Handles both CSS hex strings and Figma plugin's {r,g,b,a} color objects
 * (channels in 0-1 range).
 */

import type { ColorValue } from '../types'

/**
 * Convert a ColorValue (hex string or {r,g,b,a} object) to a CSS color string.
 */
export function colorToCSS(color: ColorValue | undefined): string {
  if (color == null) return 'transparent'
  if (typeof color === 'string') return color
  const ri = Math.round(color.r * 255)
  const gi = Math.round(color.g * 255)
  const bi = Math.round(color.b * 255)
  if (color.a != null && color.a < 1) {
    return `rgba(${String(ri)}, ${String(gi)}, ${String(bi)}, ${color.a.toFixed(2)})`
  }
  return `rgb(${String(ri)}, ${String(gi)}, ${String(bi)})`
}
