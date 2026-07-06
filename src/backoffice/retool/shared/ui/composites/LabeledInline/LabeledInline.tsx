import { type ReactNode, useId } from 'react'
import styles from './LabeledInline.module.css'

/** Props for `<LabeledInline>`. */
export interface LabeledInlineProps {
  /** Inline left-aligned label (e.g. "Active", "Search"). Rendered uppercase. */
  label: ReactNode
  /** Body content — inputs / selects / button segments fill the remaining
   *  space. Inner border / radius / background are flattened by the wrapper
   *  CSS so the pill chrome reads as a single surface. */
  children: ReactNode
  /** Root testid. */
  'data-testid': string
}

/**
 * LabeledInline — shared pill chrome with a left-aligned uppercase label and
 * a flush body slot. Feeds the inline filter family
 * (`InlineInputField`, `InlineSelectField`, `TagsLogicField`,
 * `TriStateFilter`) one consistent visual surface so feature lists never
 * reinvent the label-in-front pattern.
 */
export const LabeledInline = ({ label, children, 'data-testid': testid }: LabeledInlineProps): JSX.Element => {
  const labelId = useId()
  return (
    <div className={styles.root} role='group' aria-labelledby={labelId} data-testid={testid}>
      <span id={labelId} className={styles.label} data-testid={`${testid}-label`}>
        {label}
      </span>
      <span className={styles.body}>{children}</span>
    </div>
  )
}
