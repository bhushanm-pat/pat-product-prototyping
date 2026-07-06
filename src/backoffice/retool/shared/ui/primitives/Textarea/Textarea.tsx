import type { FC, TextareaHTMLAttributes } from 'react'
import { cx } from '@/backoffice/retool/shared/ui/cx'
import styles from './Textarea.module.css'

/** Props for the shared <Textarea> primitive. */
export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'className'> {
  error?: string | null
  /** Apply compact code/id sizing. Font family remains app-global. */
  mono?: boolean
  /** Optional composite-level override class appended to the primitive's
   *  own classes (used by composites like JsonEditorField that need
   *  layout/visual tweaks). Leave undefined in feature code. */
  className?: string
  'data-testid': string
}

/**
 * Textarea primitive — the one place in the codebase that renders a raw
 * <textarea>. Pairs with <Field> for label + error rendering.
 */
export const Textarea: FC<TextareaProps> = ({
  error,
  mono = false,
  className,
  'aria-invalid': ariaInvalid,
  'data-testid': testid,
  ...rest
}) => {
  return (
    <textarea
      data-testid={testid}
      {...rest}
      className={cx(styles.textarea, mono && styles.inputMono, className)}
      aria-invalid={ariaInvalid ?? (error != null && error.length > 0)}
    />
  )
}
