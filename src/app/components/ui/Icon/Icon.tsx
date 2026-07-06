/**
 * Icon Component
 *
 * SVG icon wrapper component with size and color support.
 * Uses inline SVG for flexibility and theme integration.
 *
 * @example
 * ```tsx
 * <Icon name="close" size="md" />
 * <Icon name="play" size={24} color="accent" />
 * ```
 */

import { type SVGAttributes } from 'react'

/** Available icon sizes */
export type IconSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number

/** Semantic color options for icons */
export type IconColor = 'current' | 'primary' | 'secondary' | 'muted' | 'accent' | 'error' | 'success' | 'warning'

export interface IconProps extends Omit<SVGAttributes<SVGSVGElement>, 'color'> {
  /** Icon size - predefined string or custom number in pixels */
  size?: IconSize
  /** Semantic color from theme, or 'current' to inherit text color */
  color?: IconColor
  /** SVG path data for custom icons */
  path?: string
  /** Custom viewBox (defaults to "0 0 24 24") */
  viewBox?: string
  /** Additional CSS classes */
  className?: string
  /** Children SVG elements (alternative to path prop) */
  children?: React.ReactNode
}

/** Size mapping in pixels */
const sizeMap: Record<Exclude<IconSize, number>, number> = {
  xs: 12,
  sm: 16,
  md: 20,
  lg: 24,
  xl: 32,
}

/** Color classes using semantic theme tokens */
const colorClasses: Record<IconColor, string> = {
  current: 'text-current',
  primary: 'text-text-primary',
  secondary: 'text-text-secondary',
  muted: 'text-text-muted',
  accent: 'text-text-accent',
  error: 'text-text-error',
  success: 'text-text-success',
  warning: 'text-warning',
}

/**
 * Icon component for rendering SVG icons.
 *
 * Supports both predefined paths and custom SVG children.
 * Uses currentColor by default for easy theming.
 */
export const Icon = ({
  ref,
  size = 'md',
  color = 'current',
  path,
  viewBox = '0 0 24 24',
  className = '',
  children,
  ...props
}: IconProps & { ref?: React.RefObject<SVGSVGElement | null> }) => {
  const pixelSize = typeof size === 'number' ? size : sizeMap[size]

  const combinedClasses = ['shrink-0 inline-block', colorClasses[color], className].filter(Boolean).join(' ')

  return (
    <svg
      ref={ref}
      width={pixelSize}
      height={pixelSize}
      viewBox={viewBox}
      fill='none'
      xmlns='http://www.w3.org/2000/svg'
      className={combinedClasses}
      aria-hidden='true'
      {...props}
    >
      {path ? <path d={path} fill='currentColor' /> : children}
    </svg>
  )
}

Icon.displayName = 'Icon'

export default Icon

// Re-export icon paths from separate file for Fast Refresh compatibility
export { IconPaths, type IconName } from './iconPaths'
