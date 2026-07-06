/**
 * Button Component
 *
 * Foundation button component matching native PlayFame app design.
 * Supports multiple variants, sizes, and loading/icon states.
 *
 * @example
 * ```tsx
 * <Button variant="cta" size="md">Buy Now</Button>
 * <Button variant="action" leftIcon={<PlayIcon />}>Play</Button>
 * <Button variant="outline" isLoading>Loading...</Button>
 * ```
 *
 * Native PlayFame tokens used:
 * - CTA/action backgrounds resolve through brand tokens and may be gradient or solid fill.
 * - Border radius: full (9999px)
 * - Heights: sm=32px, md=44px, lg=52px
 */

import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import { m, type Variants } from 'motion/react'

/** Button visual variants matching native PlayFame app */
export type ButtonVariant = 'cta' | 'action' | 'outline' | 'outline-muted' | 'ghost' | 'destructive' | 'link'

/** Button size variants */
export type ButtonSize = 'xs' | 'sm' | 'md' | 'lg'

// Omit drag and animation props that conflict with motion's handlers
type BaseButtonProps = Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  | 'onDrag'
  | 'onDragEnd'
  | 'onDragStart'
  | 'onDragEnter'
  | 'onDragLeave'
  | 'onDragOver'
  | 'onAnimationStart'
  | 'onAnimationEnd'
  | 'onAnimationIteration'
>

export interface ButtonProps extends BaseButtonProps {
  /** Visual variant - determines colors and styling */
  variant?: ButtonVariant
  /** Size variant - determines height and padding */
  size?: ButtonSize
  /** Shows loading spinner and disables button */
  isLoading?: boolean
  /** Icon to display before button text */
  leftIcon?: ReactNode
  /** Icon to display after button text */
  rightIcon?: ReactNode
  /** Makes button take full width of container */
  fullWidth?: boolean
  /** Allow text to wrap instead of truncate (for narrow buttons) */
  textWrap?: boolean
  /** Button content */
  children?: ReactNode
}

/**
 * Base classes applied to all button variants.
 * Uses logical properties per styleguide.
 */
const baseClasses = [
  'inline-flex items-center justify-center gap-2',
  // Weight is brand-tokenised: defaults to 700 (PlayFame/MegaBonanza-native), ace overrides to 500.
  '[font-weight:var(--btn-font-weight,700)] uppercase tracking-wide',
  'rounded-[var(--radius-button)]',
  'transition-all duration-fast ease-default',
  'disabled:cursor-not-allowed disabled:opacity-50',
  'select-none',
].join(' ')

/**
 * Variant-specific classes matching native PlayFame tokens.
 * Each variant uses CSS custom properties from tailwind.css theme.
 *
 * IMPORTANT: Native gradient buttons have NO border (borderWidth: 0 in gradientRoot).
 * The border classes were removed from cta/action to match native styling.
 * See: native/playfame-app/src/components/lib/Button/styles.ts:102-108
 */
const variantClasses: Record<ButtonVariant, string> = {
  cta: [
    '[background:var(--color-cta-bg,var(--gradient-cta))]',
    'text-[var(--color-cta-text,var(--color-text-primary))]',
    'hover:brightness-110',
    'active:brightness-90 active:scale-[0.98]',
  ].join(' '),

  action: [
    '[background:var(--color-action-bg,var(--gradient-action))]',
    // Border width is brand-tokenised (default 2px); ace overrides to 0 to match its borderless CTA.
    '[border-width:var(--btn-action-border-width,2px)] border-[var(--color-action-border)]',
    'text-[var(--color-action-text)]',
    'hover:brightness-110',
    'active:brightness-90 active:scale-[0.98]',
  ].join(' '),

  outline: [
    'bg-transparent',
    'border-2 border-[var(--color-cyan-400)]',
    'text-[var(--color-cyan-400)]',
    'hover:bg-[var(--color-hover-overlay)]',
    'active:bg-[var(--color-active-overlay)]',
  ].join(' '),

  // Muted outline variant for secondary actions (e.g., "View Older Redemption Requests")
  // Uses base50 color for border and text, matching PlayFame redeem list items style
  'outline-muted': [
    'bg-transparent',
    'border-2 border-current',
    'text-[var(--color-base-50)]',
    'hover:text-[var(--color-base-40)]',
    'active:text-[var(--color-base-60)]',
  ].join(' '),

  ghost: [
    'bg-transparent',
    'border-0',
    'text-[var(--color-cyan-400)]',
    'hover:bg-[var(--color-hover-overlay)]',
    'active:bg-[var(--color-active-overlay)]',
  ].join(' '),

  destructive: [
    'bg-destructive',
    'border-0',
    'text-base-100',
    'hover:brightness-110',
    'active:brightness-90 active:scale-[0.98]',
  ].join(' '),

  link: [
    'bg-transparent',
    'border-0',
    'text-base-50',
    'underline underline-offset-2',
    'hover:text-base-100',
    'active:text-base-70',
    'p-0 h-auto',
  ].join(' '),
}

