import { type ChangeEvent, type ReactNode } from 'react'
import { Input, type InputProps } from '@/backoffice/retool/shared/ui/primitives/Input/Input'
import { LabeledInline } from '@/backoffice/retool/shared/ui/composites/LabeledInline/LabeledInline'

/** Props for `<InlineInputField>`. */
export interface InlineInputFieldProps {
  /** Inline left-aligned label (e.g. "Search"). Rendered uppercase. */
  label: ReactNode
  /** Current input value. */
  value: string
  /** Fires on every keystroke / paste. */
  onChange: (event: ChangeEvent<HTMLInputElement>) => void
  /** Optional placeholder shown inside the input. */
  placeholder?: string
  /** Input type — defaults to "text". */
  type?: InputProps['type']
  /** HTML5 `pattern` regex forwarded to the underlying `<input>`.
   *  Use to mirror prod retool's TextInput.pattern / customValidation
   *  on numeric / restricted-charset filter fields. */
  pattern?: InputProps['pattern']
  /** HTML5 `inputmode` hint forwarded to the underlying `<input>`.
   *  Use `'numeric'` on digit-only filter inputs to surface the
   *  numeric keyboard on mobile. */
  inputMode?: InputProps['inputMode']
  /** Disabled — input becomes read-only and greyed out. */
  disabled?: boolean
  /** Render the input in the mono font. */
  mono?: InputProps['mono']
  /** Error text forwarded to the underlying input state. */
  error?: string | null
  /** Accessible label override for non-string visual labels. */
  'aria-label'?: string
  /** Root testid. The `<input>` element gets the same testid so existing
   *  test queries (`userEvent.type`) keep working without indirection. */
  'data-testid': string
}

/**
 * InlineInputField — pill-chrome label-in-front input. Drops the
 * vertical `<Field>` stack used by older list filter forms in favour of
 * the inline label format introduced with `TriStateFilter`. Use for
 * keyword search, IDs, and any free-text or date filter where prod
 * does not need an explicit "all" option.
 */
export const InlineInputField = ({
  label,
  value,
  onChange,
  placeholder,
  type,
  pattern,
  inputMode,
  disabled = false,
  mono,
  error,
  'aria-label': ariaLabel,
  'data-testid': testid,
}: InlineInputFieldProps): JSX.Element => (
  <LabeledInline label={label} data-testid={`${testid}-wrapper`}>
    <Input
      data-testid={testid}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      type={type}
      pattern={pattern}
      inputMode={inputMode}
      disabled={disabled}
      mono={mono}
      error={error}
      aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
    />
  </LabeledInline>
)
