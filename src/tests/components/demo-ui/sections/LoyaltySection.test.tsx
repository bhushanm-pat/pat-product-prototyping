import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useUIStore } from '@/app/stores/core/useUIStore'
import { useLoyaltyStore } from '@/app/stores/features/useLoyaltyStore'
import { LoyaltySection } from '@/demo-ui/components/sections/LoyaltySection'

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

describe('LoyaltySection', () => {
  beforeEach(() => {
    useLoyaltyStore.getState().reset()
    useUIStore.setState((state) => ({
      dialogs: { ...state.dialogs, loyalty: false },
    }))
  })

  it('mirrors the loyalty dialog state through a pressed trigger button', () => {
    render(<LoyaltySection />)

    const toggle = screen.getByTestId('loyalty-section-toggle-dialog')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAccessibleName('Open loyalty dialog')
    expect(toggle).toHaveTextContent('Open Dialog')

    fireEvent.click(toggle)

    expect(useUIStore.getState().dialogs.loyalty).toBe(true)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveAccessibleName('Close loyalty dialog')
    expect(toggle).toHaveTextContent('Close Dialog')
  })

  it('applies common loyalty review presets directly', () => {
    render(<LoyaltySection />)

    expect(screen.getByRole('group', { name: 'Loyalty review presets' })).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('loyalty-preset-near-level-up'))

    expect(useLoyaltyStore.getState().xp).toBe(9)
    expect(screen.getByRole('status', { name: 'Loyalty status' })).toHaveTextContent('90%')
    expect(screen.getByTestId('loyalty-preset-near-level-up')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('90%')).toBeInTheDocument()

    fireEvent.click(screen.getByTestId('loyalty-preset-max-tier'))

    expect(useLoyaltyStore.getState().xp).toBe(10000)
    expect(useLoyaltyStore.getState().isLevelingUp).toBe(false)
    expect(screen.getByTestId('loyalty-preset-max-tier')).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByText('Hall of Fame Icon')).toBeInTheDocument()
  })

  it('rejects non-finite XP at the store boundary so progress copy never shows NaN', () => {
    render(<LoyaltySection />)

    // Drive an invalid value through the public action; the store rejects non-finite XP
    // on write, so it can never reach state and the derived progress copy stays valid.
    useLoyaltyStore.getState().setXP(Number.NaN)
    expect(useLoyaltyStore.getState().xp).toBe(0)

    const status = screen.getByRole('status', { name: 'Loyalty status' })
    expect(status).toHaveTextContent('Progress0%')
    expect(status).not.toHaveTextContent('NaN%')
    expect(screen.getByTestId('loyalty-preset-newcomer')).toHaveAttribute('aria-pressed', 'true')

    // Negative XP clamps to zero on write.
    useLoyaltyStore.getState().setXP(-100)
    expect(useLoyaltyStore.getState().xp).toBe(0)
  })

  it('disables reset only when loyalty is already newcomer and idle', () => {
    render(<LoyaltySection />)

    const reset = screen.getByTestId('loyalty-section-reset')
    expect(reset).toBeDisabled()

    fireEvent.click(screen.getByTestId('loyalty-preset-superstar'))

    expect(reset).toBeEnabled()
    expect(screen.getByRole('status', { name: 'Loyalty status' })).toHaveTextContent('Superstar')

    fireEvent.click(reset)

    expect(useLoyaltyStore.getState()).toMatchObject({
      xp: 0,
      isLevelingUp: false,
    })
    expect(reset).toBeDisabled()
  })
})
