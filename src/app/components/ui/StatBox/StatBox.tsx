/**
 * StatBox Component
 *
 * Foundation component for displaying labeled statistics in a styled box.
 * Used in tournament cards, dialogs, and other stat displays.
 *
 * @example
 * ```tsx
 * <StatBox label="Total Entries" value="1,234" />
 * <StatBox label="Prize Pool" value="SC 50" valueColor="green" />
 * <StatBox label="Your Score" value="999 pts" variant="highlighted" />
 * ```
 *
 * WEB Production Reference:
 * - frontend/patrianna-ui-features/packages/tournaments/src/components/TournamentStats/styles.module.scss
 *
 * WEB Production values (mobile):
 * - TotalJoins: minWidth 70px, padding 6px 4px, overlay background
 * - Label: fontSize 10px, fontWeight 400, muted label color
 * - Value: fontSize 12px, fontWeight 700, base foreground color
 * - borderRadius: 4px
 */

import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** StatBox visual variants */
export type StatBoxVariant = 'default' | 'highlighted'

/** StatBox size variants */
export type StatBoxSize = 'sm' | 'md' | 'lg'

/** Value color presets */
export type StatBoxValueColor = 'default' | 'green' | 'cyan' | 'gold'

export interface StatBoxProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** Label text (e.g., "Total Entries:") */
  label: string
  /** Value to display (string or ReactNode for complex values) */
  value: ReactNode
  /** Visual variant */
  variant?: StatBoxVariant
  /** Size variant */
  size?: StatBoxSize
  /** Value color preset */
  valueColor?: StatBoxValueColor
  /** Minimum width */
  minWidth?: string
  /** Whether to take equal flex space */
  flex?: boolean | number
}

/**
 * CSS tokens for StatBox.
 * Uses CSS variables from tailwind.css theme.
 */
const TOKENS = {
  bg: 'var(--color-tournament-limits-bg)',
  labelColor: 'var(--color-tournament-stats-label)',
  valueDefault: 'var(--color-base-100)',
  valueGreen: 'var(--color-green-400)',
  valueCyan: 'var(--color-cyan-bright)',
  valueGold: 'var(--color-gold)',
  highlightBorder: 'var(--color-green-400)',
  highlightBg: 'var(--color-hover-overlay)', // subtle highlight tint
}

/**
 * Size configurations matching WEB production (mobile).
 *
 * WEB Production TournamentStats/styles.module.scss (mobile):
 * - totalJoins: minWidth 70px, padding 6px 4px
 * - label: fontSize 10px, value: fontSize 12px
 */
const sizeConfig: Record<
  StatBoxSize,
  {
    paddingInline: string
    paddingBlock: string
    labelFontSize: string
    valueFontSize: string
    gap: string
    borderRadius: string
  }
> = {
  sm: {
    paddingInline: '4px',
    paddingBlock: '4px',
    labelFontSize: '8px',
    valueFontSize: '10px',
    gap: '2px',
    borderRadius: '2px',
  },
  md: {
    paddingInline: '4px',
    paddingBlock: '6px',
    labelFontSize: '10px',
    valueFontSize: '12px',
    gap: '2px',
    borderRadius: '4px',
  },
  lg: {
    paddingInline: '12px',
    paddingBlock: '8px',
    labelFontSize: '14px',
    valueFontSize: '20px',
    gap: '4px',
    borderRadius: '8px',
  },
}

/**
 * Value color mappings.
 */
const valueColorMap: Record<StatBoxValueColor, string> = {
  default: TOKENS.valueDefault,
  green: TOKENS.valueGreen,
  cyan: TOKENS.valueCyan,
  gold: TOKENS.valueGold,
}

/**
 * StatBox component for displaying labeled statistics.
 *
 * Renders a styled box with a label and value, supporting various
 * visual variants and color presets.
 */
export const StatBox = ({
  ref,
  label,
  value,
  variant = 'default',
  size = 'md',
  valueColor = 'default',
  minWidth = '70px',
  flex = 1,
  className,
  style,
  ...props
}: StatBoxProps & { ref?: React.RefObject<HTMLDivElement | null> }) => {
  const sizeStyles = sizeConfig[size]
  const valueColorStyle = valueColorMap[valueColor]
  const isHighlighted = variant === 'highlighted'

  return (
    <div
      ref={ref}
      className={cn('flex flex-col items-center', className)}
      style={sx({
        backgroundColor: isHighlighted ? TOKENS.highlightBg : TOKENS.bg,
        border: isHighlighted ? `1px solid ${TOKENS.highlightBorder}` : 'none',
        borderRadius: sizeStyles.borderRadius,
        paddingInline: sizeStyles.paddingInline,
        paddingBlock: sizeStyles.paddingBlock,
        gap: sizeStyles.gap,
        minWidth,
        flex: typeof flex === 'number' ? flex : flex ? 1 : 'none',
        ...style,
      })}
      {...props}
    >
      {/* Label */}
      <span
        style={sx({
          fontWeight: 400,
          color: TOKENS.labelColor,
          fontSize: sizeStyles.labelFontSize,
          textAlign: 'center',
        })}
      >
        {label}
      </span>

      {/* Value */}
      {typeof value === 'string' || typeof value === 'number' ? (
        <span
          style={sx({
            fontWeight: 700,
            color: valueColorStyle,
            fontSize: sizeStyles.valueFontSize,
            textAlign: 'center',
            lineHeight: 1.2,
          })}
        >
          {value}
        </span>
      ) : (
        value
      )}
    </div>
  )
}

StatBox.displayName = 'StatBox'

export default StatBox
