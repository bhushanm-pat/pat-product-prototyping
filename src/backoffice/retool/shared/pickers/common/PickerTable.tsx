import { type ReactElement } from 'react'
import { Button, cx } from '@/backoffice/retool/shared/ui'
import styles from './Picker.module.css'
import { highlight } from './helpers'
import type { ColumnDef, SortDir } from './types'

/** Props for the generic sortable / highlight-aware picker table. */
export interface PickerTableProps<TOption extends { code: string }, TCol extends string> {
  rows: readonly TOption[]
  columns: readonly ColumnDef<TOption, TCol>[]
  query: string
  sortBy: TCol
  sortDir: SortDir
  isLoading: boolean
  /** When true, disables the `+` add buttons and shows a tooltip. */
  atCapacity?: boolean
  onSort: (column: TCol, dir: SortDir) => void
  onAdd: (code: string) => void
  testId: string
  /** Per-row aria-label for the `+` action. Defaults to `Add ${row.code}`. */
  getAddLabel?: (row: TOption) => string
}

const CAPACITY_LABEL = 'Selection limit reached — remove a selection to add another.'

/**
 * Sortable / highlight-aware table. Columns are declarative
 * `ColumnDef<TOption, TCol>[]` — each cell falls back to a highlighted string
 * of `row[col.key]` when `col.render` is undefined. The last column is a
 * stable `+` action cell.
 */
export function PickerTable<TOption extends { code: string }, TCol extends string>(
  props: PickerTableProps<TOption, TCol>,
): ReactElement {
  const {
    rows,
    columns,
    query,
    sortBy,
    sortDir,
    isLoading,
    atCapacity = false,
    onSort,
    onAdd,
    testId,
    getAddLabel,
  } = props
  return (
    <table className={styles.table} data-testid={`${testId}-table`}>
      <colgroup>
        {columns.map((col) => (
          <col key={`col-${col.key}`} className={col.className ?? ''} />
        ))}
        <col className={styles.colActions} />
      </colgroup>
      <thead>
        <tr>
          {columns.map((col) => (
            <th key={col.key}>
              {renderHeader({
                column: col,
                active: sortBy === col.key,
                dir: sortDir,
                onSort,
                testId,
              })}
            </th>
          ))}
          <th aria-label='Actions' />
        </tr>
      </thead>
      <tbody>
        {isLoading && rows.length === 0 ? (
          renderSkeletonRows(columns.length + 1)
        ) : (
          <>
            {rows.map((row) =>
              renderBodyRow<TOption, TCol>({
                row,
                columns,
                query,
                atCapacity,
                onAdd,
                testId,
                getAddLabel,
              }),
            )}
          </>
        )}
      </tbody>
    </table>
  )
}

/** Arguments for rendering a single sortable header cell. */
interface HeaderArgs<TOption, TCol extends string> {
  column: ColumnDef<TOption, TCol>
  active: boolean
  dir: SortDir
  onSort: (column: TCol, dir: SortDir) => void
  testId: string
}

/** Render a sortable column header with a caret reflecting the active sort. */
function renderHeader<TOption, TCol extends string>(args: HeaderArgs<TOption, TCol>): ReactElement {
  const { column, active, dir, onSort, testId } = args
  const nextDir: SortDir = active && dir === 'asc' ? 'desc' : 'asc'
  const caret = active ? (dir === 'asc' ? '▲' : '▼') : '↕'
  return (
    <Button
      data-testid={`${testId}-sort-${column.key}`}
      variant='ghost'
      size='sm'
      onClick={() => onSort(column.key, nextDir)}
      aria-sort={active ? (dir === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      <span>{column.label}</span>
      <span className={cx(styles.sortCaret, !active && styles.sortCaretInactive)} aria-hidden='true'>
        {caret}
      </span>
    </Button>
  )
}

/** Arguments for rendering one available row plus its + add button. */
interface BodyRowArgs<TOption extends { code: string }, TCol extends string> {
  row: TOption
  columns: readonly ColumnDef<TOption, TCol>[]
  query: string
  atCapacity: boolean
  onAdd: (code: string) => void
  testId: string
  getAddLabel: ((row: TOption) => string) | undefined
}

/** Render a single available row with cells per column and an add action. */
function renderBodyRow<TOption extends { code: string }, TCol extends string>(
  args: BodyRowArgs<TOption, TCol>,
): ReactElement {
  const { row, columns, query, atCapacity, onAdd, testId, getAddLabel } = args
  const addLabel = atCapacity ? CAPACITY_LABEL : (getAddLabel?.(row) ?? `Add ${row.code}`)
  return (
    <tr key={row.code} data-testid={`${testId}-row-${row.code}`}>
      {columns.map((col) => (
        <td key={`${row.code}-${col.key}`} className={col.className ?? ''}>
          {renderCell<TOption, TCol>(col, row, query)}
        </td>
      ))}
      <td className={styles.cellActions}>
        <Button
          data-testid={`${testId}-add-${row.code}`}
          variant='ghost'
          size='sm'
          aria-label={addLabel}
          title={addLabel}
          disabled={atCapacity}
          onClick={() => onAdd(row.code)}
        >
          +
        </Button>
      </td>
    </tr>
  )
}

/** Render one body cell using a column's `render` override or a Highlighted string. */
function renderCell<TOption, TCol extends string>(
  col: ColumnDef<TOption, TCol>,
  row: TOption,
  query: string,
): ReactElement {
  if (col.render !== undefined) return <>{col.render(row, query)}</>
  const raw = row !== null && typeof row === 'object' ? Reflect.get(row, col.key) : undefined
  const text = typeof raw === 'string' ? raw : String(raw ?? '')
  return <Highlighted text={text} q={query} />
}

/** Props for the highlighted-text node used in cells and bespoke renderers. */
interface HighlightedProps {
  text: string
  q: string
}

/**
 * Text node that wraps matched substrings of `q` in a `<mark>`. Exposed so
 * column renderers can reuse the same highlight style for bespoke cells.
 */
export function Highlighted({ text, q }: HighlightedProps): ReactElement {
  return (
    <>
      {highlight(text, q).map((seg, i) =>
        seg.match ? (
          <mark key={`${String(i)}-m`} className={styles.mark} data-testid='highlight'>
            {seg.text}
          </mark>
        ) : (
          <span key={`${String(i)}-t`}>{seg.text}</span>
        ),
      )}
    </>
  )
}

/** Render placeholder skeleton rows shown while the available query is loading. */
function renderSkeletonRows(columnCount: number): ReactElement {
  return (
    <>
      {Array.from({ length: 6 }).map((_, rowIdx) => (
        <tr key={`sk-${String(rowIdx)}`} className={styles.skeletonRow}>
          {Array.from({ length: columnCount }).map((_, colIdx) => (
            <td key={`sk-${String(rowIdx)}-${String(colIdx)}`}>
              {colIdx < columnCount - 1 ? (
                <span
                  className={cx(
                    styles.skeletonCell,
                    colIdx % 2 === 0 ? styles.skeletonCellMid : styles.skeletonCellNarrow,
                  )}
                  aria-hidden='true'
                />
              ) : null}
            </td>
          ))}
        </tr>
      ))}
    </>
  )
}
