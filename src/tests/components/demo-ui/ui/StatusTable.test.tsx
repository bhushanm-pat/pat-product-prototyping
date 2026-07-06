import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { StatusTable, type StatusTableColumn } from '@/demo-ui/components/ui/feedback/StatusTable'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    init: vi.fn(),
    setSoundEnabled: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
  },
}))

const columns: StatusTableColumn[] = [
  { key: 'type', label: 'Type' },
  { key: 'status', label: 'Status' },
]

describe('StatusTable', () => {
  it('marks the selected row and supports keyboard activation', () => {
    const handleSelect = vi.fn()

    render(
      <StatusTable
        columns={columns}
        rows={[{ id: 'row-1', cells: { type: 'Chain', status: 'Active' }, isSelected: true, onClick: handleSelect }]}
      />,
    )

    const row = screen.getByTestId('status-table-tr')
    expect(row).toHaveAttribute('aria-current', 'true')
    expect(row).toHaveAttribute('aria-selected', 'true')
    expect(row).toHaveAttribute('data-selected', 'true')

    fireEvent.keyDown(row, { key: 'Enter' })
    fireEvent.keyDown(row, { key: ' ' })

    expect(handleSelect).toHaveBeenCalledTimes(2)
  })

  it('keeps remove action separate from row selection', () => {
    const handleSelect = vi.fn()
    const handleRemove = vi.fn()

    render(
      <StatusTable
        columns={columns}
        rows={[
          {
            id: 'row-1',
            ariaLabel: 'Select Chain offer, active',
            cells: { type: 'Chain', status: 'Active' },
            isSelected: true,
            onClick: handleSelect,
            onRemove: handleRemove,
            removeLabel: 'Remove Chain offer, active',
          },
        ]}
        showRemove
      />,
    )

    expect(screen.getByRole('row', { name: 'Select Chain offer, active' })).toBeInTheDocument()

    const removeButton = screen.getByRole('button', { name: 'Remove Chain offer, active' })
    expect(removeButton).toHaveAttribute('data-testid', 'status-table-remove-row-1')

    fireEvent.click(removeButton)

    expect(handleRemove).toHaveBeenCalledTimes(1)
    expect(handleSelect).not.toHaveBeenCalled()

    fireEvent.keyDown(removeButton, { key: 'Enter' })
    fireEvent.keyDown(removeButton, { key: ' ' })

    expect(handleSelect).not.toHaveBeenCalled()
  })

  it('keeps table cells aligned when only some rows are removable', () => {
    render(
      <StatusTable
        columns={columns}
        rows={[
          {
            id: 'row-1',
            cells: { type: 'Chain', status: 'Active' },
            onRemove: vi.fn(),
          },
          {
            id: 'row-2',
            cells: { type: 'Quest', status: 'Ready' },
          },
        ]}
        showRemove
      />,
    )

    expect(screen.getAllByRole('columnheader')).toHaveLength(3)
    expect(screen.getAllByRole('cell')).toHaveLength(6)
  })

  it('supports duplicate row ids without React key collisions', () => {
    const originalConsoleError = console.error
    const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation((message?: unknown, ...args: unknown[]) => {
      if (typeof message === 'string' && message.includes('Encountered two children with the same key')) {
        throw new Error(message)
      }
      originalConsoleError(message, ...args)
    })

    try {
      render(
        <StatusTable
          columns={columns}
          rows={[
            { id: 'duplicate-row', cells: { type: 'Chain', status: 'Active' } },
            { id: 'duplicate-row', cells: { type: 'Chain', status: 'Expired' } },
          ]}
        />,
      )

      expect(screen.getByRole('row', { name: /Chain Active/ })).toBeInTheDocument()
      expect(screen.getByRole('row', { name: /Chain Expired/ })).toBeInTheDocument()
    } finally {
      consoleErrorSpy.mockRestore()
    }
  })
})
