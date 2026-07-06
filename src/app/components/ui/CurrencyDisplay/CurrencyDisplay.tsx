/**
 * CurrencyDisplay Component
 *
 * Foundation component for displaying currency amounts with proper
 * formatting and color-coding based on currency type.
 *
 * @example
 * ```tsx
 * <CurrencyDisplay type="GC" amount={1000} />
 * <CurrencyDisplay type="SC" amount={50} prefix="FREE" />
 * <CurrencyDisplay type="FREE_SPINS" amount={10} />
 * ```
 *
 * Native PlayFame color tokens:
 * - GC: gold
 * - SC: green accent
 * - Default: base muted foreground
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** Currency types supported */
export type CurrencyType = 'GC' | 'SC' | 'FREE_SPINS' | 'XP' | 'POINTS' | 'OTHER'

/** CurrencyDisplay size variants */
export type CurrencyDisplaySize = 'sm' | 'md' | 'lg'

export interface CurrencyDisplayProps extends Omit<HTMLAttributes<HTMLSpanElement>, 'children'> {
  /** Currency type - determines color */
  type: CurrencyType
  /** Amount to display */
  amount: number | string
  /** Optional prefix (e.g., "FREE") */
  prefix?: string
  /** Optional suffix/label override (defaults to currency type) */
  label?: string
  /** Size variant */
  size?: CurrencyDisplaySize
  /** Whether to show in uppercase */
  uppercase?: boolean
  /** Whether to format amount with locale separators */
  formatAmount?: boolean
  /** Show label before or after amount */
  labelPosition?: 'before' | 'after'
}

/**
 * CSS tokens for currency colors.
 * Uses CSS variables from tailwind.css theme.
 */
const TOKENS: Record<CurrencyType, string> = {
  GC: 'var(--color-gold)',
  SC: 'var(--color-green-400)',
  FREE_SPINS: 'var(--color-base-50)',
  XP: 'var(--color-cyan-bright)', // cyan
  POINTS: 'var(--color-base-70)', // grey
  OTHER: 'var(--color-base-50)',
}

/**
 * Size configurations matching native app.
 */
const sizeConfig: Record<CurrencyDisplaySize, { fontSize: string; fontWeight: number }> = {
  sm: { fontSize: '12px', fontWeight: 500 },
  md: { fontSize: '14px', fontWeight: 700 },
  lg: { fontSize: '16px', fontWeight: 700 },
}

/**
 * Default labels for currency types.
 */
const defaultLabels: Record<CurrencyType, string> = {
  GC: 'GC',
  SC: 'SC',
  FREE_SPINS: 'FREE SPINS',
  XP: 'XP',
  POINTS: 'pts',
  OTHER: '',
}

/**
 * Formats a number with locale-aware thousand separators.
 */
function formatNumber(value: number | string): string {
  const num = typeof value === 'string' ? parseFloat(value) : value
  if (isNaN(num)) return String(value)
  return num.toLocaleString()
}

/**
 * CurrencyDisplay component for showing currency amounts.
 *
 * Renders a styled span with the currency value and optional label,
 * colored according to the currency type.
 */
export const CurrencyDisplay = ({
  ref,
  type,
  amount,
  prefix,
  label,
  size = 'md',
  uppercase = true,
  formatAmount: shouldFormat = true,
  labelPosition = 'before',
  className,
  style,
  ...props
}: CurrencyDisplayProps & { ref?: React.RefObject<HTMLSpanElement | null> }) => {
  const color = TOKENS[type]
  const { fontSize, fontWeight } = sizeConfig[size]
  const displayLabel = label ?? defaultLabels[type]

  // Format amount
  const formattedAmount = shouldFormat ? formatNumber(amount) : String(amount)

  // Build display text
  const parts: string[] = []
  if (prefix) parts.push(prefix)
  if (labelPosition === 'before' && displayLabel) parts.push(displayLabel)
  parts.push(formattedAmount)
  if (labelPosition === 'after' && displayLabel) parts.push(displayLabel)
  const displayText = parts.join(' ')

  return (
    <span
      ref={ref}
      className={cn('inline-flex items-center', className)}
      style={sx({
        color,
        fontSize,
        fontWeight,
        textTransform: uppercase ? 'uppercase' : 'none',
        lineHeight: 1.2,
        ...style,
      })}
      {...props}
    >
      {displayText}
    </span>
  )
}

CurrencyDisplay.displayName = 'CurrencyDisplay'

export default CurrencyDisplay
