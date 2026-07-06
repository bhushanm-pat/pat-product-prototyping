import type {
  StyleSeriesPrizeTableColumn,
  StyleSeriesPrizeTableRow,
} from '@/app/components/style-series/styleSeriesDialogModel'

interface StyleSeriesPrizeTableProps {
  columns: readonly StyleSeriesPrizeTableColumn[]
  rows: readonly StyleSeriesPrizeTableRow[]
  testId?: string
}

/**
 * Shared disclosure table for stage and ladder prize rows.
 */
export function StyleSeriesPrizeTable({ columns, rows, testId }: StyleSeriesPrizeTableProps) {
  return (
    <table data-testid={testId}>
      <thead>
        <tr>
          {columns.map((column) => (
            <th key={column.key} scope='col'>
              {column.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.id}>
            {columns.map((column) => (
              <td key={column.key}>{row.cells[column.key] ?? '—'}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
