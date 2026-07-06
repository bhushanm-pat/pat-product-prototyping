import type { FC, SelectHTMLAttributes } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Select.module.css'

/** A single option in a <Select>. */
export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

/** Props for the shared <Select> primitive. */
export interface SelectProps extends Omit<SelectHTMLAttributes<HTMLSelectElement>, 'className' | 'children'> {
  options: readonly SelectOption[]
  placeholder?: string
  error?: string | null
  /** Apply compact code/id sizing. Font family remains app-global. */
  mono?: boolean
  'data-testid': string
}

/**
 * Select primitive — the one place in the codebase that renders a raw
 * <select>. Options are passed as data so rendering stays predictable.
 */
export const Select: FC<SelectProps> = ({
  options,
  placeholder,
  error,
  mono = false,
  'aria-invalid': ariaInvalid,
  'data-testid': testid,
  ...rest
}) => {
  return (
    <select
      data-testid={testid}
      {...rest}
      className={cx(styles.select, mono && styles.inputMono)}
      aria-invalid={ariaInvalid ?? (error != null && error.length > 0)}
    >
      {placeholder !== undefined && <option value=''>{placeholder}</option>}
      {options.map((opt) => (
        <option key={opt.value} value={opt.value} disabled={opt.disabled === true}>
          {opt.label}
        </option>
      ))}
    </select>
  )
}
