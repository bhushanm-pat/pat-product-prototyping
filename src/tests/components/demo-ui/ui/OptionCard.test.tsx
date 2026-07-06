import { fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { OptionCard } from '@/demo-ui/components/ui/forms/OptionCard'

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

function OptionCardHarness() {
  const [value, setValue] = useState('small')
  return (
    <div aria-label='Phone size' role='radiogroup'>
      <OptionCard
        data-testid='option-small'
        description='320 by 568'
        isSelected={value === 'small'}
        label='Small phone'
        layoutId='small'
        layoutPrefix='phone'
        onSelect={() => {
          setValue('small')
        }}
      />
      <OptionCard
        data-testid='option-large'
        description='430 by 932'
        isSelected={value === 'large'}
        label='Large phone'
        layoutId='large'
        layoutPrefix='phone'
        onSelect={() => {
          setValue('large')
        }}
      />
    </div>
  )
}

describe('OptionCard', () => {
  it('renders selected state with radio semantics', () => {
    render(<OptionCardHarness />)

    expect(screen.getByRole('radiogroup', { name: 'Phone size' })).toBeInTheDocument()
    expect(screen.getByTestId('option-small')).toHaveAttribute('role', 'radio')
    expect(screen.getByTestId('option-small')).toHaveAttribute('aria-checked', 'true')
    expect(screen.getByTestId('option-large')).toHaveAttribute('aria-checked', 'false')
  })

  it('moves focus and selection with arrow keys inside a radiogroup', () => {
    render(<OptionCardHarness />)

    const small = screen.getByTestId('option-small')
    const large = screen.getByTestId('option-large')

    small.focus()
    fireEvent.keyDown(small, { key: 'ArrowRight' })

    expect(large).toHaveFocus()
    expect(large).toHaveAttribute('aria-checked', 'true')
    expect(small).toHaveAttribute('aria-checked', 'false')
  })

  it('does not call onSelect again when the selected card is clicked', () => {
    const onSelect = vi.fn()

    render(
      <OptionCard
        description='Selected'
        isSelected={true}
        label='Current'
        layoutId='current'
        layoutPrefix='test'
        onSelect={onSelect}
      />,
    )

    fireEvent.click(screen.getByRole('radio', { name: /current selected/i }))

    expect(onSelect).not.toHaveBeenCalled()
  })
})
