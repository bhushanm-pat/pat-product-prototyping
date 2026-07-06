import { type ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import { LabeledInline } from '@/backoffice/retool/shared/ui/composites/LabeledInline/LabeledInline'
import styles from './TriStateFilter.module.css'

/** Tri-state filter value: '' = ignore, 'true' = match yes, 'false' = match no. */
export type TriStateValue = '' | 'true' | 'false'

/** Props for `<TriStateFilter>`. */
export interface TriStateFilterProps {
  /** Inline left-aligned label (e.g. "Active"). Rendered uppercase. */
  label: ReactNode
  /** Currently pressed value. */
  value: TriStateValue
  /** Fired with the newly-selected value. */
  onChange: (next: TriStateValue) => void
  /** Override the All-segment label. Defaults to "All". */
  allLabel?: ReactNode
  /** Override the Yes-segment label. Defaults to "Yes". */
  yesLabel?: ReactNode
  /** Override the No-segment label. Defaults to "No". */
  noLabel?: ReactNode
  /** Disabled — segments become un-clickable. */
  disabled?: boolean
  /** Root testid. Per-segment testids derive `${testid}-{all|yes|no}`. */
  'data-testid': string
}

/** Describes one segment of the all/yes/no tri-state filter pill. */
interface SegmentDescriptor {
  value: TriStateValue
  testidSuffix: 'all' | 'yes' | 'no'
  label: ReactNode
}

/**
 * TriStateFilter — boolean filter with an explicit "all" (ignore) option.
 * Used in list search bars where the only meaningful states are
 * "ignore", "match yes", "match no" (e.g. Active / Test / Hidden /
 * Time-limited). Renders a labeled pill row with three segments; the
 * pressed segment uses a dark fill so the active filter reads at a glance.
 */
export const TriStateFilter = ({
  label,
  value,
  onChange,
  allLabel = 'All',
  yesLabel = 'Yes',
  noLabel = 'No',
  disabled = false,
  'data-testid': testid,
}: TriStateFilterProps): JSX.Element => {
  const segments: readonly SegmentDescriptor[] = [
    { value: '', testidSuffix: 'all', label: allLabel },
    { value: 'true', testidSuffix: 'yes', label: yesLabel },
    { value: 'false', testidSuffix: 'no', label: noLabel },
  ]
  return (
    <LabeledInline label={label} data-testid={testid}>
      {segments.map((seg) => {
        const pressed = seg.value === value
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
            onClick={() => onChange(seg.value)}
          >
            {seg.label}
          </Button>
        )
      })}
    </LabeledInline>
  )
}
