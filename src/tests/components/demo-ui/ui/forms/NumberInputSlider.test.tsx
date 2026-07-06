import { act, fireEvent, render, screen } from '@testing-library/react'
import { useState } from 'react'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { NumberInput } from '@/demo-ui/components/ui/forms/NumberInput'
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

afterEach(() => {
  vi.useRealTimers()
})

describe('NumberInput', () => {
  it('exposes bounded spinbutton metadata for labelled authoring controls', () => {
    render(
      <NumberInput
        data-testid='duration'
        label='Duration'
        max={3}
        min={0}
        onChange={vi.fn()}
        precision={1}
        step={0.5}
        unit='s'
        value={1}
      />,
    )

    const input = screen.getByRole('spinbutton', { name: 'Duration' })
    expect(input).toHaveAttribute('aria-valuemin', '0')
    expect(input).toHaveAttribute('aria-valuemax', '3')
    expect(input).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByText('s')).toBeInTheDocument()
  })

  it('renders a finite fallback for stale non-finite values', () => {
    render(
      <NumberInput label='Balance' max={10} min={0} onChange={vi.fn()} precision={0} step={1} value={Number.NaN} />,
    )

    const input = screen.getByRole('spinbutton', { name: 'Balance' })
    expect(input).toHaveValue('0')
    expect(input).toHaveAttribute('aria-valuenow', '0')
  })

  it('steps from keyboard actions through the same snapped and clamped value path', () => {
    const onChange = vi.fn()

    function Harness() {
      const [value, setValue] = useState(1)
      return (
        <NumberInput
          label='Duration'
          max={2}
          min={0}
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
          precision={2}
          step={0.25}
          value={value}
        />
      )
    }

    render(<Harness />)

    const input = screen.getByRole('spinbutton', { name: 'Duration' })
    fireEvent.focus(input)
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    fireEvent.keyDown(input, { key: 'PageUp' })

    expect(onChange).toHaveBeenNthCalledWith(1, 1.25)
    expect(onChange).toHaveBeenNthCalledWith(2, 2)
    expect(input).toHaveValue('2')
  })

  it('runs external focus handlers', () => {
    const onFocus = vi.fn()

    render(<NumberInput label='Duration' onChange={vi.fn()} onFocus={onFocus} value={1} />)

    fireEvent.focus(screen.getByRole('spinbutton', { name: 'Duration' }))

    expect(onFocus).toHaveBeenCalledOnce()
  })

  it('commits expressions by snapping to step precision within bounds', () => {
    const onChange = vi.fn()

    function Harness() {
      const [value, setValue] = useState(0)
      return (
        <NumberInput
          label='Probability'
          max={1}
          min={0}
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
          precision={2}
          step={0.25}
          value={value}
        />
      )
    }

    render(<Harness />)

    const input = screen.getByRole('spinbutton', { name: 'Probability' })
    fireEvent.change(input, { target: { value: '2 / 3' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledWith(0.75)
    expect(input).toHaveValue('0.75')
  })

  it('does not let an invalid-expression revert timer overwrite a correction', () => {
    vi.useFakeTimers()

    render(<NumberInput label='Probability' max={10} min={0} onChange={vi.fn()} precision={0} step={1} value={1} />)

    const input = screen.getByRole('spinbutton', { name: 'Probability' })
    fireEvent.change(input, { target: { value: 'abc' } })
    fireEvent.blur(input)

    expect(screen.getByRole('alert')).toHaveTextContent('Invalid expression')

    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '2' } })

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(input).toHaveValue('2')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not let an invalid-expression revert timer overwrite an external reset', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()

    const { rerender } = render(
      <NumberInput label='Probability' max={10} min={0} onChange={onChange} precision={0} step={1} value={1} />,
    )

    const input = screen.getByRole('spinbutton', { name: 'Probability' })
    fireEvent.change(input, { target: { value: 'abc' } })
    fireEvent.blur(input)
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid expression')

    rerender(<NumberInput label='Probability' max={10} min={0} onChange={onChange} precision={0} step={1} value={9} />)
    expect(input).toHaveValue('9')

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(input).toHaveValue('9')
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('does not commit a typed draft when disabled mid-edit', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <NumberInput label='Probability' max={10} min={0} onChange={onChange} precision={0} step={1} value={1} />,
    )

    const input = screen.getByRole('spinbutton', { name: 'Probability' })
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '9' } })

    rerender(
      <NumberInput
        disabled
        label='Probability'
        max={10}
        min={0}
        onChange={onChange}
        precision={0}
        step={1}
        value={1}
      />,
    )
    fireEvent.blur(input)

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('1')

    rerender(<NumberInput label='Probability' max={10} min={0} onChange={onChange} precision={0} step={1} value={1} />)

    expect(screen.getByRole('spinbutton', { name: 'Probability' })).toHaveValue('1')
  })

  it('rejects malformed decimals instead of truncating them', () => {
    vi.useFakeTimers()
    const onChange = vi.fn()

    render(<NumberInput label='Balance' max={10} min={0} onChange={onChange} precision={2} step={0.01} value={5} />)

    const input = screen.getByRole('spinbutton', { name: 'Balance' })
    fireEvent.change(input, { target: { value: '1..2' } })
    fireEvent.blur(input)

    expect(onChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid expression')

    act(() => {
      vi.advanceTimersByTime(1500)
    })

    expect(input).toHaveValue('5')
  })
})

