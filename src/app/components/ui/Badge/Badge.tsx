/**
 * Badge Component
 *
 * Small status indicator matching native PlayFame design.
 * Used for labels, counts, and status indicators.
 *
 * @example
 * ```tsx
 * <Badge variant="success">New</Badge>
 * <Badge variant="error" size="sm">3</Badge>
 * ```
 *
 * Native PlayFame badge tokens:
 * - default: cyan accent
 * - secondary: pink accent
 * - destructive: error accent
 * - border-radius: rounded-md
 */

import { type HTMLAttributes } from 'react'

/** Badge visual variants */
export type BadgeVariant = 'default' | 'secondary' | 'success' | 'warning' | 'error' | 'info'

/** Badge size variants */
export type BadgeSize = 'sm' | 'md'

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** Visual variant determining colors */
  variant?: BadgeVariant
  /** Size variant */
  size?: BadgeSize
  /** Badge content */
  children?: React.ReactNode
}

/** Base classes for all badges */
const baseClasses = [
  'inline-flex items-center justify-center',
  'font-semibold',
  'rounded-md',
  'whitespace-nowrap',
  'select-none',
].join(' ')

/**
 * Variant classes matching native PlayFame badge tokens.
 * Colors from scratchful.tokens.json badge component.
 * Uses explicit CSS variable syntax to avoid conflicts with Tailwind defaults.
 */
const variantClasses: Record<BadgeVariant, string> = {
  default: 'bg-[var(--color-cyan-400)] text-[var(--color-base-5)]',
  secondary: 'bg-[var(--color-pink-400)] text-[var(--color-base-5)]',
  success: 'bg-[var(--color-success)] text-[var(--color-base-100)]',
  warning: 'bg-[var(--color-warning)] text-[var(--color-base-5)]',
  error: 'bg-[var(--color-error)] text-[var(--color-base-100)]',
  info: 'bg-[var(--color-info)] text-[var(--color-base-100)]',
}

/** Size classes */
const sizeClasses: Record<BadgeSize, string> = {
  sm: 'text-xs px-1.5 py-0.5 min-h-5',
  md: 'text-sm px-2 py-1 min-h-6',
}

/**
 * Badge component for status indicators and labels.
 *
 * Compact inline element with semantic color variants.
 */
export const Badge = ({
  ref,
  variant = 'default',
  size = 'sm',
  className = '',
  children,
  ...props
}: BadgeProps & { ref?: React.RefObject<HTMLSpanElement | null> }) => {
  const combinedClasses = [baseClasses, variantClasses[variant], sizeClasses[size], className].filter(Boolean).join(' ')

  return (
    <span ref={ref} className={combinedClasses} {...props}>
      {children}
    </span>
  )
}

Badge.displayName = 'Badge'

export default Badge
