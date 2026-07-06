import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { WalletSection } from '@/demo-ui/components/sections/WalletSection'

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

describe('WalletSection', () => {
  beforeEach(() => {
    useWalletStore.getState().reset()
  })

  it('jumps between common wallet review states without manual entry', () => {
    render(<WalletSection />)

    expect(screen.getByRole('group', { name: 'Quick wallet states' })).toBeInTheDocument()
    expect(screen.getByTestId('wallet-section-preset-default')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('wallet-section-preset-low-sc'))
    expect(useWalletStore.getState()).toMatchObject({ gc: 10000, sc: 5 })
    expect(screen.getByTestId('wallet-section-preset-low-sc')).toHaveAttribute('aria-pressed', 'true')

    fireEvent.click(screen.getByTestId('wallet-section-preset-empty-sc'))
    expect(useWalletStore.getState()).toMatchObject({ gc: 10000, sc: 0 })

    expect(screen.getByTestId('wallet-section-add-sc')).toHaveAccessibleName('Add 1,000 SC')
    fireEvent.click(screen.getByTestId('wallet-section-add-sc'))
    expect(useWalletStore.getState()).toMatchObject({ gc: 10000, sc: 1000 })

    fireEvent.click(screen.getByTestId('wallet-section-preset-high-roller'))
    expect(useWalletStore.getState()).toMatchObject({ gc: 2500000, sc: 25000 })
  })

  it('rejects invalid wallet writes at the store boundary so display never goes stale', () => {
    // Drive invalid values through the public action; the store clamps/rejects on write
    // so non-finite values can never reach state and the section always shows valid numbers.
    useWalletStore.getState().setGC(Number.NaN)
    useWalletStore.getState().setSC(Number.NaN)
    expect(useWalletStore.getState()).toMatchObject({ gc: 10000, sc: 1000 })

    useWalletStore.getState().setGC(-50)
    useWalletStore.getState().setSC(-5)
    expect(useWalletStore.getState()).toMatchObject({ gc: 10000, sc: 1000 })

    // Fractional GC rounds to integer; SC keeps 2-decimal precision.
    useWalletStore.getState().setGC(12.7)
    useWalletStore.getState().setSC(3.456)
    expect(useWalletStore.getState()).toMatchObject({ gc: 13, sc: 3.46 })

    render(<WalletSection />)

    expect(screen.getByRole('spinbutton', { name: 'GOLD COINS' })).toHaveValue('13')
    expect(screen.getByRole('spinbutton', { name: 'SWEEPSTAKE COINS' })).toHaveValue('3.46')

    fireEvent.click(screen.getByTestId('wallet-section-add-sc'))
    expect(useWalletStore.getState()).toMatchObject({ gc: 13, sc: 1003.46 })
  })
})
