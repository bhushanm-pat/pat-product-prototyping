import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Slider } from '@/demo-ui/components/ui/forms/Slider'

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

describe('Slider disabled lifecycle', () => {
  it('does not commit typed values after becoming disabled', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <Slider data-testid='speed' label='Speed' max={10} min={0} onChange={onChange} step={1} value={6} />,
    )

    const input = screen.getByTestId('speed-input')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '9' } })

    rerender(
      <Slider disabled data-testid='speed' label='Speed' max={10} min={0} onChange={onChange} step={1} value={6} />,
    )
    fireEvent.blur(input)

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('6')
  })

  it('ends an active pointer gesture when becoming disabled', () => {
    const onInteractionStart = vi.fn()
    const onInteractionEnd = vi.fn()
    const { rerender } = render(
      <Slider
        data-testid='speed'
        label='Speed'
        max={10}
        min={0}
        onChange={vi.fn()}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
        step={1}
        value={5}
      />,
    )

    fireEvent.pointerDown(screen.getByTestId('speed-range-input'))
    rerender(
      <Slider
        disabled
        data-testid='speed'
        label='Speed'
        max={10}
        min={0}
        onChange={vi.fn()}
        onInteractionEnd={onInteractionEnd}
        onInteractionStart={onInteractionStart}
        step={1}
        value={5}
      />,
    )

    expect(onInteractionStart).toHaveBeenCalledOnce()
    expect(onInteractionEnd).toHaveBeenCalledOnce()
  })
})
