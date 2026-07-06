import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './ToggleChip.module.css'

/** Props for the <ToggleChip> primitive. */
export interface ToggleChipProps {
  /** Current on/off state. */
  pressed: boolean
  /** Toggle handler. Receives the next value. */
  onChange: (next: boolean) => void
  /** Visible chip content. */
  children: ReactNode
  /** Disable pointer interaction (keeps the chip visible but dimmed). */
  disabled?: boolean
  /** Hide the leading 6px dot (on by default — gives the chip a visual anchor). */
  hideDot?: boolean
  /** Stable selector for tests. */
  'data-testid': string
}

/**
 * ToggleChip — pill-shaped on/off control with a leading dot. Used for
 * multi-select reward-type rows and similar "pick one or more" surfaces.
 * When on, the chip fills ink (near-black) with a white dot; when off it
 * stays surface-white with an ink-4 dot.
 */
export const ToggleChip: FC<ToggleChipProps> = ({
  pressed,
  onChange,
  children,
  disabled = false,
  hideDot = false,
  'data-testid': testid,
}) => {
  return (
    <Button
      variant='ghost'
      size='bare'
      className={cx(styles.toggleChip, pressed && styles.toggleChipOn)}
      aria-pressed={pressed}
      disabled={disabled}
      data-testid={testid}
      onClick={() => onChange(!pressed)}
    >
      {!hideDot && <span className={styles.toggleChipDot} aria-hidden='true' data-testid={`${testid}-dot`} />}
      {children}
    </Button>
  )
}
