import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Table, type ColumnConfig } from '@/backoffice/components/ui/Table'

function getBodyRowNames(): string[] {
  return screen
    .getAllByRole('row')
    .slice(1)
    .map((row) => within(row).getAllByRole('cell')[0]?.textContent ?? '')
}

describe('Table', () => {
  it('sorts formatted React cells by typed accessor values', () => {
    const columns: ColumnConfig[] = [
      { key: 'name', label: 'Name' },
      {
        key: 'amount',
        label: 'Amount',
        alignment: 'right',
        sortAccessor: (row) => Number(row.amountValue),
      },
    ]
    const data = [
      { id: 'a', name: 'Small', amount: <span>$1,200.00</span>, amountValue: 1200 },
      { id: 'b', name: 'Large', amount: <strong>$12,000.00</strong>, amountValue: 12000 },
      { id: 'c', name: 'Medium', amount: <em>$2,500.00</em>, amountValue: 2500 },
    ]

    render(<Table columns={columns} data={data} />)

    fireEvent.click(screen.getByRole('columnheader', { name: /amount/i }))

    expect(getBodyRowNames()).toEqual(['Small', 'Medium', 'Large'])
    expect(screen.getByRole('columnheader', { name: /amount/i })).toHaveAttribute('aria-sort', 'ascending')

    fireEvent.click(screen.getByRole('columnheader', { name: /amount/i }))

    expect(getBodyRowNames()).toEqual(['Large', 'Medium', 'Small'])
    expect(screen.getByRole('columnheader', { name: /amount/i })).toHaveAttribute('aria-sort', 'descending')
  })

  it('keeps natural string sorting when no accessor is provided', () => {
    const columns: ColumnConfig[] = [
      { key: 'name', label: 'Name' },
      { key: 'batch', label: 'Batch' },
    ]
    const data = [
      { id: 'a', name: 'Second', batch: 'Batch 10' },
      { id: 'b', name: 'First', batch: 'Batch 2' },
      { id: 'c', name: 'Third', batch: 'Batch 11' },
    ]

    render(<Table columns={columns} data={data} />)

    fireEvent.click(screen.getByRole('columnheader', { name: /batch/i }))

    expect(getBodyRowNames()).toEqual(['First', 'Second', 'Third'])
  })
})
