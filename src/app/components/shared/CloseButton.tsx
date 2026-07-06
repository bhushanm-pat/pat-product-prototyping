import { m as MotionEl } from 'motion/react'
import type { CSSProperties } from 'react'
import { BrandDialogIcon } from '@/app/components/shared/BrandDialogIcon'

export interface CloseButtonProps {
  onClick: () => void
  className?: string
  style?: CSSProperties
  'aria-label'?: string
  'data-testid'?: string
}

/**
 * Renders an icon-only close control for modal surfaces.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const CloseButton = ({
  onClick,
  className,
  style,
  'aria-label': ariaLabel = 'Close dialog',
  'data-testid': testId = 'close-button',
}: CloseButtonProps) => (
  <MotionEl.button
    data-testid={testId}
    type='button'
    className={`close-button absolute top-0 right-0 z-10 flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[var(--color-base-0)]/70 p-0 text-[var(--color-close-icon)] transition-colors duration-150 hover:text-[var(--color-base-40)] ${className ?? ''}`}
    style={style}
    onClick={onClick}
    aria-label={ariaLabel}
  >
    <BrandDialogIcon type='close' size={18} strokeWidth={2.75} />
  </MotionEl.button>
)
