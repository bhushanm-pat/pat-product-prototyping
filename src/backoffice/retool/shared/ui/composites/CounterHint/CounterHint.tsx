import type { FC, ReactNode } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './CounterHint.module.css'

/** Props for the shared <CounterHint> hint row. */
export interface CounterHintProps {
  /** Current character count (or any measure being budgeted). */
  length: number
  /** Hard maximum the counter is scored against. */
  max: number
  /**
   * Threshold at which the counter flips into a warning tone. Defaults to
   * `Math.ceil(max * 0.85)` so the user sees the "approaching limit" signal
   * with ~15% headroom left.
   */
  warnAt?: number
  /** Left-aligned helper copy — normally the field description. */
  helper?: ReactNode
  /** Testid for the counter span (where the `N / MAX` lives). Required. */
  'data-testid': string
}

/**
 * CounterHint — paired helper text + live `N / MAX` counter used inside
 * `<Field hint={…}>` on every editor that budgets a string-length field.
 * Keeps the typographic scale and warn-tone threshold consistent across the
 * custom-component library.
 */
export const CounterHint: FC<CounterHintProps> = ({ length, max, warnAt, helper, 'data-testid': testid }) => {
  const threshold = warnAt ?? Math.ceil(max * 0.85)
  const warn = length >= threshold
  return (
    <span className={styles.row}>
      {helper !== undefined && <span className={styles.helper}>{helper}</span>}
      <span
        className={cx(styles.counter, warn && styles.counterWarn)}
        data-testid={testid}
        role='status'
        aria-live='polite'
        aria-atomic='true'
        aria-label={`${String(length)} of ${String(max)} used`}
      >
        {String(length)} / {String(max)}
      </span>
    </span>
  )
}
