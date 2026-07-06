import { type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './SegmentedControl.module.css'

/** Visual tone applied to a pressed segment. */
export type SegmentedTone = 'neutral' | 'primary' | 'success' | 'danger' | 'warning'

/** One option inside a `<SegmentedControl>`. */
export interface SegmentedOption<V extends string> {
  value: V
  label: ReactNode
  /** Tone applied when this segment is pressed. Defaults to `neutral`. */
  tone?: SegmentedTone
  /** Optional title / aria-label shown on hover + screen-readers. */
  title?: string
}

/** Props for `<SegmentedControl>`. */
export interface SegmentedControlProps<V extends string> {
  /** Options left-to-right. */
  options: readonly SegmentedOption<V>[]
  /** Currently pressed value. */
  value: V
  /** Fired with the newly-selected value. */
  onChange: (next: V) => void
  /** Disabled — segments become un-clickable. */
  disabled?: boolean
  /** Accessible label applied to the group. */
  'aria-label'?: string
  /** Root testid. Per-segment testids derive `${testid}-${value}`. */
  'data-testid': string
}

const TONE_CLASS: Record<SegmentedTone, string> = {
  neutral: styles.segmentNeutral!,
  primary: styles.segmentPrimary!,
  success: styles.segmentSuccess!,
  danger: styles.segmentDanger!,
  warning: styles.segmentWarning!,
}

/**
 * SegmentedControl — 2-to-N labeled toggle used for tri-state pickers
 * (approve/hold/reject), viewport modes, and any mutually-exclusive short
 * option list. Under the hood it's an inline row of `aria-pressed` buttons.
 * Pressed tone is per-option so approve/reject/pending can each carry their
 * own colour. Keyboard: each button is focusable; arrow-keys are *not*
 * wired (browsers already expose buttons one-tab-stop per segment).
 */
export const SegmentedControl = <V extends string>({
  options,
  value,
  onChange,
  disabled = false,
  'aria-label': ariaLabel,
  'data-testid': testid,
}: SegmentedControlProps<V>): JSX.Element => (
  <div className={styles.root} role='group' aria-label={ariaLabel} data-testid={testid}>
    {options.map((opt) => {
      const pressed = opt.value === value
      const tone = opt.tone ?? 'neutral'
      const cls = `${styles.segment} ${TONE_CLASS[tone]}`
      return (
        <Button
          key={opt.value}
          variant='ghost'
          size='bare'
          className={cls}
          aria-pressed={pressed}
          disabled={disabled}
          title={opt.title}
          data-testid={`${testid}-${opt.value}`}
          onClick={() => onChange(opt.value)}
        >
          {opt.label}
        </Button>
      )
    })}
  </div>
)
