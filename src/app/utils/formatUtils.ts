/**
 * Formatting Utilities
 *
 * Centralized formatting functions for amounts, currencies, and numbers.
 * Provides consistent formatting across the application.
 *
 * @example
 * ```tsx
 * import { formatCompact, formatLocale, formatCurrency } from '@/app/utils/formatUtils'
 *
 * formatCompact(1500000)     // "1.5M"
 * formatCompact(15000)       // "15K"
 * formatCompact(1500)        // "1.5K"
 * formatCompact(500)         // "500"
 *
 * formatLocale(1500000)      // "1,500,000"
 *
 * formatCurrency(1500.5, 'SC') // "1,500.50"
 * formatCurrency(1500, 'GC')   // "1,500"
 * ```
 */

/**
 * Options for compact number formatting
 */
export interface FormatCompactOptions {
  /** Number of decimal places (default: 1) */
  decimals?: number
  /** Remove trailing zeros like ".0" (default: true) */
  trimTrailingZeros?: boolean
}

/**
 * Format a number with K/M suffix for compact display.
 *
 * Abbreviates large numbers:
 * - >= 1M: "1.5M" or "1M" (if whole number)
 * - >= 10K: "15K" (no decimal for 10K+)
 * - >= 1K: "1.5K" or "1K" (if whole number)
 * - < 1K: plain number as string
 *
 * @param amount - Numeric value to format
 * @param options - Formatting options
 * @returns Formatted string with optional K/M suffix
 *
 * @example
 * ```tsx
 * formatCompact(1500000)   // "1.5M"
 * formatCompact(1000000)   // "1M"
 * formatCompact(15000)     // "15K"
 * formatCompact(1500)      // "1.5K"
 * formatCompact(1000)      // "1K"
 * formatCompact(500)       // "500"
 *
 * // With options
 * formatCompact(1500, { decimals: 2 })                // "1.50K"
 * formatCompact(1500, { trimTrailingZeros: false })   // "1.5K"
 * ```
 */
export function formatCompact(amount: number, options: FormatCompactOptions = {}): string {
  const { decimals = 1, trimTrailingZeros = true } = options

  const formatWithSuffix = (value: number, suffix: string, forceNoDecimals = false): string => {
    const decimalPlaces = forceNoDecimals ? 0 : decimals
    let formatted = value.toFixed(decimalPlaces)

    // Remove trailing zeros if enabled (e.g., "1.0" -> "1", "1.50" -> "1.5")
    if (trimTrailingZeros && decimalPlaces > 0) {
      formatted = formatted.replace(/\.?0+$/, '')
    }

    return `${formatted}${suffix}`
  }

  if (amount >= 1_000_000) {
    return formatWithSuffix(amount / 1_000_000, 'M')
  }
  if (amount >= 1_000) {
    // Use 0 decimals for 10K+ by default for cleaner display
    return formatWithSuffix(amount / 1_000, 'K', amount >= 10_000)
  }
  return String(amount)
}

/**
 * Abbreviate a number with lowercase suffixes (k, m, b).
 *
 * Always preserves one decimal place unless it would be .0.
 * Uses lowercase suffixes for a compact, modern display style.
 *
 * @param amount - Numeric value to abbreviate
 * @returns Abbreviated string with suffix
 *
 * @example
 * ```tsx
 * abbreviateNumber(20000)    // "20k"
 * abbreviateNumber(1500)     // "1.5k"
 * abbreviateNumber(1000)     // "1k"
 * abbreviateNumber(1500000)  // "1.5m"
 * abbreviateNumber(500)      // "500"
 * abbreviateNumber(0)        // "0"
 * ```
 */
export function abbreviateNumber(amount: number): string {
  if (amount === 0) return '0'

  const formatWithSuffix = (value: number, suffix: string): string => {
    // Format with 1 decimal place
    const formatted = value.toFixed(1)
    // Remove trailing .0 (e.g., "20.0" -> "20", but keep "1.5" as "1.5")
    const trimmed = formatted.replace(/\.0$/, '')
    return `${trimmed}${suffix}`
  }

  if (amount >= 1_000_000_000) {
    return formatWithSuffix(amount / 1_000_000_000, 'b')
  }
  if (amount >= 1_000_000) {
    return formatWithSuffix(amount / 1_000_000, 'm')
  }
  if (amount >= 1_000) {
    return formatWithSuffix(amount / 1_000, 'k')
  }
  return String(amount)
}

