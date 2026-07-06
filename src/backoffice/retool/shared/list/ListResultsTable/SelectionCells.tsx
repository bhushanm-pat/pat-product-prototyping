import { type FC, type Key, type MouseEvent } from 'react'
import { Checkbox, cx } from '@/backoffice/retool/shared/ui'
import styles from './ListResultsTable.module.css'

/** Row-selection settings consumed by `ListResultsTable`. */
export interface RowSelectionConfig<TRow> {
  selectedKeys: ReadonlySet<Key>
  allSelected: boolean
  onToggleRow: (row: TRow) => void
  onToggleAll: () => void
  disabled?: boolean
  isRowDisabled?: (row: TRow) => boolean
  getRowSelectionKey?: (row: TRow) => Key
  getRowAriaLabel?: (row: TRow) => string
  selectAllAriaLabel?: string
}

/** Props for the leftmost selection-column header cell. */
interface SelectionHeaderProps<TRow> {
  rows: readonly TRow[]
  selection: RowSelectionConfig<TRow>
  testid: string
}

/** Leftmost header checkbox for toggling all visible rows. */
export function SelectionHeader<TRow>({ rows, selection, testid }: SelectionHeaderProps<TRow>): ReturnType<FC> {
  return (
    <th
      className={cx(styles.th, styles.selectionHeader)}
      scope='col'
      aria-label='Selection'
      data-testid={`${testid}-header-selection`}
    >
      <Checkbox
        data-testid={`${testid}-select-all`}
        checked={selection.allSelected}
        disabled={selection.disabled === true || rows.length === 0}
        onChange={selection.onToggleAll}
        aria-label={selection.selectAllAriaLabel ?? 'Select all rows'}
        label=''
      />
    </th>
  )
}

/** Props for one row-selection cell. */
interface SelectionCellProps<TRow> {
  row: TRow
  selected: boolean
  selection: RowSelectionConfig<TRow>
  rowKey: Key
  testid: string
}

/** Leftmost row checkbox; clicks never bubble into whole-row click handlers. */
export function SelectionCell<TRow>({
  row,
  selected,
  selection,
  rowKey,
  testid,
}: SelectionCellProps<TRow>): ReturnType<FC> {
  const disabled = selection.disabled === true || selection.isRowDisabled?.(row) === true
  return (
    <td className={cx(styles.td, styles.selectionCell)}>
      <Checkbox
        data-testid={`${testid}-row-${String(rowKey)}-select`}
        checked={selected}
        disabled={disabled}
        onClick={(event: MouseEvent<HTMLInputElement>) => event.stopPropagation()}
        onChange={() => selection.onToggleRow(row)}
        aria-label={selection.getRowAriaLabel?.(row) ?? `Select row ${String(rowKey)}`}
        label=''
      />
    </td>
  )
}
