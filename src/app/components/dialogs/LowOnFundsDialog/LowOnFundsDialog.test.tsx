/**
 * LowOnFundsDialog Component Tests
 *
 * Tests actual behavior: rendering, offer display, purchase flow, carousel, close actions.
 * Follows Roy Osherove's "Art of Unit Testing" principles:
 * - READABLE: Tests are easy to understand at a glance
 * - MAINTAINABLE: Tests are easy to change without breaking others
 * - TRUSTWORTHY: Tests are reliable and deterministic
 * - MEANINGFUL: Tests verify actual behavior, not trivial implementation details
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { LowOnFundsDialog } from './LowOnFundsDialog'

vi.mock('@/app/providers')

const mockBrand = vi.hoisted(() => ({
  id: 'playfame',
}))

vi.mock('@/app/brands', () => ({
  useBrandId: () => mockBrand.id,
}))

// Mock useNavigate
const mockNavigate = vi.fn()
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  }
})

// Mock wallet actions to track purchase calls
const mockAddGC = vi.fn()
const mockAddSC = vi.fn()
vi.mock('@/app/stores/core/useWalletStore', () => ({
  useWalletActions: () => ({
    addGC: mockAddGC,
    addSC: mockAddSC,
  }),
}))

// Mock getLowFundsOffers to return predictable test data
vi.mock('@/app/data/getLowFundsOffers', () => ({
  getLowFundsOffers: () => [
    {
      code: 'test-offer-1',
      goldMoney: 50000,
      formattedGoldCoins: '50,000',
      sweepstakeMoney: 10,
      price: 9.99,
      formattedPrice: '$9.99',
      oldPrice: 14.99,
      formattedOldPrice: '$14.99',
      headerText: 'MEGA SPECIAL OFFER',
      isVip: false,
      tags: ['special_offer'],
    },
    {
      code: 'test-offer-2',
      goldMoney: 100000,
      formattedGoldCoins: '100,000',
      sweepstakeMoney: 25,
      price: 19.99,
      formattedPrice: '$19.99',
      headerText: 'VIP DEAL',
      isVip: true,
      tags: ['vip'],
    },
  ],
}))

// Mock getBadgeImageUrl
vi.mock('@/app/data/getShopOffers', () => ({
  getBadgeImageUrl: (type: string, amount: number) => `/assets/badges/${type}-${String(amount)}.webp`,
}))

/**
 * Helper to render component with router context
 */
function renderDialog(props: Partial<React.ComponentProps<typeof LowOnFundsDialog>> = {}) {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    currency: 'GC' as const,
  }

  return render(
    <MemoryRouter>
      <LowOnFundsDialog {...defaultProps} {...props} />
    </MemoryRouter>,
  )
}

