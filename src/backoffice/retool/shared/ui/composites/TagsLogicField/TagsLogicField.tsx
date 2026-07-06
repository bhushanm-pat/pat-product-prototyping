import { type ChangeEvent, type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { Input } from '@/backoffice/retool/shared/ui/primitives/Input/Input'
import { LabeledInline } from '@/backoffice/retool/shared/ui/composites/LabeledInline/LabeledInline'
import styles from './TagsLogicField.module.css'

/** Logic value: '' means OR (any), 'true' means AND (all). Mirrors prod's
 *  list query convention where the boolean parameter `*_and` is `true`
 *  for AND and `false` (sent as empty string) for OR. */
export type TagsLogicValue = '' | 'true'

/** Props for `<TagsLogicField>`. */
export interface TagsLogicFieldProps {
  /** Inline left-aligned label (e.g. "Include", "Exclude"). Uppercase. */
  label: ReactNode
  /** Comma-separated tag list. */
  csvValue: string
  /** Fires on every keystroke / paste of the tag CSV input. */
  onCsvChange: (event: ChangeEvent<HTMLInputElement>) => void
  /** AND / OR toggle value — '' = OR, 'true' = AND. */
  logicValue: TagsLogicValue
  /** Fires with the newly-pressed AND/OR value. */
  onLogicChange: (next: TagsLogicValue) => void
  /** Override the AND-segment label. Defaults to "AND". */
  andLabel?: ReactNode
  /** Override the OR-segment label. Defaults to "OR". */
  orLabel?: ReactNode
  /** Optional placeholder shown inside the tag input. */
  placeholder?: string
  /** Disabled — toggle and input become un-interactable. */
  disabled?: boolean
  /** Accessible label override for the CSV tag input when `label` is not text. */
  'aria-label'?: string
  /** Root testid. Sub-testids derive `${testid}-{and|or|input}`. */
  'data-testid': string
}

/** Describes one segment of the AND/OR toggle (value, testid, label). */
interface ToggleSegmentDescriptor {
  value: TagsLogicValue
  testidSuffix: 'and' | 'or'
  label: ReactNode
}

/**
 * TagsLogicField — combined AND/OR toggle + comma-separated tag input
 * sharing one labeled pill. Replaces the per-list pair of
 * `<Field label="Include logic"><Select…/></Field>` plus
 * `<Field label="Include tags (CSV)"><Input…/></Field>`. The two values
 * stay independent at the data layer (`tagsCsv` + `tagsAnd` /
 * `excludeTagsCsv` + `excludeAnd` in prod's list filters); only the
 * presentation is unified.
 */
export const TagsLogicField = ({
  label,
  csvValue,
  onCsvChange,
  logicValue,
  onLogicChange,
  andLabel = 'AND',
  orLabel = 'OR',
  placeholder,
  disabled = false,
  'aria-label': ariaLabel,
  'data-testid': testid,
}: TagsLogicFieldProps): JSX.Element => {
  const segments: readonly ToggleSegmentDescriptor[] = [
    { value: 'true', testidSuffix: 'and', label: andLabel },
    { value: '', testidSuffix: 'or', label: orLabel },
  ]
  return (
    <LabeledInline label={label} data-testid={testid}>
      {segments.map((seg) => {
        const pressed = seg.value === logicValue
        const cls = pressed ? `${styles.segment} ${styles.segmentPressed}` : styles.segment
        return (
          <Button
            key={seg.testidSuffix}
            variant='ghost'
            size='bare'
            className={cls}
            aria-pressed={pressed}
            disabled={disabled}
            data-testid={`${testid}-${seg.testidSuffix}`}
            onClick={() => onLogicChange(seg.value)}
          >
            {seg.label}
          </Button>
        )
      })}
      <Input
        data-testid={`${testid}-input`}
        value={csvValue}
        onChange={onCsvChange}
        placeholder={placeholder}
        disabled={disabled}
        aria-label={ariaLabel ?? (typeof label === 'string' ? label : undefined)}
      />
    </LabeledInline>
  )
}
