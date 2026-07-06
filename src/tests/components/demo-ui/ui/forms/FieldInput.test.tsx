import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { Field } from '@/demo-ui/components/ui/forms/Field'
import { Input } from '@/demo-ui/components/ui/forms/Input'

const soundMocks = vi.hoisted(() => ({
  init: vi.fn(),
  isSoundEnabled: vi.fn(() => false),
  playClick: vi.fn(),
  playHover: vi.fn(),
  playSnap: vi.fn(),
  setSoundEnabled: vi.fn(),
}))

vi.mock('@/demo-ui/lib/audio/SoundManager', () => ({
  soundManager: soundMocks,
}))

beforeEach(() => {
  vi.clearAllMocks()
})

describe('Field', () => {
  it('labels and describes the first field control', () => {
    render(
      <Field error='Required' hint='Used in saved scenario lists.' label='Scenario name'>
        <input />
      </Field>,
    )

    const input = screen.getByRole('textbox', { name: 'Scenario name' })
    expect(input).toHaveAccessibleDescription('Used in saved scenario lists. Required')
    expect(screen.getByRole('alert')).toHaveTextContent('Required')
  })
})

describe('Input', () => {
  it('associates visible labels and error text with the input', () => {
    render(<Input error='Value cannot be empty' label='Display name' />)

    const input = screen.getByLabelText('Display name')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAccessibleDescription('Value cannot be empty')
    expect(screen.getByRole('alert')).toHaveTextContent('Value cannot be empty')
  })

  it('uses logical placement for right-side adornments', () => {
    render(<Input data-testid='search' label='Search' rightIcon={<span>S</span>} />)

    expect(screen.getByTestId('search-right-actions')).toHaveClass('end-3')
  })

  it('runs internal focus feedback and external focus handlers together', () => {
    const onFocus = vi.fn()

    render(<Input label='Search query' leftIcon={<span>S</span>} onFocus={onFocus} />)

    fireEvent.focus(screen.getByRole('textbox', { name: 'Search query' }))

    expect(onFocus).toHaveBeenCalledOnce()
    expect(soundMocks.playHover).toHaveBeenCalledOnce()
  })

  it('names clear actions from the input label', () => {
    const onChange = vi.fn()

    function Harness() {
      const [value, setValue] = useState('bonus')
      return (
        <Input
          clearable
          data-testid='search-query'
          label='Search query'
          onChange={(event) => {
            onChange(event)
            setValue(event.target.value)
          }}
          value={value}
        />
      )
    }

    render(<Harness />)

    expect(screen.getByTestId('search-query-clear')).toHaveAccessibleName('Clear Search query')
    fireEvent.click(screen.getByRole('button', { name: 'Clear Search query' }))

    expect(onChange).toHaveBeenCalledOnce()
    expect(screen.getByRole('textbox', { name: 'Search query' })).toHaveValue('')
  })

  it('does not show clear actions for read-only inputs', () => {
    render(<Input clearable label='Share URL' readOnly value='https://example.test/demo' />)

    expect(screen.getByRole('textbox', { name: 'Share URL' })).toHaveValue('https://example.test/demo')
    expect(screen.queryByRole('button', { name: 'Clear Share URL' })).not.toBeInTheDocument()
  })

  it('marks loading inputs as busy disabled fields without a duplicate status', () => {
    render(<Input data-testid='scenario-name' label='Scenario name' loading value='Saving state' />)

    const input = screen.getByRole('textbox', { name: 'Scenario name' })
    expect(input).toBeDisabled()
    expect(input).toHaveAttribute('aria-busy', 'true')
    expect(input).toHaveClass('cursor-not-allowed')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})
