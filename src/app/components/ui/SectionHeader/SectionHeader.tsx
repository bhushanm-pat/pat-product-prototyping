/**
 * SectionHeader Component
 *
 * Foundation component for section titles/headers in dialogs and cards.
 * Supports various visual variants and optional background.
 *
 * @example
 * ```tsx
 * <SectionHeader>BONUS REWARDS</SectionHeader>
 * <SectionHeader variant="card">DO THIS</SectionHeader>
 * <SectionHeader variant="subtle">Tournament Leaders</SectionHeader>
 * ```
 *
 * Native PlayFame tokens used:
 * - Text: base muted foreground
 * - Background (card): tournament card border surface
 * - Font: 14px, bold, uppercase
 */

import { type HTMLAttributes, type ReactNode } from 'react'
import { cn } from '@/app/utils/cn'
import { sx } from '@/shared/utils/sx'

/** SectionHeader visual variants */
export type SectionHeaderVariant = 'default' | 'card' | 'subtle'

/** SectionHeader size variants */
export type SectionHeaderSize = 'sm' | 'md' | 'lg'

export interface SectionHeaderProps extends Omit<HTMLAttributes<HTMLHeadingElement>, 'children'> {
  /** Header text or content */
  children: ReactNode
  /** Visual variant */
  variant?: SectionHeaderVariant
  /** Size variant */
  size?: SectionHeaderSize
  /** Whether to show in uppercase */
  uppercase?: boolean
  /** Text alignment */
  align?: 'start' | 'center' | 'end'
  /** HTML heading level (h1-h6) */
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span'
}

/**
 * CSS tokens for SectionHeader.
 * Uses CSS variables from tailwind.css theme.
 */
const TOKENS = {
  text: 'var(--color-base-50)',
  subtleText: 'var(--color-base-60)',
  cardBg: 'var(--color-tournament-card-border)',
}

/**
 * Size configurations matching native app.
 */
const sizeConfig: Record<
  SectionHeaderSize,
  {
    fontSize: string
    fontWeight: number
    paddingBlock: string
  }
> = {
  sm: {
    fontSize: '12px',
    fontWeight: 700,
    paddingBlock: '8px',
  },
  md: {
    fontSize: '14px',
    fontWeight: 700,
    paddingBlock: '10px',
  },
  lg: {
    fontSize: '16px',
    fontWeight: 700,
    paddingBlock: '12px',
  },
}

/**
 * Variant configurations.
 */
const variantConfig: Record<
  SectionHeaderVariant,
  {
    backgroundColor?: string
    color: string
  }
> = {
  default: {
    color: TOKENS.text,
  },
  card: {
    backgroundColor: TOKENS.cardBg,
    color: TOKENS.text,
  },
  subtle: {
    color: TOKENS.subtleText,
  },
}

/**
 * Text alignment mappings.
 */
const alignMap: Record<'start' | 'center' | 'end', string> = {
  start: 'text-start',
  center: 'text-center',
  end: 'text-end',
}

/**
 * SectionHeader component for section titles.
 *
 * Renders a styled heading with optional background for card-style headers.
 */
export const SectionHeader = ({
  ref,
  children,
  variant = 'default',
  size = 'md',
  uppercase = true,
  align = 'center',
  as: Component = 'h3',
  className,
  style,
  ...props
}: SectionHeaderProps & { ref?: React.RefObject<HTMLHeadingElement | null> }) => {
  const sizeStyles = sizeConfig[size]
  const variantStyles = variantConfig[variant]

  return (
    <Component
      ref={ref}
      className={cn(alignMap[align], className)}
      style={sx({
        backgroundColor: variantStyles.backgroundColor,
        color: variantStyles.color,
        fontSize: sizeStyles.fontSize,
        fontWeight: sizeStyles.fontWeight,
        paddingBlock: variant === 'card' ? sizeStyles.paddingBlock : undefined,
        textTransform: uppercase ? 'uppercase' : 'none',
        letterSpacing: uppercase ? '0.05em' : 'normal',
        margin: 0,
        ...style,
      })}
      {...props}
    >
      {children}
    </Component>
  )
}

SectionHeader.displayName = 'SectionHeader'

export default SectionHeader
