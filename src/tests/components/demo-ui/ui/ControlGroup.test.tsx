import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import { ControlGroup } from '@/demo-ui/components/ui/forms/ControlGroup'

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

describe('ControlGroup', () => {
  it('uses a real button linked to its collapsible region', () => {
    render(
      <ControlGroup collapsible title='Firework' data-testid='firework-group'>
        <p>Firework controls</p>
      </ControlGroup>,
    )

    const toggle = screen.getByRole('button', { name: 'Firework' })
    const region = screen.getByRole('region', { name: 'Firework' })

    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(toggle).toHaveAttribute('aria-controls', region.id)
    expect(region).toHaveTextContent('Firework controls')

    fireEvent.click(toggle)

    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    expect(screen.queryByRole('region', { name: 'Firework' })).not.toBeInTheDocument()
  })

  it('supports controlled open state without mutating internally', () => {
    const onOpenChange = vi.fn()

    render(
      <ControlGroup collapsible title='Controlled' isOpen={false} onOpenChange={onOpenChange}>
        <p>Hidden controls</p>
      </ControlGroup>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Controlled' }))

    expect(onOpenChange).toHaveBeenCalledWith(true)
    expect(screen.queryByRole('region', { name: 'Controlled' })).not.toBeInTheDocument()
  })

  it('keeps right-side actions from toggling the group', () => {
    const onAction = vi.fn()

    render(
      <ControlGroup
        collapsible
        title='Actions'
        data-testid='action-group'
        rightElement={
          <button type='button' onClick={onAction}>
            Action
          </button>
        }
      >
        <p>Action controls</p>
      </ControlGroup>,
    )

    fireEvent.click(screen.getByRole('button', { name: 'Action' }))

    expect(onAction).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('button', { name: 'Actions' })).toHaveAttribute('aria-expanded', 'true')
  })
})
