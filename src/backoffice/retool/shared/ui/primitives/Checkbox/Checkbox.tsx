import type { FC, InputHTMLAttributes, ReactNode } from 'react'
import styles from './Checkbox.module.css'

/** Props for the shared <Checkbox> primitive. */
export interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  label: ReactNode
  'data-testid': string
}

/**
 * Checkbox primitive — the one place in the codebase that renders a raw
 * <input type="checkbox"> paired with its label.
 */
export const Checkbox: FC<CheckboxProps> = ({ label, id, ...rest }) => {
  const inputId = id ?? `cb-${rest['data-testid']}`
  return (
    <div className={styles.checkboxField}>
      <input
        {...rest}
        data-testid={rest['data-testid']}
        id={inputId}
        type='checkbox'
        className={styles.checkboxInput}
      />
      <label htmlFor={inputId} className={styles.label}>
        {label}
      </label>
    </div>
  )
}