/**
 * Format a number with locale-aware thousand separators.
 *
 * Uses en-US locale for consistent formatting.
 *
 * @param amount - Numeric value to format
 * @returns Formatted string with thousand separators
 *
 * @example
 * ```tsx
 * formatLocale(1500000)  // "1,500,000"
 * formatLocale(500)      // "500"
 * ```
 */
export function formatLocale(amount: number): string {
  return amount.toLocaleString('en-US')
}

/**
 * Format a currency amount with appropriate decimal places.
 *
 * - SC (Sweepstake Coins): Always 2 decimal places
 * - GC (Gold Coins): No decimal places, with thousand separators
 *
 * @param amount - Numeric value to format
 * @param currency - Currency type ('GC' or 'SC')
 * @returns Formatted currency string
 *
 * @example
 * ```tsx
 * formatCurrency(1500.5, 'SC')  // "1,500.50"
 * formatCurrency(1500, 'GC')    // "1,500"
 * ```
 */
export function formatCurrency(amount: number, currency: 'GC' | 'SC'): string {
  if (currency === 'SC') {
    return amount.toLocaleString('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }
  return amount.toLocaleString('en-US')
}

/**
 * Format a price with currency symbol.
 *
 * Uses Intl.NumberFormat for proper currency formatting.
 *
 * @param price - Numeric price value
 * @param currency - ISO 4217 currency code (default: 'USD')
 * @returns Formatted price with currency symbol
 *
 * @example
 * ```tsx
 * formatPrice(19.99)        // "$19.99"
 * formatPrice(19.99, 'EUR') // "€19.99"
 * ```
 */
export function formatPrice(price: number, currency = 'USD'): string {
  const formatter = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
  return formatter.format(price)
}

// =============================================================================
// REWARD DISPLAY UTILITIES
// =============================================================================

/**
 * CSS variable tokens for reward text colors.
 *
 * These match native PlayFame styling:
 * - GC (Gold Coins): Gold color (#FFCE1A)
 * - SC (Sweepstake Coins): Green color (#c6ff77)
 * - Default: Purple text (#ECC3FF)
 */
export const REWARD_TEXT_COLORS = {
  GC: 'var(--color-gold)',
  SC: 'var(--color-green-400)',
  COLLECTIBLE_PACK: 'var(--color-base-50)',
  AVATAR_FRAME: 'var(--color-base-50)',
  AVATAR: 'var(--color-base-50)',
  DEFAULT: 'var(--color-base-50)',
} as const

/**
 * Get the CSS variable for reward text color based on reward type.
 *
 * @param rewardType - The reward type ('GC', 'SC', or other)
 * @returns CSS variable string for the appropriate color
 *
 * @example
 * ```tsx
 * <span style={{ color: getRewardTextColor('GC') }}>1,000 GC</span>
 * <span style={{ color: getRewardTextColor('SC') }}>500 SC</span>
 * ```
 */
export function getRewardTextColor(rewardType: string): string {
  switch (rewardType) {
    case 'GC':
      return REWARD_TEXT_COLORS.GC
    case 'SC':
      return REWARD_TEXT_COLORS.SC
    case 'COLLECTIBLE_PACK':
      return REWARD_TEXT_COLORS.COLLECTIBLE_PACK
    case 'AVATAR_FRAME':
      return REWARD_TEXT_COLORS.AVATAR_FRAME
    case 'AVATAR':
      return REWARD_TEXT_COLORS.AVATAR
    default:
      return REWARD_TEXT_COLORS.DEFAULT
  }
}

/**
 * Get Tailwind CSS class for reward text color based on reward type.
 *
 * @param rewardType - The reward type ('GC', 'SC', or other)
 * @returns Tailwind class string for text color
 *
 * @example
 * ```tsx
 * <span className={getRewardTextColorClass('GC')}>1,000 GC</span>
 * ```
 */
export function getRewardTextColorClass(rewardType: string): string {
  switch (rewardType) {
    case 'GC':
      return 'text-gold'
    case 'SC':
      return 'text-green-400'
    case 'COLLECTIBLE_PACK':
      return 'text-base-50'
    case 'AVATAR_FRAME':
      return 'text-base-50'
    case 'AVATAR':
      return 'text-base-50'
    default:
      return 'text-base-50'
  }
}
