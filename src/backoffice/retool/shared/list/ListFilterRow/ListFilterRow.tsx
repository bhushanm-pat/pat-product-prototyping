import type { FC, ReactNode } from 'react'
import styles from './ListFilterRow.module.css'

/** Props for the {@link ListFilterRow} primitive. */
export interface ListFilterRowProps {
  /** Filter controls — `InlineInputField` / `InlineSelectField` /
   *  `TriStateFilter` / `TagsLogicField`. They flex-wrap inside the row,
   *  with `:has(input|select|textarea)` children expanding to fill the row
   *  while content-sized pills (TriStateFilter, TagsLogicField) stay
   *  natural-width. */
  children: ReactNode
  /** Optional testid on the row wrapper. */
  'data-testid'?: string
}

/**
 * ListFilterRow — one horizontal row of filter controls inside a
 * `<ListSearchBar>`. Use one row per logical group so consumers can
 * split filters into stacked rows (e.g. keyword filters on top, tag
 * filters underneath). Each row wraps its own children when narrow;
 * sibling rows stack vertically.
 */
export const ListFilterRow: FC<ListFilterRowProps> = ({ children, 'data-testid': testid }) => (
  <div className={styles.row} data-testid={testid}>
    {children}
  </div>
)
