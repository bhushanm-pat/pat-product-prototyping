/**
 * StatusTable Component
 *
 * Reusable table component for displaying status information
 * with consistent styling across the demo UI.
 */

import React from 'react'
import { Icon } from '../Icon'
import { IconButton } from '../IconButton'
import { slugify } from '@/demo-ui/lib/slugify'

export interface StatusTableColumn {
  key: string
  label: string
  align?: 'left' | 'right'
}

export interface StatusTableRow {
  id: string | number
  ariaLabel?: string
  cells: Record<string, React.ReactNode>
  isSelected?: boolean
  onClick?: () => void
  onRemove?: () => void
  removeLabel?: string
  removeTestId?: string
}

interface StatusTableProps {
  columns: StatusTableColumn[]
  rows: StatusTableRow[]
  showRemove?: boolean
}

function handleInteractiveRowKeyDown(event: React.KeyboardEvent<HTMLTableRowElement>, onClick?: () => void): void {
  if (!onClick) return
  if (event.key !== 'Enter' && event.key !== ' ') return

  event.preventDefault()
  onClick()
}

/**
 * A consistent table component for status displays.
 * All text is text-xs with uniform styling.
 */
export const StatusTable: React.FC<StatusTableProps> = ({ columns, rows, showRemove = false }) => {
  const allColumns = showRemove ? [...columns, { key: '_remove', label: '', align: 'right' as const }] : columns

  return (
    <table className='w-full text-xs'>
      <thead>
        <tr className='text-text-tertiary uppercase tracking-wider'>
          {allColumns.map((col) => (
            <th key={col.key} className={`pb-2 font-medium ${col.align === 'right' ? 'text-right' : 'text-left'}`}>
              {col.label}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, index) => (
          <tr
            data-testid='status-table-tr'
            key={`${String(row.id)}-${String(index)}`}
            aria-label={row.ariaLabel}
            onClick={row.onClick}
            onKeyDown={(event) => {
              handleInteractiveRowKeyDown(event, row.onClick)
            }}
            tabIndex={row.onClick ? 0 : undefined}
            aria-current={row.isSelected ? 'true' : undefined}
            aria-selected={row.isSelected ? true : undefined}
            data-selected={row.isSelected ? 'true' : undefined}
            className={`transition-colors outline-none ${
              row.onClick
                ? 'cursor-pointer hover:bg-[var(--bg-hover)] focus-visible:bg-[var(--bg-hover)] focus-visible:ring-1 focus-visible:ring-accent/40 focus-visible:ring-inset'
                : ''
            } ${row.isSelected ? 'bg-accent/10 text-accent' : ''}`}
          >
            {columns.map((col) => (
              <td key={col.key} className={`py-1 ${col.align === 'right' ? 'text-right' : ''}`}>
                {row.cells[col.key]}
              </td>
            ))}
            {showRemove ? (
              <td className='py-1 text-right'>
                {row.onRemove ? (
                  <IconButton
                    ariaLabel={row.removeLabel ?? (row.isSelected ? 'Remove selected item' : 'Remove item')}
                    className='h-6 w-6 text-text-muted hover:text-text-danger hover:bg-bg-danger'
                    data-testid={row.removeTestId ?? `status-table-remove-${slugify(row.id, 'row')}`}
                    onClick={(e) => {
                      e.stopPropagation()
                      row.onRemove?.()
                    }}
                    onKeyDown={(e) => {
                      e.stopPropagation()
                    }}
                  >
                    <Icon name='cross' size={12} />
                  </IconButton>
                ) : null}
              </td>
            ) : null}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * Simple key-value row for status displays.
 */
interface StatusRowProps {
  label: string
  value: React.ReactNode
}

/**
 * Renders the Status Row mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const StatusRow: React.FC<StatusRowProps> = ({ label, value }) => (
  <div className='flex items-center justify-between text-xs'>
    <span className='text-text-tertiary'>{label}</span>
    <span>{value}</span>
  </div>
)
