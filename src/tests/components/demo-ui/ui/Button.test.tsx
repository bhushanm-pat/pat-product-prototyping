import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Button } from '@/demo-ui/components/ui/Button'
import { IconButton } from '@/demo-ui/components/ui/IconButton'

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

describe('Button', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('uses monotonic ripple ids so fast duplicate-time clicks do not collide', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(Date, 'now').mockReturnValue(1)

    render(<Button data-testid='save-button'>Save</Button>)
    const button = screen.getByRole('button', { name: 'Save' })

    fireEvent.click(button, { clientX: 1, clientY: 1 })
    fireEvent.click(button, { clientX: 2, clientY: 2 })

    expect(screen.getAllByTestId('save-button-ripple')).toHaveLength(2)
    expect(consoleError.mock.calls.flat().map(String).join('\n')).not.toContain(
      'Encountered two children with the same key',
    )
  })

  it('keeps disabled tooltip triggers focusable', () => {
    vi.useFakeTimers()

    render(
      <Button data-testid='save-button' disabled tooltip='Select a scenario first'>
        Save
      </Button>,
    )

    const trigger = screen.getByTestId('save-button-tooltip-trigger')
    expect(trigger).toHaveAttribute('tabindex', '0')
    expect(trigger).toHaveAttribute('aria-disabled', 'true')

    fireEvent.focus(trigger)
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByRole('tooltip')).toHaveTextContent('Select a scenario first')
  })

  it('marks loading buttons as busy without adding a duplicate status', () => {
    render(
      <Button data-testid='save-button' loading>
        Save
      </Button>,
    )

    const button = screen.getByRole('button', { name: 'Save' })
    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })
})

describe('IconButton', () => {
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('requires an accessible label and uses it as the default tooltip', () => {
    vi.useFakeTimers()

    render(
      <IconButton ariaLabel='Remove item' data-testid='remove-item'>
        <span aria-hidden='true'>x</span>
      </IconButton>,
    )

    const button = screen.getByRole('button', { name: 'Remove item' })
    fireEvent.focus(button)
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(screen.getByRole('tooltip')).toHaveTextContent('Remove item')
  })
})
