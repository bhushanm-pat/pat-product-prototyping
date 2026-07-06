import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { Switch } from '@/demo-ui/components/ui/forms/Switch'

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

describe('Switch', () => {
  it('uses the visible label as the accessible switch name', () => {
    const onCheckedChange = vi.fn()

    render(<Switch checked={false} label='Free spins' onCheckedChange={onCheckedChange} />)

    const control = screen.getByRole('switch', { name: 'Free spins' })
    expect(control).toHaveAttribute('aria-checked', 'false')

    fireEvent.click(control)

    expect(onCheckedChange).toHaveBeenCalledWith(true)
  })

  it('supports accessible icon-only switches without visible label text', () => {
    render(<Switch ariaLabel='Creator mode' checked={true} onCheckedChange={vi.fn()} />)

    expect(screen.getByRole('switch', { name: 'Creator mode' })).toHaveAttribute('aria-checked', 'true')
  })

  it('renders top labels without shrinking the switch track', () => {
    render(
      <Switch
        checked={true}
        data-testid='reward-switch'
        label='Bonus reward'
        labelPlacement='top'
        onCheckedChange={vi.fn()}
      />,
    )

    const root = screen.getByTestId('reward-switch')
    expect(root).toHaveClass('flex-col')
    expect(screen.getByTestId('reward-switch-thumb')).toHaveClass('bg-[var(--text-inverse)]')
    expect(screen.getByTestId('reward-switch-thumb')).toHaveClass('start-0')
    expect(screen.getByTestId('reward-switch-thumb')).not.toHaveClass('left-0')
    expect(screen.getByRole('switch', { name: 'Bonus reward' })).toBeInTheDocument()
  })

  it('marks thumb icons as decorative', () => {
    render(
      <Switch
        ariaLabel='Bonus reward'
        checked={true}
        data-testid='reward-switch'
        iconOff={<span>Off</span>}
        iconOn={<span>On</span>}
        onCheckedChange={vi.fn()}
      />,
    )

    expect(screen.getByTestId('reward-switch-icon-on')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByTestId('reward-switch-icon-off')).toHaveAttribute('aria-hidden', 'true')
  })

  it('does not emit changes when disabled', () => {
    const onCheckedChange = vi.fn()

    render(<Switch checked={false} disabled label='Free spins' onCheckedChange={onCheckedChange} />)

    fireEvent.click(screen.getByRole('switch', { name: 'Free spins' }))

    expect(onCheckedChange).not.toHaveBeenCalled()
  })
})
