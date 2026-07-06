import type { ReactNode } from 'react'

/** Sort direction across every list. */
export type SortDir = 'asc' | 'desc'

/**
 * Active sort. `column = ''` means "no active sort — fall back to the SQL's
 * default ORDER BY" (typically `modified_at DESC`). Empty string instead of
 * `null` because retool-ccl's manifest scanner rejects `null` literals
 * inside `initialValue` (a NullKeyword is not a valid build-time literal),
 * and the SQL whitelist already treats `''` as "no match" via NULLIF.
 */
export interface SortState {
  column: string
  dir: SortDir
}

/**
 * Column descriptor consumed by `<ListResultsTable>`.
 *
 *   - `key` — stable id; doubles as the data-testid suffix and the
 *     default field name `resolveCell` looks up on the row when no
 *     explicit `render` is supplied. Use the SQL row's actual column
 *     name (often snake_case for timestamps).
 *   - `sortKey` — value sent to `onSortChange` when the header is
 *     clicked. Falls back to `key` when omitted. Use this when the
 *     SQL sort whitelist names the column differently from the data
 *     field, e.g. `key: 'modified_at'` but `sortKey: 'modifiedAt'`.
 *   - `header` — what renders in the `<th>`.
 *   - `render` — receives the row and returns the cell body. Defaults
 *     to `String(row[key as keyof TRow])` when omitted.
 *   - `sortable` — when `true`, the header becomes a button that calls
 *     `onSortChange(sortKey ?? key)`. Default `false`.
 *   - `width` — CSS width for the column (e.g. `'120px'`, `'1fr'`).
 *   - `align` — text alignment.
 */
export interface ListColumn<TRow> {
  key: string
  sortKey?: string
  header: ReactNode
  render?: (row: TRow) => ReactNode
  sortable?: boolean
  width?: string
  align?: 'left' | 'right' | 'center'
}

/**
 * Action descriptor rendered as an icon button in the sticky right-side
 * overlay of a `<ListResultsTable>` row. The convention is one action per row
 * (an Edit pencil) for editable list pages; the prop accepts an array so
 * future list pages can add a Duplicate / Archive / etc. cluster without an
 * API change.
 *
 * Click handlers on each action stop propagation, so attaching `onRowClick`
 * AND `rowActions` is safe — the action never doubles as a row click.
 *
 *   - `key` — stable id used in the testid (`{tableTestid}-row-actions-{rowKey}-{key}`).
 *   - `icon` — visual content (typically an inline SVG).
 *   - `ariaLabel` — accessible label since the button has no visible text.
 *   - `onClick` — callback receiving the source row.
 */
export interface RowAction<TRow> {
  key: string
  icon: ReactNode
  ariaLabel: string
  onClick: (row: TRow) => void
}

/**
 * Declarative copy action for `<ListResultsTable>`. The table resolves
 * `field` from the clicked row, stringifies it, and passes it to `onCopy`.
 * The actual clipboard write stays with the caller (usually Retool host
 * `utils.copyToClipboard` via `useRetoolCopyBridge`).
 */
export interface RowCopyAction<TRow> {
  field: keyof TRow
  ariaLabel: string
  onCopy: (value: string, row: TRow) => void
  key?: string
}

/** Page indices are zero-based. `total` is total matching rows server-side. */
export interface PageState {
  page: number
  pageSize: number
  total: number
}