describe('Slider', () => {
  it('shows legal range labels and snaps typed values to the configured step', () => {
    const onChange = vi.fn()

    function Harness() {
      const [value, setValue] = useState(0)
      return (
        <Slider
          data-testid='speed'
          label='Speed'
          max={10}
          min={0}
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
          step={0.5}
          unit='x'
          value={value}
        />
      )
    }

    render(<Harness />)

    expect(screen.getByTestId('speed-range-min')).toHaveTextContent('0x')
    expect(screen.getByTestId('speed-range-max')).toHaveTextContent('10x')

    const input = screen.getByTestId('speed-input')
    fireEvent.change(input, { target: { value: '3.24' } })
    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledWith(3)
    expect(input).toHaveValue('3')
  })

  it('renders a finite fallback for stale non-finite slider values', () => {
    render(<Slider data-testid='speed' label='Speed' max={10} min={0} onChange={vi.fn()} step={1} value={Number.NaN} />)

    expect(screen.getByTestId('speed-input')).toHaveValue('0')
    expect(screen.getByTestId('speed-range-input')).toHaveValue('0')
  })

  it('announces slider interaction start and end once per pointer gesture', () => {
    const onInteractionStart = vi.fn()
    const onInteractionEnd = vi.fn()

    render(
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

    const rangeInput = screen.getByTestId('speed-range-input')
    fireEvent.pointerDown(rangeInput)
    fireEvent.pointerDown(rangeInput)
    fireEvent.pointerUp(rangeInput)

    expect(onInteractionStart).toHaveBeenCalledTimes(1)
    expect(onInteractionEnd).toHaveBeenCalledTimes(1)
  })

  it('announces slider interaction start and end for label drag gestures', () => {
    const onInteractionStart = vi.fn()
    const onInteractionEnd = vi.fn()

    render(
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

    fireEvent.mouseDown(screen.getByText('Speed'), { clientX: 100 })
    fireEvent.mouseUp(window)

    expect(onInteractionStart).toHaveBeenCalledTimes(1)
    expect(onInteractionEnd).toHaveBeenCalledTimes(1)
  })

  it('commits typed slider values once from Enter and ignores unchanged blur', () => {
    const onChange = vi.fn()

    function Harness() {
      const [value, setValue] = useState(2)
      return (
        <Slider
          data-testid='speed'
          label='Speed'
          max={10}
          min={0}
          onChange={(next) => {
            onChange(next)
            setValue(next)
          }}
          step={1}
          value={value}
        />
      )
    }

    render(<Harness />)

    const input = screen.getByTestId('speed-input')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '4.2' } })
    fireEvent.keyDown(input, { key: 'Enter' })

    expect(onChange).toHaveBeenCalledOnce()
    expect(onChange).toHaveBeenCalledWith(4)

    fireEvent.blur(input)

    expect(onChange).toHaveBeenCalledOnce()
  })

  it('rejects malformed typed slider decimals instead of truncating them', () => {
    const onChange = vi.fn()

    render(<Slider data-testid='speed' label='Speed' max={10} min={0} onChange={onChange} step={0.5} value={6} />)

    const input = screen.getByTestId('speed-input')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '1..2' } })
    fireEvent.blur(input)

    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('6')
  })
})
