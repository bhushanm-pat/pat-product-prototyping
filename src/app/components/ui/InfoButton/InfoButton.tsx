/**
 * InfoButton Component
 *
 * Circular "i" button for opening contextual information dialogs.
 * Uses brand-aware cyan-500 token for background color.
 *
 * @example
 * ```tsx
 * <InfoButton onClick={() => setInfoOpen(true)} aria-label='Album info' />
 * <InfoButton size='sm' onClick={handleInfo} aria-label='Reward info' />
 * ```
 */

import { type ButtonHTMLAttributes } from 'react'
import { m, type Variants } from 'motion/react'

/** InfoButton size variants */
export type InfoButtonSize = 'sm' | 'md'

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

export interface InfoButtonProps extends BaseButtonProps {
  /** Size variant — md=26px (default), sm=20px */
  size?: InfoButtonSize
}

/** Dimension and font tokens per size */
const sizeTokens: Record<InfoButtonSize, { dimension: string; fontSize: string }> = {
  sm: { dimension: '20px', fontSize: '11px' },
  md: { dimension: '26px', fontSize: '14px' },
}

/** Motion variants for tap animation */
const tapVariants: Variants = {
  idle: { scale: 1 },
  tap: { scale: 0.9 },
}

/**
 * Circular info button displaying a serif italic "i".
 *
 * @param props - Standard button attributes plus optional size
 * @returns Animated circular info button
 *
 * @example
 * ```tsx
 * <InfoButton onClick={() => setOpen(true)} aria-label='Section info' />
 * ```
 */
export const InfoButton = ({
  ref,
  size = 'md',
  style,
  disabled,
  ...props
}: InfoButtonProps & { ref?: React.RefObject<HTMLButtonElement | null> }) => {
  const { dimension, fontSize } = sizeTokens[size]

  return (
    <m.button
      ref={ref}
      type='button'
      disabled={disabled}
      variants={tapVariants}
      initial='idle'
      whileTap={disabled ? undefined : 'tap'}
      style={{
        flexShrink: 0,
        inlineSize: dimension,
        blockSize: dimension,
        borderRadius: '50%',
        border: '2px solid var(--color-cyan-500)',
        background: 'var(--color-cyan-500)',
        color: 'var(--color-base-0)',
        fontSize,
        fontWeight: 900,
        fontStyle: 'italic',
        fontFamily: 'Georgia, Times, serif',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        lineHeight: 1,
        padding: 0,
        opacity: disabled ? 0.5 : 1,
        ...style,
      }}
      {...props}
    >
      i
    </m.button>
  )
}

InfoButton.displayName = 'InfoButton'

export default InfoButton
