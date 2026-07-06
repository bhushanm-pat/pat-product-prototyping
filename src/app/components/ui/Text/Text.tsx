/**
 * Text Component
 *
 * Polymorphic text component matching native PlayFame typography system.
 * Renders semantic HTML elements with consistent styling.
 *
 * @example
 * ```tsx
 * <Text variant="h1">Main Title</Text>
 * <Text variant="body" color="muted">Description text</Text>
 * <Text as="label" variant="label">Form Label</Text>
 * ```
 *
 * Native PlayFame typography tokens:
 * - Display font: DaysOne (headings)
 * - Body font: Lato (body text)
 * - Sizes: xxs(10px) to 4xl(36px)
 * - Weights: light(300) to black(900)
 */

import { type ElementType, type ComponentPropsWithoutRef } from 'react'

/** Text semantic variants matching native PlayFame typography */
export type TextVariant =
  'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'body' | 'bodyLarge' | 'bodySmall' | 'caption' | 'label' | 'overline'

/** Semantic color options */
export type TextColor = 'primary' | 'secondary' | 'muted' | 'accent' | 'error' | 'success' | 'inherit'

/** Font weight options */
export type TextWeight = 'light' | 'normal' | 'medium' | 'semibold' | 'bold' | 'extrabold'

/** Default HTML element for each variant */
type VariantElement = {
  [K in TextVariant]: ElementType
}

const defaultElements: VariantElement = {
  h1: 'h1',
  h2: 'h2',
  h3: 'h3',
  h4: 'h4',
  h5: 'h5',
  h6: 'h6',
  body: 'p',
  bodyLarge: 'p',
  bodySmall: 'p',
  caption: 'span',
  label: 'label',
  overline: 'span',
}

/**
 * Variant-specific classes matching native PlayFame typography.
 * Headings use DaysOne (font-display), body uses Lato (font-body).
 */
const variantClasses: Record<TextVariant, string> = {
  h1: 'font-display text-4xl font-bold leading-tight tracking-tight',
  h2: 'font-display text-3xl font-bold leading-tight tracking-tight',
  h3: 'font-display text-2xl font-bold leading-snug',
  h4: 'font-body text-xl font-bold leading-snug',
  h5: 'font-body text-lg font-bold leading-normal',
  h6: 'font-body text-base font-bold leading-normal',
  body: 'font-body text-base font-normal leading-normal',
  bodyLarge: 'font-body text-lg font-normal leading-relaxed',
  bodySmall: 'font-body text-sm font-normal leading-normal',
  caption: 'font-body text-xs font-normal leading-normal',
  label: 'font-body text-sm font-medium leading-normal',
  overline: 'font-body text-xs font-semibold uppercase tracking-wider leading-normal',
}

/** Color classes using semantic theme tokens */
const colorClasses: Record<TextColor, string> = {
  primary: 'text-text-primary',
  secondary: 'text-text-secondary',
  muted: 'text-text-muted',
  accent: 'text-text-accent',
  error: 'text-text-error',
  success: 'text-text-success',
  inherit: 'text-inherit',
}

/** Font weight classes */
const weightClasses: Record<TextWeight, string> = {
  light: 'font-light',
  normal: 'font-normal',
  medium: 'font-medium',
  semibold: 'font-semibold',
  bold: 'font-bold',
  extrabold: 'font-extrabold',
}

/**
 * Props for the polymorphic Text component.
 * Uses generics to infer correct props based on `as` prop.
 */
export type TextProps<T extends ElementType = 'span'> = {
  /** HTML element to render */
  as?: T
  /** Typography variant determining size and style */
  variant?: TextVariant
  /** Semantic color from theme */
  color?: TextColor
  /** Override font weight */
  weight?: TextWeight
  /** Truncate text with ellipsis */
  truncate?: boolean
  /** Additional CSS classes */
  className?: string
  /** Text content */
  children?: React.ReactNode
} & Omit<ComponentPropsWithoutRef<T>, 'as' | 'color'>

/**
 * Polymorphic Text component for consistent typography.
 *
 * Automatically selects appropriate HTML element based on variant,
 * or use `as` prop to override. Applies theme-consistent styling.
 */
function TextComponent<T extends ElementType = 'span'>({
  as,
  variant = 'body',
  color = 'primary',
  weight,
  truncate = false,
  className = '',
  children,
  ref,
  ...props
}: TextProps<T> & { ref?: React.Ref<Element> }) {
  const Component = as ?? defaultElements[variant]

  const combinedClasses = [
    variantClasses[variant],
    colorClasses[color],
    weight ? weightClasses[weight] : '',
    truncate ? 'truncate' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <Component ref={ref} className={combinedClasses} {...props}>
      {children}
    </Component>
  )
}

/**
 * Text component with ref prop support (React 19).
 * Use for all text content to ensure consistent typography.
 */
export const Text = TextComponent as <T extends ElementType = 'span'>(
  props: TextProps<T> & { ref?: React.Ref<Element> },
) => React.ReactElement | null

// Add displayName for DevTools
;(Text as React.FC).displayName = 'Text'

export default Text
