import { type FC, type Key, type ReactNode } from 'react'
import type { ListColumn, RowAction, RowCopyAction, SortState } from '@/backoffice/retool/shared/list/types'
import type { RowSelectionConfig } from './SelectionCells'
import { TableFooter } from './TableFooter'
import { HeaderRow, TableBody } from './tableSections'
import { mergeRowActions } from './rowCopyAction'
import { usePinnedActionRows } from './usePinnedActionRows'
import styles from './ListResultsTable.module.css'

/** Props for {@link ListResultsTable}. */
export interface ListResultsTableProps<TRow> {
  columns: readonly ListColumn<TRow>[]
  rows: readonly TRow[]
  rowKey: (row: TRow) => Key
  sort: SortState
  onSortChange: (column: string) => void
  page: number
  pageSize: number
  total: number
  onPageChange: (next: number) => void
  /** Optional whole-row click handler for read-only list rows. */
  onRowClick?: (row: TRow) => void
  /** Optional hook fired when a row action lane is pinned. */
  onRowActionPin?: (row: TRow) => void
  /** Optional per-row action icons rendered in a rightmost column. */
  rowActions?: readonly RowAction<TRow>[]
  /** Optional copy icon built from a row field and host clipboard callback. */
  copyAction?: RowCopyAction<TRow>
  /** Optional first-column row selection and bulk selection. */
  rowSelection?: RowSelectionConfig<TRow>
  loading?: boolean
  emptyMessage?: ReactNode
  'data-testid': string
}

/** ListResultsTable — sortable, paginated table with optional row actions and row selection. */
export const ListResultsTable = <TRow,>({
  columns,
  rows,
  rowKey,
  sort,
  onSortChange,
  page,
  pageSize,
  total,
  onPageChange,
  onRowClick,
  onRowActionPin,
  rowActions,
  copyAction,
  rowSelection,
  loading = false,
  emptyMessage = 'No results',
  'data-testid': testid,
}: ListResultsTableProps<TRow>): ReturnType<FC> => {
  const showEmpty = rows.length === 0 && !loading
  const effectiveRowActions = mergeRowActions(rowActions, copyAction)
  const hasActions = (effectiveRowActions?.length ?? 0) > 0
  const hasSelection = rowSelection !== undefined
  const totalCols = columns.length + (hasActions ? 2 : 0) + (hasSelection ? 1 : 0)
  const visibleRowsKey = rows.map((row) => String(rowKey(row))).join('\u001f')
  const { pinnedActionRowKey, togglePinnedActionRow, handleWrapperClick, handlePageChange } = usePinnedActionRows(
    onPageChange,
    visibleRowsKey,
  )

  return (
    <div className={styles.wrapper} data-testid={testid} onClick={handleWrapperClick}>
      {loading && (
        <div className={styles.loading} data-testid={`${testid}-loading`}>
          Loading…
        </div>
      )}
      <div className={styles.scroll} data-testid={`${testid}-scroll`}>
        <table className={styles.table}>
          <HeaderRow
            columns={columns}
            rows={rows}
            sort={sort}
            onSortChange={onSortChange}
            rowSelection={rowSelection}
            hasActions={hasActions}
            testid={testid}
          />
          <TableBody
            columns={columns}
            rows={rows}
            rowKey={rowKey}
            totalCols={totalCols}
            showEmpty={showEmpty}
            emptyMessage={emptyMessage}
            onRowClick={onRowClick}
            onRowActionPin={onRowActionPin}
            rowActions={effectiveRowActions}
            pinnedActionRowKey={pinnedActionRowKey}
            togglePinnedActionRow={togglePinnedActionRow}
            rowSelection={rowSelection}
            testid={testid}
          />
        </table>
      </div>
      <TableFooter
        page={page}
        pageSize={pageSize}
        total={total}
        rowsLength={rows.length}
        onPageChange={handlePageChange}
        testid={testid}
      />
    </div>
  )
}
