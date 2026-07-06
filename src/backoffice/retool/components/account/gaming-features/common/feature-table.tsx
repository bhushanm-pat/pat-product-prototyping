import type { FC } from 'react'
import { Text } from '@/backoffice/retool/shared/ui'
import { displayValue } from './helpers'
import type { FeatureRow } from './types'
import styles from './account-gaming-features.module.css'

/** Props for dense AccountFeatures tables, mirroring prod Retool table rows. */
export interface FeatureTableProps {
  testId: string
  rows: readonly FeatureRow[]
  columns: readonly string[]
  emptyText: string
  rowTestIdPrefix?: string
  rowAction?: (row: FeatureRow) => JSX.Element
}

/** FeatureTable renders prod-shaped SQL rows with optional row-level actions. */
export const FeatureTable: FC<FeatureTableProps> = ({
  testId,
  rows,
  columns,
  emptyText,
  rowTestIdPrefix,
  rowAction,
}) => {
  const rowPrefix = rowTestIdPrefix ?? testId.replace(/-table$/, '-row')

  return (
    <div className={styles.tableWrap} data-testid={testId}>
      {rows.length === 0 ? (
        <div className={styles.empty}>
          <Text size='sm' tone='muted' data-testid={`${testId}-empty`}>
            {emptyText}
          </Text>
        </div>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column}>{column}</th>
              ))}
              {rowAction !== undefined && <th>Actions</th>}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const rowKey = displayValue(row.id ?? row.code ?? index)
              return (
                <tr key={rowKey} data-row-key={rowKey} data-testid={`${rowPrefix}-${index}`}>
                  {columns.map((column) => (
                    <td key={column} className={column.toLowerCase().includes('code') ? styles.code : undefined}>
                      {displayValue(row[column])}
                    </td>
                  ))}
                  {rowAction !== undefined && (
                    <td className={styles.rowActionCell}>
                      <div className={styles.rowAction}>{rowAction(row)}</div>
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      )}
    </div>
  )
}
