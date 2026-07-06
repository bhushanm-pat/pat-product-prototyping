/**
 * Build the canonical numbered "01" / "02" leading slot for a master-detail
 * row. Use this in `renderRow` to keep the leading column visually consistent
 * across every gaming-features list. Pads to two digits up to 99; falls back
 * to bare digits beyond that.
 */
export function leadingIndex(index: number): string {
  const n = index + 1
  return n < 100 ? String(n).padStart(2, '0') : String(n)
}
