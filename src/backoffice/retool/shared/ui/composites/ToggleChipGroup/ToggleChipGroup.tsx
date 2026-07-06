import type { FC, ReactNode } from 'react'
import { ToggleChip } from '@/backoffice/retool/shared/ui/composites/ToggleChip/ToggleChip'
import styles from './ToggleChipGroup.module.css'

/** Single option rendered as a toggle chip. */
export interface ToggleChipOption {
  /** Stable value written into the group state. */
  key: string
  /** Visible label. */
  label: ReactNode
  /** Disable this one option only. */
  disabled?: boolean
}

/** Props for the <ToggleChipGroup> primitive. */
export interface ToggleChipGroupProps {
  /** Chip options in display order. */
  options: readonly ToggleChipOption[]
  /** Selected keys — a chip is on when its key is in this list. */
  value: readonly string[]
  /** Called with the next selection (full key array). */
  onChange: (next: readonly string[]) => void
  /** Explanation text shown under the row. Renders as 11px ink-3. */
  help?: ReactNode
  /** Disable the whole group. */
  disabled?: boolean
  /** Hide leading dots on every chip. */
  hideDots?: boolean
  /** Root test id — chips inherit `{testid}-{key}`. */
  'data-testid': string
}

/**
 * ToggleChipGroup — horizontal row of on/off chips that reads/writes a
 * string-array selection. The canonical shape for "pick one or more" inputs
 * across the library (reward types, feature flags, per-placement visibility).
 */
export const ToggleChipGroup: FC<ToggleChipGroupProps> = ({
  options,
  value,
  onChange,
  help,
  disabled = false,
  hideDots = false,
  'data-testid': testid,
}) => {
  const toggle = (key: string, next: boolean) => {
    const has = value.includes(key)
    if (next && !has) onChange([...value, key])
    else if (!next && has) onChange(value.filter((k) => k !== key))
  }
  return (
    <div className={styles.toggleChipGroup} data-testid={testid}>
      <div className={styles.toggleChipRow} role='group'>
        {options.map((opt) => (
          <ToggleChip
            key={opt.key}
            pressed={value.includes(opt.key)}
            onChange={(next) => toggle(opt.key, next)}
            disabled={disabled || opt.disabled === true}
            hideDot={hideDots}
            data-testid={`${testid}-${opt.key}`}
          >
            {opt.label}
          </ToggleChip>
        ))}
      </div>
      {help !== undefined && help !== null && <span className={styles.toggleChipHelp}>{help}</span>}
    </div>
  )
}
