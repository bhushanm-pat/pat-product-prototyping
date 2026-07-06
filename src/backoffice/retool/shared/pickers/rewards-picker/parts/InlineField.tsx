import type { FC, ReactNode } from 'react'
import styles from '@/backoffice/retool/shared/pickers/rewards-picker/RewardPicker.module.css'

/** Props for the compact inline field used inside reward accordion bodies. */
export interface InlineFieldProps {
  label: string
  hint?: string
  error?: string | null
  children: ReactNode
}

/**
 * Compact label/input/hint stack for dense reward forms — smaller than the
 * shared `Field` primitive and renders the error row only when an error is
 * present (no reserved empty space).
 */
export const InlineField: FC<InlineFieldProps> = ({ label, hint, error, children }) => (
  <div className={styles.inlineField}>
    <span className={styles.inlineLabel}>{label}</span>
    {children}
    {error != null && error.length > 0 ? (
      <span className={styles.inlineError}>{error}</span>
    ) : hint !== undefined && hint.length > 0 ? (
      <span className={styles.inlineHint}>{hint}</span>
    ) : null}
  </div>
)
