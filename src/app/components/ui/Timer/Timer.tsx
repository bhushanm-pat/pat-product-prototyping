/**
 * Timer Component
 *
 * Foundation timer component for displaying countdown/time values.
 * Supports multiple visual variants matching WEB PlayFame production (mobile).
 *
 * @example
 * ```tsx
 * <Timer variant="tournament" value="02:45:30" />
 * <Timer variant="chainOffer" value="1d 12h" />
 * <Timer variant="questline" label="Ends in" value="00:30:00" />
 * ```
 *
 * WEB Production Reference:
 * - frontend/patrianna-ui-features/packages/tournaments/src/components/TournamentTimer/styles.module.scss
 *
 * WEB Production values (tournament, mobile):
 * - height: 18px, padding: 1px 6px, borderRadius: 9px
 * - fontSize: 16px, fontWeight: 900, base foreground color
 * - tournament timer background token
 */

import { type HTMLAttributes } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** Timer visual variants matching native PlayFame app */
export type TimerVariant = 'tournament' | 'chainOffer' | 'questline' | 'default'

/** Timer size variants */
export type TimerSize = 'sm' | 'md' | 'lg'

export interface TimerProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Visual variant - determines colors and styling */
  variant?: TimerVariant
  /** Size variant - determines padding and font size */
  size?: TimerSize
  /** Optional label prefix (e.g., "Ends in") */
  label?: string
  /** Time value to display (pre-formatted string) */
  value: string
  /** Whether to show in uppercase */
  uppercase?: boolean
}

/**
 * CSS tokens for timer variants.
 * Uses CSS variables from tailwind.css theme.
 */
const TOKENS = {
  tournament: {
    bg: 'var(--color-tournament-timer-bg)',
    text: 'var(--color-base-0)',
  },
  chainOffer: {
    bg: 'var(--color-timer-offer-chain)',
    text: 'var(--color-base-100)',
  },
  questline: {
    bg: 'var(--color-timer-offer-chain)',
    text: 'var(--color-base-100)',
  },
  default: {
    bg: 'var(--color-base-10)',
    text: 'var(--color-base-100)',
  },
}

/**
 * Size configurations matching WEB production (mobile).
 * Uses logical properties for RTL support.
 *
 * WEB Production TournamentTimer/styles.module.scss:
 * - height: 18px, padding: 1px 6px, fontSize: 16px, fontWeight: 900
 */
const sizeConfig: Record<
  TimerSize,
  { paddingInline: string; paddingBlock: string; fontSize: string; fontWeight: number; height?: string }
> = {
  sm: {
    paddingInline: '4px',
    paddingBlock: '1px',
    fontSize: '12px',
    fontWeight: 700,
  },
  md: {
    paddingInline: '6px',
    paddingBlock: '1px',
    fontSize: '16px',
    fontWeight: 900,
    height: '18px',
  },
  lg: {
    paddingInline: '16px',
    paddingBlock: '8px',
    fontSize: '16px',
    fontWeight: 700,
  },
}

/**
 * Border radius by variant.
 * Tournament uses pill (9px), others use full pill (9999px).
 */
const borderRadiusConfig: Record<TimerVariant, string> = {
  tournament: '9px',
  chainOffer: '16px',
  questline: '9999px',
  default: '8px',
}

/**
 * Timer component for displaying countdown/time values.
 *
 * Renders a styled container with the time value and optional label.
 * Includes proper accessibility attributes for screen readers.
 */
export const Timer = ({
  ref,
  variant = 'default',
  size = 'md',
  label,
  value,
  uppercase = true,
  className,
  style,
  ...props
}: TimerProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const tokens = TOKENS[variant]
  const sizeStyles = sizeConfig[size]
  const borderRadius = borderRadiusConfig[variant]

  const displayText = label ? `${label} ${value}` : value

  return (
    <div
      ref={ref}
      role='timer'
      aria-live='polite'
      aria-atomic='true'
      aria-label={`Time remaining: ${displayText}`}
      className={cn('inline-flex items-center justify-center', className)}
      style={sx({
        backgroundColor: tokens.bg,
        borderRadius,
        paddingInline: sizeStyles.paddingInline,
        paddingBlock: sizeStyles.paddingBlock,
        height: sizeStyles.height,
        ...style,
      })}
      {...props}
    >
      <span
        aria-hidden='true'
        style={sx({
          color: tokens.text,
          fontSize: sizeStyles.fontSize,
          fontWeight: sizeStyles.fontWeight,
          lineHeight: 1,
          textTransform: uppercase ? 'uppercase' : 'none',
          whiteSpace: 'nowrap',
        })}
      >
        {displayText}
      </span>
    </div>
  )
}

Timer.displayName = 'Timer'

export default Timer
