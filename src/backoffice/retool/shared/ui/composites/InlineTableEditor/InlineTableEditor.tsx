import type { FC, ReactNode } from 'react'
import { Button } from '@/backoffice/retool/shared/ui/primitives/Button/Button'
import styles from './InlineTableEditor.module.css'

/** One column in the inline table. */
export interface InlineTableColumn<T> {
  /** Stable key — used as the React key for the header cell. */
  key: string
  /** Header label shown in the head row. */
  header: ReactNode
  /** Optional CSS width for the column header (e.g. '6rem'). */
  colWidth?: string
  /** Renders the cell contents for this column + row. */
  render: (row: T, rowIndex: number, onPatch: (patch: Partial<T>) => void) => ReactNode
}

/** Props for the <InlineTableEditor> primitive. */
export interface InlineTableEditorProps<T> {
  columns: readonly InlineTableColumn<T>[]
  rows: readonly T[]
  onPatch: (index: number, patch: Partial<T>) => void
  onAdd?: () => void
  onRemove?: (index: number) => void
  max?: number
  addLabel?: string
  emptyLabel?: string
  title?: ReactNode
  hint?: ReactNode
  numbered?: boolean
  /** Derive a stable React key per row. Defaults to an id pulled from `row.id`
   *  when present, falling back to the row index. */
  rowKey?: (row: T, index: number) => string | number
  'data-testid': string
}

/**
 * InlineTableEditor — generic compact table of inline-editable rows. Cells
 * render borderless inputs/selects that gain a border on hover/focus; the
 * Remove icon sits at the row tail; the Add button lives under the table
 * header and respects a configurable `max`. Used for Free Spin fallbacks
 * and any "list of short records" editor that's cleaner than N cards.
 */
export function InlineTableEditor<T>(props: InlineTableEditorProps<T>): ReturnType<FC> {
  const {
    columns,
    rows,
    onPatch,
    onAdd,
    onRemove,
    max,
    addLabel = 'Add row',
    emptyLabel = 'No rows yet.',
    title,
    hint,
    numbered = true,
    rowKey,
    'data-testid': testid,
  } = props
  const canAdd = max === undefined || rows.length < max
  return (
    <div data-testid={testid}>
      <TableHeaderRow
        title={title}
        hint={hint}
        max={max}
        count={rows.length}
        addLabel={addLabel}
        canAdd={canAdd}
        onAdd={onAdd}
        testid={testid}
      />
      <table className={styles.inlineTable}>
        <TableHead columns={columns} numbered={numbered} hasRemove={onRemove !== undefined} />
        <TableBody
          columns={columns}
          rows={rows}
          numbered={numbered}
          onPatch={onPatch}
          onRemove={onRemove}
          emptyLabel={emptyLabel}
          rowKey={rowKey}
          testid={testid}
        />
      </table>
    </div>
  )
}

/** Props for the title/hint/count row above an inline editable table. */
interface TableHeaderRowProps {
  title: ReactNode
  hint: ReactNode
  max: number | undefined
  count: number
  addLabel: string
  canAdd: boolean
  onAdd: (() => void) | undefined
  testid: string
}

/** Renders the table title, count, hint, and Add button when configured. */
const TableHeaderRow: FC<TableHeaderRowProps> = ({ title, hint, max, count, addLabel, canAdd, onAdd, testid }) => {
  if (title === undefined && hint === undefined && onAdd === undefined) {
    return null
  }
  return (
    <div className={styles.inlineTableHeader}>
      <div className={styles.inlineTableHeaderLeft}>
        {title !== undefined && <span className={styles.inlineTableTitle}>{title}</span>}
        {max !== undefined && (
          <span className={styles.inlineTableCount}>
            ({count}/{max})
          </span>
        )}
        {hint !== undefined && <span className={styles.inlineTableHint}>{hint}</span>}
      </div>
      {onAdd !== undefined && (
        <Button variant='secondary' size='xs' onClick={onAdd} disabled={!canAdd} data-testid={`${testid}-add`}>
          + {addLabel}
        </Button>
      )}
    </div>
  )
}

/** Props for the `<thead>` row generated from column descriptors. */
interface TableHeadProps<T> {
  columns: readonly InlineTableColumn<T>[]
  numbered: boolean
  hasRemove: boolean
}

/** Renders the table head row with optional index and remove columns. */
function TableHead<T>({ columns, numbered, hasRemove }: TableHeadProps<T>): ReturnType<FC> {
  return (
    <thead>
      <tr>
        {numbered && <th style={{ width: 32 }}>#</th>}
        {columns.map((c) => (
          <th key={c.key} style={c.colWidth !== undefined ? { width: c.colWidth } : undefined}>
            {c.header}
          </th>
        ))}
        {hasRemove && <th style={{ width: 32 }} />}
      </tr>
    </thead>
  )
}

/** Props for the `<tbody>` containing rows or the empty-state placeholder. */
interface TableBodyProps<T> {
  columns: readonly InlineTableColumn<T>[]
  rows: readonly T[]
  numbered: boolean
  onPatch: (index: number, patch: Partial<T>) => void
  onRemove: ((index: number) => void) | undefined
  emptyLabel: string
  rowKey: ((row: T, index: number) => string | number) | undefined
  testid: string
}

/** Renders one row per item or a single empty-state cell when rows is empty. */
function TableBody<T>({
  columns,
  rows,
  numbered,
  onPatch,
  onRemove,
  emptyLabel,
  rowKey,
  testid,
}: TableBodyProps<T>): ReturnType<FC> {
  if (rows.length === 0) {
    const totalCols = columns.length + (numbered ? 1 : 0) + (onRemove !== undefined ? 1 : 0)
    return (
      <tbody>
        <tr>
          <td className={styles.inlineTableEmpty} colSpan={totalCols} data-testid={`${testid}-empty`}>
            {emptyLabel}
          </td>
        </tr>
      </tbody>
    )
  }
  return (
    <tbody>
      {rows.map((row, i) => (
        <TableRow<T>
          key={rowKey !== undefined ? rowKey(row, i) : i}
          row={row}
          index={i}
          columns={columns}
          numbered={numbered}
          onPatch={onPatch}
          onRemove={onRemove}
          testid={testid}
        />
      ))}
    </tbody>
  )
}

/** Props for one editable row of the inline table. */
interface TableRowProps<T> {
  row: T
  index: number
  columns: readonly InlineTableColumn<T>[]
  numbered: boolean
  onPatch: (index: number, patch: Partial<T>) => void
  onRemove: ((index: number) => void) | undefined
  testid: string
}

/** Renders one row's index, configured cells, and optional remove button. */
function TableRow<T>({ row, index, columns, numbered, onPatch, onRemove, testid }: TableRowProps<T>): ReturnType<FC> {
  return (
    <tr data-testid={`${testid}-row-${index}`}>
      {numbered && <td className={styles.inlineTableIdx}>{index + 1}</td>}
      {columns.map((c) => (
        <td key={c.key} data-testid={`${testid}-cell-${index}-${c.key}`}>
          {c.render(row, index, (patch) => onPatch(index, patch))}
        </td>
      ))}
      {onRemove !== undefined && (
        <td className={styles.inlineTableAct}>
          <Button
            variant='ghost'
            size='icon'
            onClick={() => onRemove(index)}
            aria-label='Remove row'
            data-testid={`${testid}-row-${index}-remove`}
          >
            ✕
          </Button>
        </td>
      )}
    </tr>
  )
}
