import { type FC, type Key, type KeyboardEvent, type MouseEvent, type ReactNode, useCallback } from 'react'
import { Button, cx } from '@/backoffice/retool/shared/ui'
import type { ListColumn, RowAction, SortState } from '@/backoffice/retool/shared/list/types'
import { SelectionCell, SelectionHeader, type RowSelectionConfig } from './SelectionCells'
import styles from './ListResultsTable.module.css'

/** Resolve a cell's rendered value from a column descriptor. */
function resolveCell<TRow>(column: ListColumn<TRow>, row: TRow): ReactNode {
  if (column.render !== undefined) return column.render(row)
  const value = row !== null && typeof row === 'object' ? Reflect.get(row, column.key) : undefined
  if (value === null || value === undefined) return ''
  return String(value)
}

const TH_ALIGN: Record<NonNullable<ListColumn<unknown>['align']>, string> = {
  left: '',
  right: styles.thAlignRight,
  center: styles.thAlignCenter,
}

const TD_ALIGN: Record<NonNullable<ListColumn<unknown>['align']>, string> = {
  left: '',
  right: styles.tdAlignRight,
  center: styles.tdAlignCenter,
}

/** Compose a header-cell class name from base and alignment styles. */
function thClass(align: ListColumn<unknown>['align']): string {
  const base = styles.th
  if (align === undefined) return base
  const extra = TH_ALIGN[align]
  return extra.length === 0 ? base : `${base} ${extra}`
}

/** Compose a body-cell class name from base and alignment styles. */
function tdClass(align: ListColumn<unknown>['align']): string {
  const base = styles.td
  if (align === undefined) return base
  const extra = TD_ALIGN[align]
  return extra.length === 0 ? base : `${base} ${extra}`
}

/** Pick the visible sort glyph for a header button. */
function sortIndicator(active: boolean, dir: SortState['dir']): string {
  if (!active) return '↕'
  return dir === 'asc' ? '↑' : '↓'
}

/** Props for one sortable or static table header cell. */
interface HeaderCellProps<TRow> {
  column: ListColumn<TRow>
  sort: SortState
  onSortChange: (column: string) => void
  testid: string
}

/** Render one header cell, with a sort button when enabled. */
function HeaderCell<TRow>({ column, sort, onSortChange, testid }: HeaderCellProps<TRow>): ReturnType<FC> {
  const widthStyle = column.width !== undefined ? { width: column.width } : undefined
  if (column.sortable !== true) {
    return (
      <th
        className={thClass(column.align)}
        style={widthStyle}
        scope='col'
        data-testid={`${testid}-header-${column.key}`}
      >
        {column.header}
      </th>
    )
  }
  const sortKey = column.sortKey ?? column.key
  const isActive = sort.column === sortKey
  const ariaSort = isActive ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'
  return (
    <th
      className={thClass(column.align)}
      style={widthStyle}
      scope='col'
      aria-sort={ariaSort}
      data-testid={`${testid}-header-${column.key}`}
    >
      <Button
        variant='ghost'
        size='bare'
        className={styles.sortButton}
        onClick={() => onSortChange(sortKey)}
        data-testid={`${testid}-sort-${column.key}`}
        aria-label={`Sort by ${column.key}`}
      >
        <span className={styles.sortLabel}>{column.header}</span>
        <span
          className={isActive ? `${styles.sortIndicator} ${styles.sortIndicatorActive}` : styles.sortIndicator}
          aria-hidden='true'
        >
          {sortIndicator(isActive, sort.dir)}
        </span>
      </Button>
    </th>
  )
}

/** Props for the rightmost row-actions cell. */
interface ActionsCellProps<TRow> {
  row: TRow
  rowKey: Key
  actions: readonly RowAction<TRow>[]
  pinned: boolean
  testid: string
}

