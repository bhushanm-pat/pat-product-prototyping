/**
 * Formats a currency-like number with compact uppercase K/M suffixes.
 *
 * @param value - Numeric value to format.
 * @returns Compact label such as `999`, `1.5K`, or `2M`.
 */
export function formatCompactCurrency(value: number): string {
  if (value >= 1e6) {
    const result = value / 1e6
    return result % 1 === 0 ? `${String(Math.trunc(result))}M` : `${result.toFixed(1)}M`
  }
  if (value >= 1e3) {
    const result = value / 1e3
    return result % 1 === 0 ? `${String(Math.trunc(result))}K` : `${result.toFixed(1)}K`
  }
  return String(value)
}
