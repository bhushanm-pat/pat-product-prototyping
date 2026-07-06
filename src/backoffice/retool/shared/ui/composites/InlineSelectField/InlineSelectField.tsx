import { type ChangeEvent, type ReactNode } from 'react'
import { Select, type SelectOption } from '@/backoffice/retool/shared/ui/primitives/Select/Select'
import { LabeledInline } from '@/backoffice/retool/shared/ui/composites/LabeledInline/LabeledInline'

/** Props for `<InlineSelectField>`. */
export interface InlineSelectFieldProps {
  /** Inline left-aligned label. Rendered uppercase. */
  label: ReactNode
  /** Currently selected option value. */
  value: string
  /** Fires when the user picks a new option. */
  onChange: (event: ChangeEvent<HTMLSelectElement>) => void
  /** Options shown in the dropdown. */
  options: readonly SelectOption[]
  /** Optional placeholder rendered as a leading empty option. */
  placeholder?: string
  /** Disabled — select becomes un-clickable and greyed out. */
  disabled?: boolean
  /** Accessible label override for non-string visual labels. */
  'aria-label'?: string
  /** Root testid. The `<select>` element gets the same testid. */
  'data-testid': string
}

/**
 * InlineSelectField — pill-chrome label-in-front select. Mirrors
 * `InlineInputField` for dropdown filters where the user picks one of N
 * fixed options (e.g. a status filter). For boolean tri-state filters
 * use `<TriStateFilter>` instead.
 */
export const InlineSelectField = ({
  label,
  value,
  onChange,
  options,
  placeholder,
  disabled = false,
  'aria-label': ariaLabel,
  'data-testid': testid,
}: InlineSelectFieldProps): JSX.Element => (
  <LabeledInline label={label} data-testid={`${testid}-wrapper`}>
    <Select
      data-testid={testid}
      value={value}
      onChange={onChange}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
    />
  </LabeledInline>
)
