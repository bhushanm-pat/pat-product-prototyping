import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useUIStore } from '@/app/stores/core/useUIStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { LowOnCoinsSection } from '@/demo-ui/components/sections/LowOnCoinsSection'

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

describe('LowOnCoinsSection', () => {
  beforeEach(() => {
    useUIStore.setState((state) => ({
      dialogs: { ...state.dialogs, lowOnFunds: false },
    }))
    useWalletStore.getState().reset()
  })

  it('mirrors the low-funds dialog state through a pressed toggle button', () => {
    render(<LowOnCoinsSection />)

    const toggle = screen.getByTestId('toggle-low-on-funds-btn')
    expect(toggle).toHaveAttribute('aria-pressed', 'false')
    expect(toggle).toHaveAccessibleName('Show low funds popup')
    expect(toggle).toHaveTextContent('Show popup')

    fireEvent.click(toggle)

    expect(useUIStore.getState().dialogs.lowOnFunds).toBe(true)
    expect(toggle).toHaveAttribute('aria-pressed', 'true')
    expect(toggle).toHaveAccessibleName('Hide low funds popup')
    expect(toggle).toHaveTextContent('Hide popup')
  })

  it('opens the low-funds popup from an empty SC shortcut', () => {
    useWalletStore.getState().setSC(25)

    render(<LowOnCoinsSection />)

    const emptyScShortcut = screen.getByTestId('low-on-coins-empty-sc-show')
    expect(emptyScShortcut).toHaveAccessibleName('Set SC to zero and show low funds popup')
    fireEvent.click(emptyScShortcut)

    expect(useWalletStore.getState().sc).toBe(0)
    expect(useUIStore.getState().dialogs.lowOnFunds).toBe(true)
    expect(screen.getByTestId('toggle-low-on-funds-btn')).toHaveAttribute('aria-pressed', 'true')
    expect(emptyScShortcut).toBeDisabled()
  })
})
