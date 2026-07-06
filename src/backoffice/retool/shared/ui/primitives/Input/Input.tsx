import type { FC, InputHTMLAttributes, ReactNode } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Input.module.css'

/** Props for the shared <Input> primitive. Text-like inputs only. */
export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'className'> {
  type?:
    'text' | 'number' | 'email' | 'url' | 'search' | 'tel' | 'password' | 'color' | 'date' | 'time' | 'datetime-local'
  error?: string | null
  /** Apply compact code/id sizing. Font family remains app-global. */
  mono?: boolean
  /** Short trailing string rendered inside the input edge (e.g. "GC", "%"). */
  suffix?: ReactNode
  /** Optional composite-level override class appended to the primitive's
   *  own classes (used by composites that embed an Input and need extra
   *  layout/visual tweaks). Leave undefined in feature code. */
  className?: string
  /** HTML5 `pattern` regex (without delimiters) for client-side input
   *  validation. Mirrors prod retool's `TextInput.pattern` /
   *  `customValidation` regex. The regex string is forwarded verbatim
   *  to the underlying `<input>`; consumers are responsible for
   *  escaping JS-string-literal vs JSX-attribute-literal correctly. */
  pattern?: string
  /** HTML5 `inputmode` hint that controls which on-screen keyboard
   *  mobile browsers render. Mirrors prod retool's
   *  `TextInput.inputMode`. Use `'numeric'` for digit-only fields like
   *  account / template ids, `'decimal'` for monetary amounts. */
  inputMode?: 'none' | 'text' | 'tel' | 'url' | 'email' | 'numeric' | 'decimal' | 'search'
  'data-testid': string
}

/**
 * Input primitive — the one place in the codebase that renders a raw <input>
 * for text-like controls. Pairs with <Field> for label + error rendering.
 * Supports a `mono` compact sizing switch and a passive `suffix` slot.
 */
export const Input: FC<InputProps> = ({
  type = 'text',
  error,
  mono = false,
  suffix,
  className,
  'aria-invalid': ariaInvalid,
  'data-testid': testid,
  ...rest
}) => {
  const hasSuffix = suffix !== undefined && suffix !== null
  const cls = cx(styles.input, mono && styles.inputMono, hasSuffix && styles.inputHasSuffix, className)
  const inputEl = (
    <input
      data-testid={testid}
      {...rest}
      type={type}
      className={cls}
      aria-invalid={ariaInvalid ?? (error != null && error.length > 0)}
    />
  )
  if (!hasSuffix) return inputEl
  return (
    <span className={styles.inputWrap}>
      {inputEl}
      <span className={styles.inputSuffix} aria-hidden='true'>
        {suffix}
      </span>
    </span>
  )
}
