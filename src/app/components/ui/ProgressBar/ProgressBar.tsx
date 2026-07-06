/**
 * ProgressBar Component
 *
 * A linear progress bar component matching native PlayFame design.
 * Features:
 * - Multiple size variants (xs, sm, md, lg)
 * - Color variants (default, success, warning)
 * - Optional percentage label
 * - Smooth width transitions
 * - Indeterminate mode animation
 *
 * Native PlayFame progress bar characteristics:
 * - Height: 4px default
 * - Background: base-20 (dark purple)
 * - Fill: uses transform for smooth animation
 * - Transition: 0.2s linear
 * - Rounded corners
 *
 * @example
 * ```tsx
 * <ProgressBar value={75} />
 * <ProgressBar value={50} max={100} showLabel />
 * <ProgressBar variant="success" value={100} />
 * <ProgressBar indeterminate />
 * ```
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'

/* -----------------------------------------------------------------------------
 * Types
 * -------------------------------------------------------------------------- */

export type ProgressBarSize = 'xs' | 'sm' | 'md' | 'lg'
export type ProgressBarVariant = 'default' | 'success' | 'warning' | 'error'

export interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Current progress value */
  value?: number
  /** Maximum value (default: 100) */
  max?: number
  /** Size variant */
  size?: ProgressBarSize
  /** Color variant */
  variant?: ProgressBarVariant
  /** Show percentage label */
  showLabel?: boolean
  /** Label position */
  labelPosition?: 'inside' | 'outside' | 'right'
  /** Custom label text (overrides percentage) */
  label?: string
  /** Indeterminate mode (animated loading) */
  indeterminate?: boolean
  /** Accessible label for screen readers */
  'aria-label'?: string
}

/* -----------------------------------------------------------------------------
 * Size & Variant Styles
 * -------------------------------------------------------------------------- */

const sizeStyles: Record<ProgressBarSize, { track: string; label: string }> = {
  xs: {
    track: 'h-1', // 4px - native default
    label: 'text-[10px]',
  },
  sm: {
    track: 'h-2', // 8px
    label: 'text-xs',
  },
  md: {
    track: 'h-3', // 12px
    label: 'text-xs',
  },
  lg: {
    track: 'h-6', // 24px - with label inside
    label: 'text-sm font-medium',
  },
}

const variantStyles: Record<ProgressBarVariant, string> = {
  default: 'bg-accent',
  success: 'bg-success',
  warning: 'bg-warning',
  error: 'bg-error',
}

/* -----------------------------------------------------------------------------
 * ProgressBar Component
 * -------------------------------------------------------------------------- */

/**
 * Renders the Progress Bar mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const ProgressBar = ({
  ref,
  value = 0,
  max = 100,
  size = 'sm',
  variant = 'default',
  showLabel = false,
  labelPosition = 'inside',
  label,
  indeterminate = false,
  className,
  'aria-label': ariaLabel,
  ...props
}: ProgressBarProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  // Calculate percentage
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))
  const displayLabel = label ?? `${String(Math.round(percentage))}%`

  // Determine if label can fit inside
  const canShowInsideLabel = size === 'lg' && labelPosition === 'inside'

  return (
    <div
      ref={ref}
      className={cn('relative flex items-center gap-2', labelPosition === 'right' && showLabel && 'gap-3', className)}
      {...props}
    >
      {/* Progress track */}
      <div
        role='progressbar'
        aria-valuenow={indeterminate ? undefined : value}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-label={ariaLabel ?? `Progress: ${displayLabel}`}
        aria-busy={indeterminate}
        className={cn('relative flex-1 overflow-hidden rounded-full', 'bg-base-20', sizeStyles[size].track)}
      >
        {/* Progress fill */}
        {indeterminate ? (
          <>
            {/* Indeterminate animation bars */}
            <div
              className={cn(
                'absolute inset-y-0 rounded-full',
                variantStyles[variant],
                'animate-progress-indeterminate-1',
              )}
              style={{ width: '50%' }}
            />
            <div
              className={cn(
                'absolute inset-y-0 rounded-full',
                variantStyles[variant],
                'animate-progress-indeterminate-2',
              )}
              style={{ width: '50%' }}
            />
          </>
        ) : (
          <div
            className={cn('h-full rounded-full transition-[width] duration-300 ease-out', variantStyles[variant])}
            style={{ width: `${String(percentage)}%` }}
          />
        )}

        {/* Inside label (only for lg size) */}
        {showLabel && canShowInsideLabel && !indeterminate && (
          <span
            className={cn(
              'absolute inset-0 flex items-center justify-center',
              'text-white font-bold',
              sizeStyles[size].label,
            )}
            aria-hidden='true'
          >
            {displayLabel}
          </span>
        )}
      </div>

      {/* Outside label (right position) */}
      {showLabel && labelPosition === 'right' && !indeterminate && (
        <span className={cn('shrink-0 text-text-primary', sizeStyles[size].label)} aria-hidden='true'>
          {displayLabel}
        </span>
      )}

      {/* Outside label (bottom position) */}
      {showLabel && labelPosition === 'outside' && !indeterminate && (
        <span className={cn('absolute -bottom-5 right-0 text-text-muted', sizeStyles[size].label)} aria-hidden='true'>
          {displayLabel}
        </span>
      )}
    </div>
  )
}

ProgressBar.displayName = 'ProgressBar'

export default ProgressBar
