import { useState, type FC, type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './CollapsibleCard.module.css'

/** Props for the <CollapsibleCard> primitive. */
export interface CollapsibleCardProps {
  /** Card title — rendered UPPERCASE at 12.5px inside the head. */
  title: ReactNode
  /** Short right-aligned summary shown in mono when the card is clean. */
  summary?: ReactNode
  /** When true, swaps head chrome to the danger-weak palette and shows `errorText` in place of summary. */
  hasError?: boolean
  /** Replacement summary shown in place of `summary` when `hasError`. */
  errorText?: ReactNode
  /** Start open? Defaults to true. */
  defaultOpen?: boolean
  /** Controlled open state — pairs with `onOpenChange`. */
  open?: boolean
  /** Fires when the user toggles the head. */
  onOpenChange?: (open: boolean) => void
  /** When true, applies grid-column: 1 / -1 so the card spans the full row. */
  full?: boolean
  /** Body content rendered when open. */
  children: ReactNode
  /** Root test id. Head uses `{testid}-head`, body uses `{testid}-body`. */
  'data-testid': string
}

/**
 * CollapsibleCard — a head+body card that toggles open/closed. Used for
 * per-reward-type configuration blocks and any "show details on demand"
 * section. Head always shows the title and a compact summary (or error
 * text when `hasError`). The `full` flag promotes the card to
 * `grid-column: 1 / -1` so it spans a 2-column rewards grid.
 */
export const CollapsibleCard: FC<CollapsibleCardProps> = ({
  title,
  summary,
  hasError = false,
  errorText,
  defaultOpen = true,
  open: controlledOpen,
  onOpenChange,
  full = false,
  children,
  'data-testid': testid,
}) => {
  const [uncontrolled, setUncontrolled] = useState(defaultOpen)
  const open = controlledOpen ?? uncontrolled
  const toggle = () => {
    const next = !open
    if (controlledOpen === undefined) setUncontrolled(next)
    onOpenChange?.(next)
  }
  const rootCls = [styles.collapsibleCard]
  if (full) rootCls.push(styles.collapsibleCardFull)
  if (hasError) rootCls.push(styles.collapsibleCardError)
  if (!open) rootCls.push(styles.collapsibleCardCollapsed)
  const displaySummary = hasError && errorText !== undefined ? errorText : summary
  return (
    <div className={rootCls.join(' ')} data-testid={testid}>
      <Button
        variant='ghost'
        size='bare'
        className={styles.collapsibleCardHead}
        onClick={toggle}
        aria-expanded={open}
        data-testid={`${testid}-head`}
      >
        <span className={styles.collapsibleCardName}>{title}</span>
        <span className={styles.collapsibleCardSummary} data-testid={`${testid}-summary`}>
          {displaySummary}
        </span>
        <span className={styles.collapsibleCardChev} aria-hidden='true' />
      </Button>
      <div className={styles.collapsibleCardBody} data-testid={`${testid}-body`}>
        {children}
      </div>
    </div>
  )
}
