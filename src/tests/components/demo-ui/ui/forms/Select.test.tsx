import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Select, type SelectOption } from '@/demo-ui/components/ui/forms/Select'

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

const options: readonly SelectOption[] = [
  { value: 'mobile', label: 'Mobile' },
  { value: 'desktop', label: 'Desktop' },
]

describe('Select', () => {
  it('associates visible labels with the native select', () => {
    render(<Select label='Preview mode' onChange={vi.fn()} options={options} value='mobile' />)

    expect(screen.getByLabelText('Preview mode')).toHaveValue('mobile')
  })

  it('supports aria labels, descriptions, placeholders, and compact density', () => {
    render(
      <>
        <p id='select-help'>Choose viewport mode</p>
        <Select
          aria-describedby='select-help'
          ariaLabel='Viewport mode'
          data-testid='viewport-select'
          density='compact'
          onChange={vi.fn()}
          options={options}
          placeholder='Choose mode'
          value=''
        />
      </>,
    )

    const select = screen.getByLabelText('Viewport mode')

    expect(select).toHaveAccessibleDescription('Choose viewport mode')
    expect(select).toHaveValue('')
    expect(select).toHaveClass('h-7')
    expect(screen.getByRole('option', { name: 'Choose mode' })).toHaveValue('')
  })

  it('reports selected option changes', () => {
    const handleChange = vi.fn()

    render(<Select ariaLabel='Viewport mode' onChange={handleChange} options={options} value='mobile' />)

    fireEvent.change(screen.getByLabelText('Viewport mode'), { target: { value: 'desktop' } })

    expect(handleChange).toHaveBeenCalledWith('desktop')
  })

  it('falls back to the first option when controlled value is unavailable', () => {
    const handleChange = vi.fn()

    render(<Select ariaLabel='Viewport mode' onChange={handleChange} options={options} value='missing' />)

    expect(screen.getByLabelText('Viewport mode')).toHaveValue('mobile')
    expect(handleChange).toHaveBeenCalledWith('mobile')
  })

  it('does not emit fallback changes while disabled', () => {
    const handleChange = vi.fn()

    render(<Select ariaLabel='Viewport mode' disabled onChange={handleChange} options={options} value='missing' />)

    expect(screen.getByLabelText('Viewport mode')).toHaveValue('mobile')
    expect(handleChange).not.toHaveBeenCalled()
  })

  it('falls back to the placeholder when controlled value is unavailable and placeholder exists', () => {
    const handleChange = vi.fn()

    render(
      <Select
        ariaLabel='Viewport mode'
        onChange={handleChange}
        options={options}
        placeholder='Choose mode'
        value='missing'
      />,
    )

    expect(screen.getByLabelText('Viewport mode')).toHaveValue('')
    expect(handleChange).toHaveBeenCalledWith('')
  })
})
