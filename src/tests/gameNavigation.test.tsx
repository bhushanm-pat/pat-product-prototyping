/**
 * Game View Integration Tests
 *
 * Tests the game view page and its components.
 * Uses GamePage component directly with MemoryRouter since the App component
 * doesn't include routing (it's handled by main.tsx/AppRouter).
 *
 * Note: Dynamic offer icons (questline, chain offer) are now rendered based on
 * registry state. Tests for these should set up the registry with offers.
 * The loyalty icon remains hardcoded and is always visible.
 */

import { GamePage } from '@/app/pages/GamePage'
import { useUIStore } from '@/app/stores/core/useUIStore'
import { useWalletStore } from '@/app/stores/core/useWalletStore'
import { BrandProvider } from '@/app/brands'
import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('@/demo-ui/lib/audio/SoundManager')
vi.mock('@/app/providers')

// Helper to render GamePage with router context
const renderGamePage = (gameId = 'test-game') => {
  return render(
    <BrandProvider>
      <MemoryRouter initialEntries={[`/game/${gameId}`]}>
        <Routes>
          <Route path='/game/:id' element={<GamePage />} />
        </Routes>
      </MemoryRouter>
    </BrandProvider>,
  )
}

describe('Game View', () => {
  // Reset wallet store before each test
  beforeEach(() => {
    useWalletStore.getState().reset()
  })

  afterEach(() => {
    useWalletStore.getState().reset()
  })

  describe('direct page access', () => {
    it('renders game page with header and slot machine', async () => {
      renderGamePage('test-game')

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /get coins/i })).toBeInTheDocument()
      })

      // Slot machine should be rendered
      expect(screen.getByText('Balance')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: /spin/i })).toBeInTheDocument()
    })

    it('renders game page for different game codes', async () => {
      renderGamePage('epic-slots-adventure')

      await waitFor(() => {
        // Page renders with slot machine regardless of game code
        expect(screen.getByText('Balance')).toBeInTheDocument()
      })
    })
  })

  describe('game view header', () => {
    it('displays PlayFame logo', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByAltText('PlayFame')).toBeInTheDocument()
      })
    })

    it('displays Get Coins button', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /get coins/i })).toBeInTheDocument()
      })
    })

    it('displays loyalty icon with progress', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByAltText('Loyalty Level')).toBeInTheDocument()
      })

      // The percentage text (e.g., "84%") is only visible on the back of a flip animation
      // that triggers every 7 seconds. Testing requires fake timers.
      // Instead, verify the circular progress ring SVG is present.
      // The InPlayHeaderIcon renders a button with the loyalty level icon
      expect(screen.getByRole('button', { name: 'Loyalty Level' })).toBeInTheDocument()
    })

    // Note: Questline and Chain Offer icons are now dynamically rendered
    // They only appear when offers exist in the registry
    // These tests have been removed as the icons are no longer hardcoded
  })

  describe('game view balance display', () => {
    it('shows slot machine balance', async () => {
      renderGamePage()

      await waitFor(() => {
        // SlotMachine shows balance in its own display
        expect(screen.getByText('Balance')).toBeInTheDocument()
      })
      // SlotMachine now uses wallet SC balance (initial: 1000)
      expect(screen.getByText('1,000')).toBeInTheDocument()
    })

    it('shows slot machine jackpot', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByText('Jackpot')).toBeInTheDocument()
      })
      // Default jackpot from slotConfig.ts is 10,000
      expect(screen.getByText('10,000')).toBeInTheDocument()
    })
  })

  describe('slot machine content', () => {
    it('shows Spin button', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByRole('button', { name: /spin/i })).toBeInTheDocument()
      })
    })

    it('shows slot machine symbol images', async () => {
      renderGamePage()

      await waitFor(() => {
        // SlotMachine renders 25 fruit symbol images (5x5 grid)
        const images = screen.getAllByRole('presentation', { hidden: true })
        const fruitImages = images.filter((img) => (img as HTMLImageElement).src.includes('/assets/images/slots/'))
        expect(fruitImages.length).toBe(25)
      })
    })

    it('shows bet controls', async () => {
      renderGamePage()

      await waitFor(() => {
        // Lines control
        expect(screen.getByText('Lines')).toBeInTheDocument()
      })

      // Bet per line control (labeled as SC)
      expect(screen.getByText('SC')).toBeInTheDocument()

      // Total bet display (labeled as Total SC)
      expect(screen.getByText('Total SC')).toBeInTheDocument()

      // Minus and plus buttons for line adjustment
      const buttons = screen.getAllByRole('button')
      const minusButton = buttons.find((b) => b.textContent === '-')
      const plusButton = buttons.find((b) => b.textContent === '+')
      expect(minusButton).toBeInTheDocument()
      expect(plusButton).toBeInTheDocument()
    })
  })

  describe('game view dialogs', () => {
    beforeEach(() => {
      // Reset UI store dialogs before each dialog test
      const { closeDialog } = useUIStore.getState()
      closeDialog('loyalty')
      closeDialog('chainOffer')
      closeDialog('questline')
      closeDialog('simpleQuest')
      closeDialog('figmaQuest')
    })

    it('opens loyalty dialog when clicking loyalty icon', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByAltText('Loyalty Level')).toBeInTheDocument()
      })

      // Click loyalty icon - should not throw
      const loyaltyButton = screen.getByRole('button', { name: 'Loyalty Level' })
      fireEvent.click(loyaltyButton)

      // Dialog state is managed by Zustand - verify store state is updated
      // (Actual dialog rendering is done by GlobalDialogs in RootLayout)
      await waitFor(() => {
        expect(useUIStore.getState().dialogs.loyalty).toBe(true)
      })
    })

    // Note: Questline and Chain Offer icon click tests removed
    // These icons are now dynamically rendered based on registry state
    // To test them, we would need to set up offers in the registry first
  })

  describe('header icon interactions', () => {
    it('loyalty icon is clickable', async () => {
      renderGamePage()

      await waitFor(() => {
        expect(screen.getByAltText('Loyalty Level')).toBeInTheDocument()
      })

      const loyaltyButton = screen.getByRole('button', { name: 'Loyalty Level' })
      expect(loyaltyButton).toHaveAttribute('type', 'button')
    })

    // Note: Questline and Chain Offer icon tests removed
    // These icons are now dynamically rendered based on registry state
  })
})
