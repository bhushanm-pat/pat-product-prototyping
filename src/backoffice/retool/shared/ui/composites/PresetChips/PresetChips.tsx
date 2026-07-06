import type { FC } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './PresetChips.module.css'

/** One preset option. `value` is opaque; `label` is what the user sees. */
export interface PresetChip<V extends string | number> {
  value: V
  label: string
}

/** Props for the shared <PresetChips> quick-pick row. */
export interface PresetChipsProps<V extends string | number> {
  /** Presets to render, left-to-right. */
  options: readonly PresetChip<V>[]
  /** Currently selected value (chip renders `primary` when it matches). */
  value: V | null | undefined
  /** Called with the chosen preset value. */
  onChange: (next: V) => void
  /** Optional leading label — e.g. "Quick pick". Rendered as muted text. */
  label?: string
  /** Root testid. Chip buttons get `${testid}-${String(value)}`. */
  'data-testid': string
}

/**
 * PresetChips — compact quick-pick row for common-value shortcuts that sit
 * alongside a free-form input (e.g. "24 hours" / "7 days" next to a numeric
 * Expires-after field). Chips render as small ghost Buttons; the active one
 * flips to `secondary` so the user can see what the companion input is
 * currently showing.
 *
 * Generic on the value type so callers can pass either numeric presets
 * (hours, dollar amounts) or string enums ("prod" / "stage"). Passing a
 * `null`/`undefined` `value` means "no preset is active" — useful when the
 * companion input holds a non-preset number.
 */
export const PresetChips = <V extends string | number>({
  options,
  value,
  onChange,
  label,
  'data-testid': testid,
}: PresetChipsProps<V>): ReturnType<FC> => (
  <div className={styles.row} data-testid={testid}>
    {label !== undefined && label.length > 0 && <span className={styles.label}>{label}</span>}
    {options.map((o) => {
      const active = o.value === value
      return (
        <Button
          key={String(o.value)}
          data-testid={`${testid}-${String(o.value)}`}
          variant={active ? 'secondary' : 'ghost'}
          size='sm'
          aria-pressed={active}
          onClick={() => onChange(o.value)}
        >
          {o.label}
        </Button>
      )
    })}
  </div>
)
