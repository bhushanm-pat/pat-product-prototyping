/**
 * Pressable Component
 *
 * Zero-opinion interactive container. Renders a semantic `<button>` with
 * all browser defaults reset, so consumers own 100% of the visual styling.
 *
 * Use for custom clickable regions that are NOT design-system Buttons:
 * accordion triggers, card headers, icon toggles, etc.
 *
 * @example
 * ```tsx
 * <Pressable onClick={handleToggle} aria-expanded={isOpen} style={{ padding: '10px' }}>
 *   <img src={icon} alt='' />
 *   <span>Section title</span>
 * </Pressable>
 * ```
 */

import { type ButtonHTMLAttributes, type ReactNode } from 'react'
import { m, type Variants } from 'motion/react'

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

export interface PressableProps extends BaseButtonProps {
  children?: ReactNode
}

/** Subtle tap feedback — matches native touch feel */
const tapVariants: Variants = {
  idle: { scale: 1 },
  tap: { scale: 0.98 },
}

/**
 * Semantic interactive container with no visual opinion.
 *
 * @param props - Standard button attributes
 * @returns A styled-reset `<button>` with tap animation
 *
 * @example
 * ```tsx
 * <Pressable onClick={onToggle} style={{ display: 'flex', gap: '8px' }}>
 *   {children}
 * </Pressable>
 * ```
 */
export const Pressable = ({
  ref,
  disabled,
  children,
  style,
  ...props
}: PressableProps & { ref?: React.RefObject<HTMLButtonElement | null> }) => (
  <m.button
    ref={ref}
    type='button'
    disabled={disabled}
    variants={tapVariants}
    initial='idle'
    whileTap={disabled ? undefined : 'tap'}
    style={{
      // Reset all browser button defaults
      appearance: 'none',
      background: 'transparent',
      border: 'none',
      padding: 0,
      margin: 0,
      font: 'inherit',
      color: 'inherit',
      textAlign: 'inherit',
      cursor: disabled ? 'not-allowed' : 'pointer',
      ...style,
    }}
    {...props}
  >
    {children}
  </m.button>
)

Pressable.displayName = 'Pressable'

export default Pressable
