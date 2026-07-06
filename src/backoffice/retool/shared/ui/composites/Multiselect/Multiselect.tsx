import { useCallback, useMemo, useState, type FC } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Input } from '@/backoffice/retool/shared/ui/primitives/Input/Input'
import { Select, type SelectOption } from '@/backoffice/retool/shared/ui/primitives/Select/Select'
import styles from './Multiselect.module.css'

/** Props for <Multiselect>. */
export interface MultiselectProps {
  value: readonly string[]
  onChange: (next: string[]) => void
  /** Choices the user can pick from — already-selected values are filtered out. */
  options: readonly SelectOption[]
  /**
   * Allow the user to add arbitrary tags (values not present in `options`).
   * When `true` a plain text field appears alongside the select.
   */
  allowCustom?: boolean
  /** Placeholder shown on the pick-one dropdown (e.g. "Add tag…"). */
  placeholder?: string
  /** aria-invalid flag — sets the red border treatment. */
  error?: string
  /** Disable all interaction. */
  disabled?: boolean
  /** Test-id prefix: chips use `${testid}-chip-<value>`, dropdown uses `${testid}-picker`. */
  'data-testid': string
}

/**
 * Multiselect — token-input-style picker. Renders current selections as chips
 * with an ✕ remove affordance and lets the user add either from a known
 * catalog (Select dropdown) or as free-form text (when `allowCustom` is true).
 * Intentionally uses the existing Select + Button + Input primitives so no new
 * raw form controls are introduced.
 */
export const Multiselect: FC<MultiselectProps> = ({
  value,
  onChange,
  options,
  allowCustom = false,
  placeholder = 'Add…',
  error,
  disabled = false,
  'data-testid': testid,
}) => {
  const availableOptions = useMemo<SelectOption[]>(
    () => options.filter((o) => !value.includes(o.value)),
    [options, value],
  )

  const addValue = useCallback(
    (next: string) => {
      const trimmed = next.trim()
      if (trimmed.length === 0) return
      if (value.includes(trimmed)) return
      onChange([...value, trimmed])
    },
    [value, onChange],
  )

  const removeValue = useCallback(
    (target: string) => {
      onChange(value.filter((v) => v !== target))
    },
    [value, onChange],
  )

  return (
    <div className={styles.multiselect} data-testid={testid}>
      <ChipRow
        value={value}
        options={options}
        error={error}
        disabled={disabled}
        onRemove={removeValue}
        testid={testid}
      />
      <div className={styles.multiselectAddRow}>
        {availableOptions.length > 0 && (
          <CatalogPicker
            options={availableOptions}
            placeholder={placeholder}
            disabled={disabled}
            onPick={addValue}
            testid={testid}
          />
        )}
        {allowCustom && <CustomAdder disabled={disabled} onAdd={addValue} testid={testid} />}
      </div>
    </div>
  )
}

/** Props for the row of selected-value chips above the picker. */
interface ChipRowProps {
  value: readonly string[]
  options: readonly SelectOption[]
  error?: string
  disabled: boolean
  onRemove: (target: string) => void
  testid: string
}

/** Renders one removable chip per selected value, with empty placeholder. */
const ChipRow: FC<ChipRowProps> = ({ value, options, error, disabled, onRemove, testid }) => (
  <div
    className={styles.multiselectChips}
    data-testid={`${testid}-chips`}
    aria-invalid={error !== undefined && error.length > 0 ? 'true' : 'false'}
  >
    {value.length === 0 && <span className={styles.multiselectEmpty}>Nothing selected</span>}
    {value.map((v) => (
      <span key={v} className={styles.multiselectChip} data-testid={`${testid}-chip-${v}`}>
        {labelFor(v, options)}
        <Button
          variant='ghost'
          size='bare'
          className={styles.multiselectChipRemove}
          data-testid={`${testid}-chip-${v}-remove`}
          disabled={disabled}
          onClick={() => onRemove(v)}
          aria-label={`Remove ${labelFor(v, options)}`}
        >
          ✕
        </Button>
      </span>
    ))}
  </div>
)

/** Props for the catalog dropdown that adds an option to the selection. */
interface CatalogPickerProps {
  options: readonly SelectOption[]
  placeholder: string
  disabled: boolean
  onPick: (v: string) => void
  testid: string
}

/** Renders the dropdown that emits the chosen value and resets itself. */
const CatalogPicker: FC<CatalogPickerProps> = ({ options, placeholder, disabled, onPick, testid }) => {
  const [picker, setPicker] = useState('')
  return (
    <Select
      data-testid={`${testid}-picker`}
      value={picker}
      options={options}
      placeholder={placeholder}
      disabled={disabled}
      onChange={(e) => {
        const next = e.target.value
        if (next.length > 0) {
          onPick(next)
          setPicker('')
        }
      }}
    />
  )
}

/** Props for the free-text input that adds a non-catalog custom value. */
interface CustomAdderProps {
  disabled: boolean
  onAdd: (v: string) => void
  testid: string
}

/** Renders an input + button pair for adding free-text values via Enter. */
const CustomAdder: FC<CustomAdderProps> = ({ disabled, onAdd, testid }) => {
  const [draft, setDraft] = useState('')
  const commit = (): void => {
    onAdd(draft)
    setDraft('')
  }
  return (
    <>
      <Input
        type='text'
        data-testid={`${testid}-custom-input`}
        value={draft}
        placeholder='Custom value'
        disabled={disabled}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && draft.length > 0) {
            e.preventDefault()
            commit()
          }
        }}
      />
      <Button
        data-testid={`${testid}-custom-add`}
        variant='secondary'
        size='sm'
        disabled={disabled || draft.trim().length === 0}
        onClick={commit}
      >
        Add
      </Button>
    </>
  )
}

/** Looks up the catalog label for a value, falling back to the raw value. */
function labelFor(v: string, options: readonly SelectOption[]): string {
  const hit = options.find((o) => o.value === v)
  return hit !== undefined ? hit.label : v
}