/** Render row action buttons and stop propagation into row clicks. */
function ActionsCell<TRow>({ row, rowKey, actions, pinned, testid }: ActionsCellProps<TRow>): ReturnType<FC> {
  // Stop click propagation at the cell so clicks that land on the td
  // (e.g. between buttons, or while the actionsRow's CSS transition is
  // mid-fade) don't bubble to the tr's onClick — which would toggle the
  // pin OFF and create a click/unpin/click cycle Playwright can't escape.
  const swallowCellClick = (e: MouseEvent<HTMLTableCellElement>): void => {
    e.stopPropagation()
  }
  return (
    <td
      className={cx(styles.td, styles.actionsCell)}
      data-testid={`${testid}-row-actions-cell-${String(rowKey)}`}
      onClick={swallowCellClick}
    >
      <span className={styles.actionsRow}>
        {actions.map((a) => (
          <Button
            key={a.key}
            variant='ghost'
            size='icon'
            aria-label={a.ariaLabel}
            data-testid={`${testid}-row-actions-${String(rowKey)}-${a.key}`}
            tabIndex={pinned ? 0 : -1}
            onClick={(e: MouseEvent<HTMLButtonElement>) => {
              e.stopPropagation()
              a.onClick(row)
            }}
          >
            {a.icon}
          </Button>
        ))}
      </span>
    </td>
  )
}

/** Render the stretch column that keeps row hover/click active in empty space. */
const ActionHitAreaHeader: FC<{ testid: string }> = ({ testid }) => (
  <th
    className={cx(styles.th, styles.actionHitAreaHeader)}
    scope='col'
    aria-hidden='true'
    data-testid={`${testid}-header-action-hit-area`}
  />
)

/** Render the per-row stretch cell paired with the sticky row-actions lane. */
const ActionHitAreaCell: FC<{ rowKey: Key; testid: string }> = ({ rowKey, testid }) => (
  <td
    className={cx(styles.td, styles.actionHitAreaCell)}
    aria-hidden='true'
    data-testid={`${testid}-row-action-hit-area-${String(rowKey)}`}
  />
)

/** Props for one rendered table body row. */
interface BodyRowProps<TRow> {
  row: TRow
  rowKey: Key
  columns: readonly ListColumn<TRow>[]
  onRowClick?: (row: TRow) => void
  onRowActionPin?: (row: TRow) => void
  actions?: readonly RowAction<TRow>[]
  pinned: boolean
  onActionRowToggle: (rowKey: string) => void
  rowSelection?: RowSelectionConfig<TRow>
  testid: string
}

/** Build row click + keyboard handlers for an interactive body row. */
function useBodyRowHandlers<TRow>(
  row: TRow,
  rowKeyString: string,
  hasActions: boolean,
  clickable: boolean,
  onRowClick?: (row: TRow) => void,
  onRowActionPin?: (row: TRow) => void,
  onActionRowToggle?: (rowKey: string) => void,
): {
  handleClick: (() => void) | undefined
  handleKey: ((e: KeyboardEvent<HTMLTableRowElement>) => void) | undefined
} {
  const handleClick = useCallback((): void => {
    if (hasActions) {
      onRowActionPin?.(row)
      onActionRowToggle?.(rowKeyString)
      return
    }
    onRowClick?.(row)
  }, [hasActions, onActionRowToggle, onRowActionPin, onRowClick, row, rowKeyString])
  const handleKey = useCallback(
    (event: KeyboardEvent<HTMLTableRowElement>): void => {
      if (!clickable || event.target !== event.currentTarget) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        handleClick()
      }
    },
    [clickable, handleClick],
  )
  return {
    handleClick: clickable ? handleClick : undefined,
    handleKey: clickable ? handleKey : undefined,
  }
}

/** Render one table row with cells, optional selection, and actions. */
function BodyRow<TRow>({
  row,
  rowKey,
  columns,
  onRowClick,
  onRowActionPin,
  actions,
  pinned,
  onActionRowToggle,
  rowSelection,
  testid,
}: BodyRowProps<TRow>): ReturnType<FC> {
  const hasActions = actions !== undefined && actions.length > 0
  const clickable = onRowClick !== undefined || hasActions
  const rowKeyString = String(rowKey)
  const { handleClick, handleKey } = useBodyRowHandlers(
    row,
    rowKeyString,
    hasActions,
    clickable,
    onRowClick,
    onRowActionPin,
    onActionRowToggle,
  )
  const cls = `${styles.row}${clickable ? ` ${styles.rowClickable}` : ''}${pinned ? ` ${styles.rowPinned}` : ''}`
  const selectionKey = rowSelection?.getRowSelectionKey?.(row) ?? rowKey
  const selected = rowSelection !== undefined && rowSelection.selectedKeys.has(selectionKey)
  return (
    <tr
      className={cls}
      data-row-key={rowKeyString}
      data-testid={`${testid}-row-${rowKeyString}`}
      data-actions-pinned={hasActions ? pinned : undefined}
      aria-expanded={hasActions ? pinned : undefined}
      aria-selected={rowSelection !== undefined ? selected : undefined}
      tabIndex={clickable ? 0 : undefined}
      onClick={handleClick}
      onKeyDown={handleKey}
    >
      {rowSelection !== undefined && (
        <SelectionCell row={row} selected={selected} selection={rowSelection} rowKey={rowKey} testid={testid} />
      )}
      {columns.map((col) => (
        <td key={col.key} className={tdClass(col.align)} data-testid={`${testid}-cell-${col.key}-${String(rowKey)}`}>
          {resolveCell(col, row)}
        </td>
      ))}
      {hasActions && <ActionHitAreaCell rowKey={rowKey} testid={testid} />}
      {hasActions && <ActionsCell row={row} rowKey={rowKey} actions={actions} pinned={pinned} testid={testid} />}
    </tr>
  )
}

