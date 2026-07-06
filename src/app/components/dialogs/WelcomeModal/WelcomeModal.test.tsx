import { act, fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { WelcomeModal } from './WelcomeModal'

vi.mock('@/app/providers')
vi.mock('@/app/brands')

describe('WelcomeModal', () => {
  it('resets acceptance state when reopened', () => {
    const onClose = vi.fn()
    const onGetStarted = vi.fn()

    const { rerender } = render(
      <WelcomeModal
        isOpen={true}
        onClose={onClose}
        onGetStarted={onGetStarted}
        welcomeBonus={[{ type: 'GC', amount: 1000 }]}
      />,
    )

    const checkbox = screen.getByRole('checkbox')
    const startButton = screen.getByRole('button', { name: 'Start Playing' })
    expect(startButton).toBeDisabled()

    fireEvent.click(checkbox)
    expect(screen.getByRole('button', { name: 'Start Playing' })).toBeEnabled()

    rerender(
      <WelcomeModal
        isOpen={false}
        onClose={onClose}
        onGetStarted={onGetStarted}
        welcomeBonus={[{ type: 'GC', amount: 1000 }]}
      />,
    )

    rerender(
      <WelcomeModal
        isOpen={true}
        onClose={onClose}
        onGetStarted={onGetStarted}
        welcomeBonus={[{ type: 'GC', amount: 1000 }]}
      />,
    )

    expect(screen.getByRole('checkbox')).not.toBeChecked()
    expect(screen.getByRole('button', { name: 'Start Playing' })).toBeDisabled()
  })

  it('cancels pending start timeout when modal closes', () => {
    vi.useFakeTimers()

    try {
      const onClose = vi.fn()
      const onGetStarted = vi.fn()

      const { rerender } = render(
        <WelcomeModal
          isOpen={true}
          onClose={onClose}
          onGetStarted={onGetStarted}
          welcomeBonus={[{ type: 'GC', amount: 1000 }]}
        />,
      )

      fireEvent.click(screen.getByRole('checkbox'))
      fireEvent.click(screen.getByRole('button', { name: 'Start Playing' }))

      rerender(
        <WelcomeModal
          isOpen={false}
          onClose={onClose}
          onGetStarted={onGetStarted}
          welcomeBonus={[{ type: 'GC', amount: 1000 }]}
        />,
      )

      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(onGetStarted).not.toHaveBeenCalled()
    } finally {
      vi.useRealTimers()
    }
  })
})
