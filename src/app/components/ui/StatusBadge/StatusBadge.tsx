/**
 * StatusBadge Component
 *
 * Foundation component for status labels/badges (e.g., tournament status).
 * WEB production does NOT use skew (native app does).
 *
 * @example
 * ```tsx
 * <StatusBadge status="running">Running</StatusBadge>
 * <StatusBadge status="upcoming">Jan 15, 14:00</StatusBadge>
 * <StatusBadge status="ended">Ended</StatusBadge>
 * ```
 *
 * WEB Production Reference:
 * - frontend/patrianna-ui-features/packages/tournaments/src/components/TournamentStatusLabel/styles.module.scss
 *
 * WEB Production values:
 * - position: absolute, top: -6px, left: -6px
 * - padding: 4px 8px, fontSize: 12px, fontWeight: 800
 * - lineHeight: 15px, NO borderRadius, NO skew
 * - background: status-specific colors
 * - color: base foreground
 */

import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** Status types with predefined colors */
export type StatusType = 'running' | 'upcoming' | 'ended' | 'active' | 'inactive' | 'custom'

/** StatusBadge size variants */
export type StatusBadgeSize = 'sm' | 'md' | 'lg'

export interface StatusBadgeProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Status type - determines background color */
  status?: StatusType
  /** Custom background color (used when status='custom') */
  backgroundColor?: string
  /** Custom text color */
  textColor?: string
  /** Badge content */
  children: ReactNode
  /** Size variant */
  size?: StatusBadgeSize
  /** Whether to apply skew transform */
  skewed?: boolean
  /** Skew angle in degrees */
  skewAngle?: number
}

/**
 * CSS tokens for status colors.
 * Uses CSS variables from tailwind.css theme.
 */
const statusColors: Record<StatusType, string> = {
  running: 'var(--color-tournament-status-running)',
  upcoming: 'var(--color-tournament-status-upcoming)',
  ended: 'var(--color-tournament-status-ended)',
  active: 'var(--color-green-400)',
  inactive: 'var(--color-base-60)',
  custom: 'var(--color-base-50)', // fallback
}

/**
 * Default text color for contrast on bright status backgrounds.
 */
const defaultTextColor = 'var(--color-base-0)'

/**
 * Size configurations matching WEB production (mobile).
 *
 * WEB Production TournamentStatusLabel/styles.module.scss:
 * - padding: 4px 8px, fontSize: 12px, fontWeight: 800, lineHeight: 15px
 * - NO borderRadius (defaults to 0)
 */
const sizeConfig: Record<
  StatusBadgeSize,
  {
    paddingInline: string
    paddingBlock: string
    fontSize: string
    fontWeight: number
    borderRadius: string
    lineHeight: string
  }
> = {
  sm: {
    paddingInline: '6px',
    paddingBlock: '2px',
    fontSize: '10px',
    fontWeight: 700,
    borderRadius: '0',
    lineHeight: '12px',
  },
  md: {
    paddingInline: '8px',
    paddingBlock: '4px',
    fontSize: '12px',
    fontWeight: 800,
    borderRadius: '0',
    lineHeight: '15px',
  },
  lg: {
    paddingInline: '10px',
    paddingBlock: '6px',
    fontSize: '14px',
    fontWeight: 800,
    borderRadius: '0',
    lineHeight: '18px',
  },
}

/**
 * StatusBadge component for status labels.
 *
 * Renders a styled badge with status-specific coloring and optional skew.
 */
export const StatusBadge = ({
  ref,
  status = 'active',
  backgroundColor,
  textColor = defaultTextColor,
  children,
  size = 'md',
  skewed = false,
  skewAngle = -10,
  className,
  style,
  ...props
}: StatusBadgeProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const sizeStyles = sizeConfig[size]
  const bgColor = backgroundColor ?? statusColors[status]

  return (
    <div
      ref={ref}
      className={cn('inline-flex items-center justify-center overflow-hidden', className)}
      style={sx({
        backgroundColor: bgColor,
        color: textColor,
        fontSize: sizeStyles.fontSize,
        fontWeight: sizeStyles.fontWeight,
        lineHeight: sizeStyles.lineHeight,
        paddingInline: sizeStyles.paddingInline,
        paddingBlock: sizeStyles.paddingBlock,
        borderRadius: sizeStyles.borderRadius,
        transform: skewed ? `skewX(${String(skewAngle)}deg)` : undefined,
        ...style,
      })}
      {...props}
    >
      {/* Counter-skew the text content so it appears straight */}
      <span
        style={sx({
          transform: skewed ? `skewX(${String(-skewAngle)}deg)` : undefined,
          display: 'inline-block',
        })}
      >
        {children}
      </span>
    </div>
  )
}

StatusBadge.displayName = 'StatusBadge'

export default StatusBadge