/** Props for the actions-column header cell. */
interface ActionsHeaderProps {
  testid: string
}

/** Render the empty header paired with the row-actions column. */
const ActionsHeader: FC<ActionsHeaderProps> = ({ testid }) => (
  <th
    className={cx(styles.th, styles.actionsHeader)}
    scope='col'
    aria-label='Actions'
    data-testid={`${testid}-header-actions`}
  >
    <span className={styles.srOnly}>Actions</span>
  </th>
)

/** Props for the table header row. */
export interface HeaderRowProps<TRow> {
  columns: readonly ListColumn<TRow>[]
  rows: readonly TRow[]
  sort: SortState
  onSortChange: (column: string) => void
  rowSelection?: RowSelectionConfig<TRow>
  hasActions: boolean
  testid: string
}

/** Render table headers, including optional selection and actions columns. */
export function HeaderRow<TRow>({
  columns,
  rows,
  sort,
  onSortChange,
  rowSelection,
  hasActions,
  testid,
}: HeaderRowProps<TRow>): ReturnType<FC> {
  return (
    <thead className={styles.thead}>
      <tr>
        {rowSelection !== undefined && <SelectionHeader rows={rows} selection={rowSelection} testid={testid} />}
        {columns.map((col) => (
          <HeaderCell key={col.key} column={col} sort={sort} onSortChange={onSortChange} testid={testid} />
        ))}
        {hasActions && <ActionHitAreaHeader testid={testid} />}
        {hasActions && <ActionsHeader testid={testid} />}
      </tr>
    </thead>
  )
}

/** Props for the table body rows. */
export interface TableBodyProps<TRow> {
  columns: readonly ListColumn<TRow>[]
  rows: readonly TRow[]
  rowKey: (row: TRow) => Key
  totalCols: number
  showEmpty: boolean
  emptyMessage: ReactNode
  onRowClick?: (row: TRow) => void
  onRowActionPin?: (row: TRow) => void
  rowActions?: readonly RowAction<TRow>[]
  pinnedActionRowKey: string | null
  togglePinnedActionRow: (nextRowKey: string) => void
  rowSelection?: RowSelectionConfig<TRow>
  testid: string
}

/** Render empty state plus data rows for the list table body. */
export function TableBody<TRow>({
  columns,
  rows,
  rowKey,
  totalCols,
  showEmpty,
  emptyMessage,
  onRowClick,
  onRowActionPin,
  rowActions,
  pinnedActionRowKey,
  togglePinnedActionRow,
  rowSelection,
  testid,
}: TableBodyProps<TRow>): ReturnType<FC> {
  return (
    <tbody>
      {showEmpty && (
        <tr>
          <td colSpan={totalCols} className={styles.empty} data-testid={`${testid}-empty`}>
            {emptyMessage}
          </td>
        </tr>
      )}
      {rows.map((row) => (
        <BodyRow
          key={rowKey(row)}
          row={row}
          rowKey={rowKey(row)}
          columns={columns}
          onRowClick={onRowClick}
          onRowActionPin={onRowActionPin}
          actions={rowActions}
          pinned={pinnedActionRowKey === String(rowKey(row))}
          onActionRowToggle={togglePinnedActionRow}
          rowSelection={rowSelection}
          testid={testid}
        />
      ))}
    </tbody>
  )
}
