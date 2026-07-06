import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ToggleGroup, type ToggleOption } from '@/demo-ui/components/ui/forms/ToggleGroup'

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

const options: ToggleOption[] = [
  { value: 'first', label: 'First' },
  { value: 'second', label: 'Second', disabled: true },
  { value: 'third', label: 'Third' },
]

describe('ToggleGroup', () => {
  it('moves selection with arrow keys while skipping disabled options', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={options}
        value='first'
        onChange={handleChange}
        ariaLabel='Demo mode'
        data-testid='demo-toggle'
      />,
    )

    const first = screen.getByTestId('demo-toggle-first')
    const third = screen.getByTestId('demo-toggle-third')

    fireEvent.keyDown(first, { key: 'ArrowRight' })

    expect(handleChange).toHaveBeenCalledWith('third')
    expect(third).toHaveFocus()
  })

  it('supports Home and End navigation', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={options}
        value='third'
        onChange={handleChange}
        ariaLabel='Demo mode'
        data-testid='demo-toggle'
      />,
    )

    const third = screen.getByTestId('demo-toggle-third')
    const first = screen.getByTestId('demo-toggle-first')

    fireEvent.keyDown(third, { key: 'Home' })

    expect(handleChange).toHaveBeenCalledWith('first')
    expect(first).toHaveFocus()
  })

  it('falls back to the first enabled option when controlled value is unavailable', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={options}
        value='missing'
        onChange={handleChange}
        ariaLabel='Demo mode'
        data-testid='demo-toggle'
      />,
    )

    const first = screen.getByTestId('demo-toggle-first')

    expect(first).toHaveAttribute('aria-checked', 'true')
    expect(first).toHaveAttribute('tabindex', '0')
    expect(handleChange).toHaveBeenCalledWith('first')
  })

  it('falls back when the controlled value points at a disabled option', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={options}
        value='second'
        onChange={handleChange}
        ariaLabel='Demo mode'
        data-testid='demo-toggle'
      />,
    )

    const first = screen.getByTestId('demo-toggle-first')
    const second = screen.getByTestId('demo-toggle-second')

    expect(first).toHaveAttribute('aria-checked', 'true')
    expect(second).toBeDisabled()
    expect(handleChange).toHaveBeenCalledWith('first')
  })

  it('supports compact icon options with accessible names and stable option indexes', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={[
          { value: 'mobile', label: 'Mobile preview', icon: <span aria-hidden='true'>M</span> },
          { value: 'desktop', label: 'Desktop preview', icon: <span aria-hidden='true'>D</span> },
        ]}
        value='mobile'
        onChange={handleChange}
        ariaLabel='Preview mode'
        density='compact'
        distribution='equal'
        data-testid='preview-toggle'
      />,
    )

    const group = screen.getByTestId('preview-toggle')
    const mobile = screen.getByRole('radio', { name: 'Mobile preview' })
    const desktop = screen.getByRole('radio', { name: 'Desktop preview' })

    expect(group).toHaveStyle({ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' })
    expect(mobile).toHaveAttribute('title', 'Mobile preview')
    expect(mobile).toHaveAttribute('data-toggle-option-index', '0')
    expect(desktop).toHaveAttribute('data-toggle-option-index', '1')
  })

  it('allows option button props to intercept keyboard navigation', () => {
    const handleChange = vi.fn()

    render(
      <ToggleGroup
        options={options}
        value='first'
        onChange={handleChange}
        ariaLabel='Demo mode'
        optionButtonProps={{
          'data-surface': 'demo-mode',
          onKeyDown: (event) => {
            event.preventDefault()
          },
        }}
        data-testid='demo-toggle'
      />,
    )

    const first = screen.getByTestId('demo-toggle-first')

    fireEvent.keyDown(first, { key: 'ArrowRight' })

    expect(first).toHaveAttribute('data-surface', 'demo-mode')
    expect(handleChange).not.toHaveBeenCalled()
  })
})
