import type { ReactNode } from 'react'
import { Field } from '@/backoffice/retool/shared/ui/primitives/Field/Field'
import { Input, type InputProps } from '@/backoffice/retool/shared/ui/primitives/Input/Input'

/** Props for the shared `<NullableInputField>` composite. */
export interface NullableInputFieldProps {
  /** Visible field label. */
  label: ReactNode
  /** Backing value — `null` renders as an empty string in the input. */
  value: string | null
  /**
   * Called with `null` for blank input and the typed string otherwise.
   * Replaces the
   * `e.target.value.length === 0 ? null : e.target.value` boilerplate.
   */
  onChange: (next: string | null) => void
  /** Optional placeholder. */
  placeholder?: string
  /** Optional inline hint shown under the input. */
  hint?: ReactNode
  /** Optional error message; `null`/`undefined` keeps the slot empty. */
  error?: string | null
  /** Right-aligned label slot — char counts, units, etc. */
  trailing?: ReactNode
  /**
   * Test selector. The wrapping `<Field>` uses this id; the inner
   * `<Input>` receives `${data-testid}-input`.
   */
  'data-testid': string
  /** Field slug — derives `field-error-{slug}` / `field-hint-{slug}` ids. */
  slug?: string
  /** Input HTML type. */
  type?: InputProps['type']
  /** inputMode hint passed through to the native input. */
  inputMode?: InputProps['inputMode']
  /** Disable pointer + keyboard interaction. */
  disabled?: boolean
  /** Render the input as read-only (still focusable). */
  readOnly?: boolean
  /** Mono-font display (codes, ids, hashes). */
  mono?: boolean
  /** Input.suffix passthrough — right-inset label like `GC`, `%`. */
  suffix?: ReactNode
  /** Native input maxLength cap. */
  maxLength?: number
  /** autoComplete passthrough. */
  autoComplete?: string
}

/**
 * NullableInputField — the canonical Field + Input pairing for editor
 * fields backed by `string | null` state. Handles the empty-string ↔ null
 * mapping in one place so call sites can write
 * `onChange={(title) => onChange({ title })}` rather than the
 * 12-line `e.target.value.length === 0 ? null : e.target.value` block.
 */
export function NullableInputField({
  label,
  value,
  onChange,
  placeholder,
  hint,
  error,
  trailing,
  'data-testid': testid,
  slug,
  type = 'text',
  inputMode,
  disabled,
  readOnly,
  mono,
  suffix,
  maxLength,
  autoComplete,
}: NullableInputFieldProps): JSX.Element {
  const inputId = `${testid}-input`
  return (
    <Field label={label} htmlFor={inputId} hint={hint} error={error ?? null} trailing={trailing} slug={slug}>
      <Input
        id={inputId}
        data-testid={inputId}
        type={type}
        value={value ?? ''}
        onChange={(e) => onChange(e.target.value.length === 0 ? null : e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        disabled={disabled}
        readOnly={readOnly}
        mono={mono}
        suffix={suffix}
        maxLength={maxLength}
        autoComplete={autoComplete}
      />
    </Field>
  )
}
