import React, { useState, useMemo } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/backoffice/theme'

type TableRow = Record<string, React.ReactNode>
type TableSortValue = string | number | boolean | Date | null | undefined

/** Column configuration matching Retool Column component */
export interface ColumnConfig {
  key: string
  label: string
  /** Whether column is sortable - defaults to true for all columns */
  sortable?: boolean
  /** Optional typed sort value. Prefer this when cells render formatted React nodes. */
  sortAccessor?: (row: TableRow) => TableSortValue
  alignment?: 'left' | 'center' | 'right'
}

interface TableProps {
  /** Column definitions with sorting and alignment */
  columns: ColumnConfig[]
  /** Raw data rows (array of objects keyed by column.key) */
  data: TableRow[]
  /** Number of rows per page (default: 10 per Retool templatePageSize) */
  pageSize?: number
  /** Search term to filter data */
  searchTerm?: string
  /** Searchable keys in data */
  searchKeys?: string[]
  /** Callback when refresh is clicked */
  onRefresh?: () => void
  className?: string
  getRowClassName?: (row: TableRow, rowIndex: number) => string | undefined
  showFooter?: boolean
}

type SortDirection = 'asc' | 'desc' | null

const COLLATOR = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' })

interface TableSortIconProps {
  active: boolean
  direction: SortDirection
  sortable: boolean
}

const TableSortIcon: React.FC<TableSortIconProps> = ({ active, direction, sortable }) => {
  if (!sortable) return null

  if (!active) {
    return <ChevronsUpDown size={14} className='text-bo-text-muted opacity-50' />
  }
  if (direction === 'asc') {
    return <ChevronUp size={14} className='text-bo-primary' />
  }
  return <ChevronDown size={14} className='text-bo-primary' />
}

/** Helper to safely convert a React.ReactNode to a searchable string */
const nodeToString = (node: React.ReactNode): string => {
  if (node === null || node === undefined) return ''
  if (typeof node === 'string' || typeof node === 'number' || typeof node === 'boolean') {
    return String(node)
  }
  // For React elements, try to extract text content
  if (React.isValidElement(node) && typeof node.props === 'object' && node.props != null) {
    const props = node.props as { children?: React.ReactNode }
    if (props.children !== undefined) {
      return nodeToString(props.children)
    }
  }
  return ''
}

function getSortValue(row: TableRow, column: ColumnConfig): TableSortValue {
  return column.sortAccessor ? column.sortAccessor(row) : nodeToString(row[column.key])
}

function compareSortValues(aValue: TableSortValue, bValue: TableSortValue, direction: Exclude<SortDirection, null>) {
  if (aValue === null || aValue === undefined) return direction === 'asc' ? 1 : -1
  if (bValue === null || bValue === undefined) return direction === 'asc' ? -1 : 1

  const aComparable = aValue instanceof Date ? aValue.getTime() : aValue
  const bComparable = bValue instanceof Date ? bValue.getTime() : bValue

  if (typeof aComparable === 'number' && typeof bComparable === 'number') {
    return direction === 'asc' ? aComparable - bComparable : bComparable - aComparable
  }

  const result = COLLATOR.compare(String(aComparable), String(bComparable))
  return direction === 'asc' ? result : -result
}

/**
 * Renders the Table mock UI surface.
 *
 * @returns JSX for the mock mobile casino experience.
 */