describe('LowOnFundsDialog', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockBrand.id = 'playfame'
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    document.body.style.overflow = ''
  })

  describe('visibility', () => {
    it('renders header text for GC mode when isOpen is true', () => {
      renderDialog({ currency: 'GC' })
      expect(screen.getByText("You're running low on Gold Coins!")).toBeInTheDocument()
    })

    it('renders header text for SC mode', () => {
      renderDialog({ currency: 'SC' })
      expect(screen.getByText("You're running low on Sweepstake Coins!")).toBeInTheDocument()
    })

    it('does not render when isOpen is false', () => {
      renderDialog({ isOpen: false })
      expect(screen.queryByText("You're running low on Gold Coins!")).not.toBeInTheDocument()
    })
  })

  describe('offer carousel', () => {
    it('displays first offer by default', () => {
      renderDialog()
      expect(screen.getByText('50,000')).toBeInTheDocument()
      expect(screen.getByText('MEGA SPECIAL OFFER')).toBeInTheDocument()
    })

    it('removes Mega-specific offer copy on Jackpota', () => {
      mockBrand.id = 'jackpota'
      renderDialog()

      expect(screen.getByText('SPECIAL OFFER')).toBeInTheDocument()
      expect(screen.queryByText(/^MEGA /)).not.toBeInTheDocument()
    })

    it('shows carousel dots for multiple offers', () => {
      renderDialog()
      const dots = screen.getAllByTestId('carousel-dot')
      expect(dots).toHaveLength(2)
    })

    it('marks first dot as active initially', () => {
      renderDialog()
      const dots = screen.getAllByTestId('carousel-dot')
      expect(dots[0]).toHaveClass('low-funds-dots__dot--active')
      expect(dots[1]).not.toHaveClass('low-funds-dots__dot--active')
    })

    it('sets up interval for auto-rotation', () => {
      // Verify the carousel auto-rotation is configured
      // The actual rotation is handled by setInterval with 8000ms
      // We test the interval is set up, not the animation transition
      const setIntervalSpy = vi.spyOn(global, 'setInterval')

      renderDialog()

      // Verify an 8-second interval was created for carousel rotation
      const call = setIntervalSpy.mock.calls.find((args) => args[1] === 8000)
      expect(call).toHaveLength(2)

      setIntervalSpy.mockRestore()
    })
  })

  describe('offer tile structure', () => {
    it('displays badge image', () => {
      renderDialog()
      const badge = screen.getAllByTestId('offer-badge')[0] as HTMLImageElement
      expect(badge).toBeInTheDocument()
      expect(badge.src).toContain('/assets/badges/')
    })

    it('displays gold coins amount and label', () => {
      renderDialog()
      expect(screen.getByText('50,000')).toBeInTheDocument()
      expect(screen.getByText('GOLD COINS')).toBeInTheDocument()
    })

    it('displays buy button with price', () => {
      renderDialog()
      expect(screen.getByText('$9.99')).toBeInTheDocument()
    })

    it('displays old price for discounted offers', () => {
      renderDialog()
      expect(screen.getByText('$14.99')).toBeInTheDocument()
    })

    it('displays SC benefit when sweepstakeMoney > 0', () => {
      renderDialog()
      expect(screen.getByText('Free SC 10')).toBeInTheDocument()
    })

    it('displays benefits bar with access items', () => {
      renderDialog()
      expect(screen.getByText('Access Live Chat')).toBeInTheDocument()
      expect(screen.getByText('Exclusive GC Games')).toBeInTheDocument()
    })
  })

  describe('purchase flow', () => {
    it('calls addGC with correct amount when buy button clicked', () => {
      renderDialog()

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      // Wait for the simulated processing (500ms)
      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(mockAddGC).toHaveBeenCalledWith(50000)
    })

    it('calls addSC when offer has sweepstakeMoney', () => {
      renderDialog()

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(mockAddSC).toHaveBeenCalledWith(10)
    })

    it('calls onClose after successful purchase', () => {
      const onClose = vi.fn()
      renderDialog({ onClose })

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(onClose).toHaveBeenCalled()
    })

    it('shows a keep-playing state after target-brand purchase', () => {
      mockBrand.id = 'jackpota'
      const onClose = vi.fn()
      renderDialog({ onClose })

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(mockAddGC).toHaveBeenCalledWith(50000)
      expect(mockAddSC).toHaveBeenCalledWith(10)
      expect(onClose).not.toHaveBeenCalled()
      expect(screen.getByTestId('low-on-funds-dialog-continue-state')).toHaveTextContent('Coins added')
      expect(
        screen.getByText('50,000 Gold Coins added. 10 Free SC granted as a promotional bonus.'),
      ).toBeInTheDocument()
      expect(screen.queryByTestId('low-on-funds-dialog-buy')).not.toBeInTheDocument()

      fireEvent.click(screen.getByTestId('low-on-funds-dialog-keep-playing'))
      expect(onClose).toHaveBeenCalledTimes(1)
    })

    it('disables buy button while processing', () => {
      renderDialog()

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      expect(buyButton).toBeDisabled()
    })

    it('cancels pending purchase when dialog closes before processing completes', () => {
      const onClose = vi.fn()
      const view = render(
        <MemoryRouter>
          <LowOnFundsDialog isOpen={true} onClose={onClose} currency='GC' />
        </MemoryRouter>,
      )

      const buyButton = screen.getByRole('button', { name: /\$9\.99/ })
      fireEvent.click(buyButton)

      view.rerender(
        <MemoryRouter>
          <LowOnFundsDialog isOpen={false} onClose={onClose} currency='GC' />
        </MemoryRouter>,
      )

      act(() => {
        vi.advanceTimersByTime(500)
      })

      expect(mockAddGC).not.toHaveBeenCalled()
      expect(mockAddSC).not.toHaveBeenCalled()
    })
  })

  describe('action buttons', () => {
    it('renders Play Unlimited button for GC mode', () => {
      renderDialog({ currency: 'GC' })
      expect(screen.getByText('PLAY UNLIMITED')).toBeInTheDocument()
    })

    it('renders Switch to GC button for SC mode', () => {
      renderDialog({ currency: 'SC' })
      expect(screen.getByText('SWITCH TO GC')).toBeInTheDocument()
    })

    it('renders Buy Gold Coins button for GC mode', () => {
      renderDialog({ currency: 'GC' })
      expect(screen.getByText('BUY GOLD COINS')).toBeInTheDocument()
    })

    it('renders Get Package button for SC mode', () => {
      renderDialog({ currency: 'SC' })
      expect(screen.getByText('GET PACKAGE')).toBeInTheDocument()
    })

    it('calls onClose when secondary action clicked', () => {
      const onClose = vi.fn()
      renderDialog({ onClose })

      fireEvent.click(screen.getByText('PLAY UNLIMITED'))
      expect(onClose).toHaveBeenCalled()
    })

    it('navigates to shop when primary action clicked', () => {
      const onClose = vi.fn()
      renderDialog({ onClose })

      fireEvent.click(screen.getByText('BUY GOLD COINS'))
      expect(onClose).toHaveBeenCalled()
      expect(mockNavigate).toHaveBeenCalledWith('/shop')
    })
  })

  describe('footer', () => {
    it('displays legal text', () => {
      renderDialog()
      expect(screen.getByText(/Must be 18\+ to play/)).toBeInTheDocument()
    })

    it('displays Terms of Use link', () => {
      renderDialog()
      expect(screen.getByText('Terms of Use')).toBeInTheDocument()
    })

    it('displays Sweepstakes Rules link', () => {
      renderDialog()
      expect(screen.getByText('Sweepstakes Rules')).toBeInTheDocument()
    })

    it('opens Terms of Use in a new tab', () => {
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
      renderDialog()

      fireEvent.click(screen.getByText('Terms of Use'))

      expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/terms')
      openSpy.mockRestore()
    })

    it('opens Sweepstakes Rules in a new tab', () => {
      const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
      renderDialog()

      fireEvent.click(screen.getByText('Sweepstakes Rules'))

      expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/sweepstakes-rules')
      openSpy.mockRestore()
    })
  })
})
