/**
 * PopupRevealStagger
 *
 * Stagger container for dialog reveal animations that respects the popup
 * open animation's reveal gate. Rendered inside Modal children (within the
 * PopupRevealContext provider), it holds the 'hidden' variant until the open
 * animation reaches its configured reveal point, then plays 'visible'.
 * Outside an animating popup the gate defaults to true, so the reveal plays
 * immediately — identical to the previous inline m.div behavior.
 */

import { m, type Variants } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'

import { usePopupContentRevealed, usePopupRevealVariants } from '@/app/animations/popupOpen/PopupRevealContext'

interface PopupRevealStaggerProps {
  /** Reveal animation container variants (with 'hidden' and 'visible' states). */
  variants?: Variants
  className?: string
  style?: CSSProperties
  children: ReactNode
  'data-testid'?: string
  'data-status'?: string
}

/**
 * Renders a reveal-gated stagger container for popup content.
 *
 * @returns A motion div that stays hidden until the popup's reveal point
 *
 * @example
 * ```tsx
 * <PopupRevealStagger variants={animation.containerVariants} className='flex flex-col'>
 *   <m.div variants={animation.layer1Variants}>Header</m.div>
 * </PopupRevealStagger>
 * ```
 */
export function PopupRevealStagger({
  variants,
  className,
  style,
  children,
  'data-testid': testId,
  'data-status': dataStatus,
}: PopupRevealStaggerProps) {
  const revealed = usePopupContentRevealed()
  const gatedVariants = usePopupRevealVariants(variants)

  return (
    <m.div
      data-testid={testId}
      data-status={dataStatus}
      variants={gatedVariants}
      initial='hidden'
      animate={revealed ? 'visible' : 'hidden'}
      className={className}
      style={style}
    >
      {children}
    </m.div>
  )
}