export const Table: React.FC<TableProps> = ({
  columns,
  data,
  pageSize = 10,
  searchTerm = '',
  searchKeys = [],
  onRefresh,
  className = '',
  getRowClassName,
  showFooter = true,
}) => {
  const [sortColumn, setSortColumn] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>(null)
  const [currentPage, setCurrentPage] = useState(1)

  // Filter data based on search term
  const filteredData = useMemo(() => {
    if (!searchTerm.trim()) return data

    const lowerSearch = searchTerm.toLowerCase()
    return data.filter((row) => {
      const keysToSearch = searchKeys.length > 0 ? searchKeys : columns.map((c) => c.key)
      return keysToSearch.some((key) => {
        const value = row[key]
        if (value === null || value === undefined) return false
        return nodeToString(value).toLowerCase().includes(lowerSearch)
      })
    })
  }, [data, searchTerm, searchKeys, columns])

  // Sort data
  const sortedData = useMemo(() => {
    if (!sortColumn || !sortDirection) return filteredData
    const sortConfig = columns.find((column) => column.key === sortColumn)
    if (!sortConfig) return filteredData

    return [...filteredData].sort((a, b) => {
      return compareSortValues(getSortValue(a, sortConfig), getSortValue(b, sortConfig), sortDirection)
    })
  }, [columns, filteredData, sortColumn, sortDirection])

  // Paginate data
  const totalPages = Math.ceil(sortedData.length / pageSize)
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return sortedData.slice(start, start + pageSize)
  }, [sortedData, currentPage, pageSize])

  // Reset to page 1 when search changes
  React.useEffect(() => {
    setCurrentPage(1)
  }, [searchTerm])

  const handleSort = (columnKey: string) => {
    const column = columns.find((c) => c.key === columnKey)
    // Default sortable to true if not explicitly set to false
    const isSortable = column?.sortable !== false

    if (!isSortable) return

    if (sortColumn !== columnKey) {
      setSortColumn(columnKey)
      setSortDirection('asc')
    } else if (sortDirection === 'asc') {
      setSortDirection('desc')
    } else if (sortDirection === 'desc') {
      setSortColumn(null)
      setSortDirection(null)
    }
  }

  return (
    <div
      className={cn(
        'flex flex-col border border-bo-border-default rounded-md bg-white shadow-sm overflow-hidden',
        className,
      )}
    >
      <div className='overflow-x-auto'>
        <table className='w-full text-sm text-left'>
          <thead className='bg-bo-gray-50 border-b border-bo-border-default text-bo-text-secondary font-medium'>
            <tr>
              {columns.map((column) => {
                const isSortable = column.sortable !== false
                const ariaSort =
                  sortColumn === column.key && sortDirection
                    ? sortDirection === 'asc'
                      ? 'ascending'
                      : 'descending'
                    : 'none'
                return (
                  <th
                    data-testid='table-sort'
                    key={column.key}
                    scope='col'
                    aria-sort={isSortable ? ariaSort : undefined}
                    className={cn(
                      'px-4 py-3 whitespace-nowrap select-none',
                      isSortable && 'cursor-pointer hover:bg-bo-gray-100 transition-colors',
                      column.alignment === 'center' && 'text-center',
                      column.alignment === 'right' && 'text-right',
                    )}
                    onClick={() => {
                      handleSort(column.key)
                    }}
                  >
                    <div
                      className={cn(
                        'flex items-center gap-1',
                        column.alignment === 'center' && 'justify-center',
                        column.alignment === 'right' && 'justify-end',
                      )}
                    >
                      <span>{column.label}</span>
                      <TableSortIcon
                        active={sortColumn === column.key}
                        direction={sortDirection}
                        sortable={isSortable}
                      />
                    </div>
                  </th>
                )
              })}
            </tr>
          </thead>
          <tbody className='divide-y divide-bo-border-default'>
            {paginatedData.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className='px-4 py-8 text-center text-bo-text-muted'>
                  No rows found
                </td>
              </tr>
            ) : (
              paginatedData.map((row, rowIndex) => (
                <tr
                  key={row.id != null ? `row-${String(row.id as string | number)}` : `row-${String(rowIndex)}`}
                  className={cn(
                    'hover:bg-bo-gray-50/50 transition-colors',
                    rowIndex % 2 === 1 && 'bg-bo-gray-50/30',
                    getRowClassName?.(row, rowIndex),
                  )}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={cn(
                        'px-4 py-3 text-bo-text-primary',
                        column.alignment === 'center' && 'text-center',
                        column.alignment === 'right' && 'text-right',
                      )}
                    >
                      {row[column.key]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Footer */}
      {showFooter && (
        <div className='flex items-center justify-between px-4 py-3 border-t border-bo-border-default bg-white'>
          <div className='text-xs text-bo-text-secondary'>
            {filteredData.length > 0 ? (
              <>
                Showing {String((currentPage - 1) * pageSize + 1)}-
                {String(Math.min(currentPage * pageSize, filteredData.length))} of {String(filteredData.length)}
                {searchTerm && ` (filtered from ${String(data.length)})`}
              </>
            ) : (
              'No results'
            )}
          </div>

          <div className='flex items-center gap-4'>
            {onRefresh && (
              <button
                data-testid='table-refresh'
                type='button'
                onClick={onRefresh}
                className='flex items-center gap-1.5 text-xs font-medium text-bo-text-secondary hover:text-bo-text-primary transition-colors'
                title='Refresh'
              >
                <RefreshCw size={14} />
                <span>Refresh</span>
              </button>
            )}

            {totalPages > 1 && (
              <div className='flex items-center gap-2'>
                <button
                  data-testid='table-current-page'
                  type='button'
                  onClick={() => {
                    setCurrentPage((p) => Math.max(1, p - 1))
                  }}
                  disabled={currentPage === 1}
                  className='p-1 rounded hover:bg-bo-gray-100 disabled:opacity-50 disabled:pointer-events-none text-bo-text-secondary transition-colors'
                  title='Previous page'
                >
                  <ChevronLeft size={16} />
                </button>

                <span className='text-xs text-bo-text-secondary font-medium'>
                  Page {String(currentPage)} of {String(totalPages)}
                </span>

                <button
                  data-testid='table-current-page-2'
                  type='button'
                  onClick={() => {
                    setCurrentPage((p) => Math.min(totalPages, p + 1))
                  }}
                  disabled={currentPage === totalPages}
                  className='p-1 rounded hover:bg-bo-gray-100 disabled:opacity-50 disabled:pointer-events-none text-bo-text-secondary transition-colors'
                  title='Next page'
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
