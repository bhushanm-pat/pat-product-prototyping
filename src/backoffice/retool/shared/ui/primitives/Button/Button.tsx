import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Button.module.css'

/** Visual weight of the button — pick the least prominent that reads right. */
export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger'

/** Physical size preset for padding and font-size. */
export type ButtonSize = 'md' | 'sm' | 'xs' | 'icon' | 'bare'

/** Props for the shared <Button> primitive. */
export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'className'> {
  variant?: ButtonVariant
  size?: ButtonSize
  /** Additional class appended to the primitive's base + variant + size
   *  classes. Use for composite-owned overrides (e.g. CodePillCopy,
   *  ToggleChip) where the primitive provides the `<button>` element but
   *  the composite owns the visual treatment. Feature code should stick
   *  to `variant` / `size` and leave `className` undefined. */
  className?: string
  children: ReactNode
  /** Stable selector for tests and E2E. Enforced by the require-data-testid rule. */
  'data-testid': string
}

const VARIANT_CLASS: Record<ButtonVariant, string> = {
  primary: styles.primary,
  secondary: styles.secondary,
  ghost: styles.ghost,
  danger: styles.danger,
}

const SIZE_CLASS: Record<ButtonSize, string> = {
  md: styles.sizeMd,
  sm: styles.sizeSm,
  xs: styles.sizeXs,
  icon: styles.sizeIcon,
  bare: styles.sizeBare,
}

/**
 * Button primitive — the one place in the codebase that renders a raw
 * <button>. Every feature component uses this wrapper so styling, focus
 * behaviour, and accessibility stay consistent across the library.
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', type = 'button', className, children, 'data-testid': testid, ...rest }, ref) => {
    return (
      <button
        ref={ref}
        data-testid={testid}
        {...rest}
        className={cx(styles.button, VARIANT_CLASS[variant], SIZE_CLASS[size], className)}
        type={type}
      >
        {children}
      </button>
    )
  },
)
Button.displayName = 'Button'
