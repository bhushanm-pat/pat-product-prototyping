import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { InlineEdit } from '@/demo-ui/components/ui/forms/InlineEdit'

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: {
    init: vi.fn(),
    isSoundEnabled: vi.fn(() => false),
    playClick: vi.fn(),
    playHover: vi.fn(),
    playSnap: vi.fn(),
    setSoundEnabled: vi.fn(),
  },
}))

describe('InlineEdit', () => {
  it('marks the editor invalid and describes it when validation fails', () => {
    render(
      <InlineEdit
        editButtonAriaLabel='Rename scenario'
        onSave={vi.fn()}
        validate={(value) => (value.length < 3 ? 'Use at least 3 characters' : undefined)}
        value='Demo'
      />,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Rename scenario' }))

    const input = screen.getByRole('textbox', { name: 'Rename scenario' })
    fireEvent.change(input, { target: { value: 'A' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save' }))

    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Use at least 3 characters')
    expect(screen.getByRole('alert')).toHaveTextContent('Use at least 3 characters')
  })

  it('exits edit mode without saving when disabled mid-edit', () => {
    const onSave = vi.fn()
    const { rerender } = render(<InlineEdit editButtonAriaLabel='Rename scenario' onSave={onSave} value='Demo' />)

    fireEvent.click(screen.getByRole('button', { name: 'Rename scenario' }))
    fireEvent.change(screen.getByRole('textbox', { name: 'Rename scenario' }), { target: { value: 'Renamed' } })

    rerender(<InlineEdit disabled editButtonAriaLabel='Rename scenario' onSave={onSave} value='Demo' />)

    expect(screen.queryByRole('textbox', { name: 'Rename scenario' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save' })).not.toBeInTheDocument()
    expect(screen.getByText('Demo')).toBeInTheDocument()
    expect(onSave).not.toHaveBeenCalled()

    rerender(<InlineEdit editButtonAriaLabel='Rename scenario' onSave={onSave} value='Demo' />)

    expect(screen.queryByRole('textbox', { name: 'Rename scenario' })).not.toBeInTheDocument()
  })
})