/**
 * Size-specific classes using CSS custom properties.
 * Heights match native app: xs=24px, sm=32px, md=44px, lg=52px
 * Min-widths prevent buttons from becoming circles on short text
 *
 * xs size matches PlayFame redeem history button:
 * - height: 24px, font-size: 12px, padding: 0 12px, font-weight: 600
 */
const sizeClasses: Record<ButtonSize, string> = {
  xs: 'h-6 min-w-12 px-3 text-xs font-semibold leading-none tracking-normal',
  sm: 'h-[var(--btn-height-sm)] min-w-16 px-[var(--btn-padding-x-sm)] text-[length:var(--btn-font-size-sm)]',
  md: 'h-[var(--btn-height-md)] min-w-20 px-[var(--btn-padding-x-md)] text-[length:var(--btn-font-size-md)]',
  lg: 'h-[var(--btn-height-lg)] min-w-24 px-[var(--btn-padding-x-lg)] text-[length:var(--btn-font-size-lg)]',
}

/**
 * Icon size classes matching button sizes
 */
const iconSizeClasses: Record<ButtonSize, string> = {
  xs: 'w-3 h-3',
  sm: 'w-[var(--btn-icon-size-sm)] h-[var(--btn-icon-size-sm)]',
  md: 'w-[var(--btn-icon-size-md)] h-[var(--btn-icon-size-md)]',
  lg: 'w-[var(--btn-icon-size-lg)] h-[var(--btn-icon-size-lg)]',
}

/** Motion variants for button press animation */
const buttonMotionVariants: Variants = {
  idle: { scale: 1 },
  tap: { scale: 0.98 },
}

/** Loading spinner component - wraps SVG in div to avoid animating SVG directly (rendering-animate-svg-wrapper) */
const LoadingSpinner = ({ size }: { size: ButtonSize }) => (
  <span className={`animate-spin ${iconSizeClasses[size]} inline-flex`}>
    <svg className='w-full h-full' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
      <circle className='opacity-25' cx='12' cy='12' r='10' stroke='currentColor' strokeWidth='4' />
      <path
        className='opacity-75'
        fill='currentColor'
        d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
      />
    </svg>
  </span>
)

/**
 * Button component matching native PlayFame app design.
 *
 * Uses Motion for tap animations and supports icons, loading states,
 * and all standard button attributes.
 */
export const Button = ({
  ref,
  variant = 'action',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  textWrap = false,
  disabled,
  className = '',
  children,
  ...props
}: ButtonProps & { ref?: React.RefObject<HTMLButtonElement | null> }) => {
  const isDisabled = disabled || isLoading

  // Link variant doesn't use size classes
  const appliedSizeClasses = variant === 'link' ? '' : sizeClasses[size]

  const combinedClasses = [
    baseClasses,
    variantClasses[variant],
    appliedSizeClasses,
    fullWidth ? 'w-full' : '',
    // When textWrap is enabled, allow height to grow and remove fixed height
    textWrap ? 'h-auto min-h-[var(--btn-height-sm)] py-2' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <m.button
      ref={ref}
      className={combinedClasses}
      disabled={isDisabled}
      variants={buttonMotionVariants}
      initial='idle'
      whileTap={isDisabled ? undefined : 'tap'}
      {...props}
    >
      {isLoading ? (
        <LoadingSpinner size={size} />
      ) : (
        Boolean(leftIcon) && (
          <span className={`shrink-0 ${iconSizeClasses[size]}`} aria-hidden='true'>
            {leftIcon}
          </span>
        )
      )}

      {Boolean(children) && <span className={textWrap ? 'text-wrap text-center' : 'truncate'}>{children}</span>}

      {!isLoading && Boolean(rightIcon) && (
        <span className={`shrink-0 ${iconSizeClasses[size]}`} aria-hidden='true'>
          {rightIcon}
        </span>
      )}
    </m.button>
  )
}

Button.displayName = 'Button'

export default Button
