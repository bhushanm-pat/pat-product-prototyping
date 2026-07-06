/**
 * FlashOfferDialog Component Tests
 *
 * Tests the three views (Offer, Checkout, Processing), reward grid layouts,
 * element ordering, pricing display, and user interactions.
 */

import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, within } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { FlashOfferDialog } from './FlashOfferDialog'
import { useFlashOfferStore } from '@/app/stores/offers/useFlashOfferStore'
import type { ResolvedFlashOffer, RewardItem } from '@/app/types/flash-offer'

vi.mock('@/app/providers')
vi.mock('@/app/brands')

const mockAddGC = vi.fn()
const mockAddSC = vi.fn()
vi.mock('@/app/stores/core/useWalletStore', () => ({
  useWalletActions: () => ({ addGC: mockAddGC, addSC: mockAddSC }),
}))

const mockOpenDialog = vi.fn()
vi.mock('@/app/stores/features/useUIStore', () => ({
  useDialogActions: () => ({ openDialog: mockOpenDialog }),
}))

function Wrapper({ children }: { children: React.ReactNode }) {
  return <LazyMotion features={domAnimation}>{children}</LazyMotion>
}

function makeRewards(count: 1 | 2 | 3 | 4): RewardItem[] {
  const all: RewardItem[] = [
    { type: 'gc', label: 'Gold Coins', amount: '200K', icon: '/assets/images/icons/goldcoins.webp' },
    { type: 'sc', label: 'Free Sweepstake Coins', amount: '20', icon: '/assets/images/icons/sc.webp' },
    { type: 'free-spins', label: 'Free Spins', amount: '10', icon: '/assets/images/rewards/free-spins.webp' },
    {
      type: 'random-reward',
      label: 'Mystery Chest',
      amount: '1',
      icon: '/assets/images/random-rewards/wheel/present.webp',
    },
  ]
  return all.slice(0, count)
}

function makeOffer(overrides: Partial<ResolvedFlashOffer> = {}): ResolvedFlashOffer {
  return {
    instanceId: 'io_test_2',
    offerCode: 'TEST_OFFER',
    templateCode: 'TEST_OFFER',
    title: 'Quick Deal',
    tagline: 'LIMITED TIME!',
    gcAmount: 200_000,
    scAmount: 20,
    price: 49.99,
    currency: 'USD',
    oldPrice: 99.99,
    freeSpins: 10,
    hasRandomReward: true,
    rewards: makeRewards(4),
    ttlSeconds: 30,
    tier: 2,
    tierIndex: 2,
    lowerBound: 15,
    upperBound: 50,
    campaignCode: 'test-campaign',
    validityWindowHours: 24,
    claimExpirySeconds: 30,
    ...overrides,
  }
}

function setStoreToShowing(offer?: ResolvedFlashOffer) {
  const o = offer ?? makeOffer()
  useFlashOfferStore.setState({
    status: 'showing',
    offer: o,
    expiresAt: Date.now() + o.ttlSeconds * 1000,
    pausedRemainingMs: null,
    lastPurchase: null,
  })
}

function setStoreToCheckout(offer?: ResolvedFlashOffer) {
  const o = offer ?? makeOffer()
  useFlashOfferStore.setState({
    status: 'checkout',
    offer: o,
    expiresAt: null,
    pausedRemainingMs: 15_000,
    lastPurchase: null,
  })
}

describe('FlashOfferDialog', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    useFlashOfferStore.getState().reset()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
    useFlashOfferStore.getState().reset()
  })

  describe('OfferView', () => {
    it('renders nothing when store is idle', () => {
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )
      expect(screen.queryByTestId('flash-offer-reward-grid')).not.toBeInTheDocument()
    })

    it('renders offer view when status is showing', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      expect(screen.getByTestId('flash-offer-title')).toHaveTextContent('Quick Deal')
      expect(screen.getByTestId('flash-offer-tagline')).toHaveTextContent('LIMITED TIME!')
      expect(screen.getByTestId('modal-content')).toHaveClass('flash-offer__content')
      expect(screen.getByTestId('modal-close-modal')).toHaveClass('flash-offer__close')
      expect(screen.getByTestId('flash-offer-dialog-start-checkout')).toHaveClass('flash-offer__primary-action')
    })

    it('renders elements in Figma order: timer → tagline → title', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const timer = screen.getByTestId('flash-offer-timer')
      const tagline = screen.getByTestId('flash-offer-tagline')
      const title = screen.getByTestId('flash-offer-title')

      // compareDocumentPosition bitmask 4 = DOCUMENT_POSITION_FOLLOWING
      const FOLLOWING = 4
      expect(timer.compareDocumentPosition(tagline) & FOLLOWING).toBe(FOLLOWING)
      expect(tagline.compareDocumentPosition(title) & FOLLOWING).toBe(FOLLOWING)
    })

    it('shows discount badge when oldPrice exists', () => {
      setStoreToShowing(makeOffer({ oldPrice: 99.99, price: 49.99 }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      expect(screen.getByTestId('flash-offer-discount-badge')).toHaveTextContent('50% OFF')
    })

    it('hides discount badge when no oldPrice', () => {
      setStoreToShowing(makeOffer({ oldPrice: undefined }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      expect(screen.queryByTestId('flash-offer-discount-badge')).toBeNull()
    })

    it('shows pricing with old price strikethrough and current price', () => {
      setStoreToShowing(makeOffer({ oldPrice: 99.99, price: 49.99 }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const pricing = screen.getByTestId('flash-offer-pricing')
      expect(pricing).toHaveTextContent('was')
      expect(pricing).toHaveTextContent('$99.99')
      expect(pricing).toHaveTextContent('$49.99')
    })

    it('shows savings with icon when oldPrice exists', () => {
      setStoreToShowing(makeOffer({ oldPrice: 99.99, price: 49.99 }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const savings = screen.getByTestId('flash-offer-savings')
      expect(savings).toHaveTextContent('You save $50.00')
    })

    it('hides savings when no oldPrice', () => {
      setStoreToShowing(makeOffer({ oldPrice: undefined }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      expect(screen.queryByTestId('flash-offer-savings')).toBeNull()
    })

    it('renders buy button with price', () => {
      setStoreToShowing(makeOffer({ price: 49.99 }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const button = screen.getByTestId('flash-offer-dialog-start-checkout')
      expect(button).toHaveTextContent('BUY NOW — $49.99')
    })

    it('renders benefits in correct order: Live Chat first, Exclusive GC second', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const liveChat = screen.getByText('Live Chat Access')
      const exclusive = screen.getByText('Exclusive GC Games')

      const FOLLOWING = 4
      expect(liveChat.compareDocumentPosition(exclusive) & FOLLOWING).toBe(FOLLOWING)
    })

    it('renders benefit markers without image or svg icons', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const benefits = screen.getByTestId('flash-offer-benefits')
      expect(within(benefits).getByText('Chat')).toBeInTheDocument()
      expect(within(benefits).getByText('VIP')).toBeInTheDocument()
      expect(within(benefits).queryByRole('img')).not.toBeInTheDocument()
    })

    it('calls dismiss when "No thanks" is clicked', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      fireEvent.click(screen.getByTestId('flash-offer-dialog-dismiss'))
      expect(useFlashOfferStore.getState().status).not.toBe('showing')
    })

    it('transitions to checkout when buy button is clicked', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      fireEvent.click(screen.getByTestId('flash-offer-dialog-start-checkout'))
      expect(useFlashOfferStore.getState().status).toBe('checkout')
    })
  })

  describe('Reward Grid', () => {
    it('renders 2-reward grid with 2 items side-by-side', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(2), freeSpins: undefined, hasRandomReward: false }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const grid = screen.getByTestId('flash-offer-reward-grid')
      expect(grid).toHaveClass('flash-offer__reward-grid--2col')

      const items = screen.getAllByTestId('flash-offer-reward-item')
      expect(items).toHaveLength(2)
      expect(items[0]).toHaveAttribute('data-reward-type', 'gc')
      expect(items[1]).toHaveAttribute('data-reward-type', 'sc')
    })

    it('renders 1-reward grid with full-width item', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(1), freeSpins: undefined, hasRandomReward: false }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const grid = screen.getByTestId('flash-offer-reward-grid')
      expect(grid).toHaveClass('flash-offer__reward-grid--1')

      const items = screen.getAllByTestId('flash-offer-reward-item')
      expect(items).toHaveLength(1)
      expect(items[0]).toHaveClass('flash-offer__reward-item--full')
    })

    it('renders 3-reward grid with full-width top + two-column bottom', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(3), hasRandomReward: false }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const grid = screen.getByTestId('flash-offer-reward-grid')
      expect(grid).toHaveClass('flash-offer__reward-grid--3')

      const items = screen.getAllByTestId('flash-offer-reward-item')
      expect(items).toHaveLength(3)
      expect(items[0]).toHaveClass('flash-offer__reward-item--full')
      expect(items[0]).toHaveAttribute('data-reward-type', 'gc')
    })

    it('renders 4-reward grid in 2×2 layout', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(4) }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const grid = screen.getByTestId('flash-offer-reward-grid')
      expect(grid).toHaveClass('flash-offer__reward-grid--2col')

      const items = screen.getAllByTestId('flash-offer-reward-item')
      expect(items).toHaveLength(4)
      expect(items.map((el) => el.getAttribute('data-reward-type'))).toEqual([
        'gc',
        'sc',
        'free-spins',
        'random-reward',
      ])
    })

    it('displays correct amount and label for each reward', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(4) }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const items = screen.getAllByTestId('flash-offer-reward-item')

      expect(items[0]).toHaveTextContent('200K')
      expect(items[0]).toHaveTextContent('Gold Coins')

      expect(items[1]).toHaveTextContent('20')
      expect(items[1]).toHaveTextContent('Free Sweepstake Coins')

      expect(items[2]).toHaveTextContent('10')
      expect(items[2]).toHaveTextContent('Free Spins')

      expect(items[3]).toHaveTextContent('1')
      expect(items[3]).toHaveTextContent('Mystery Chest')
    })

    it('renders reward icons as images', () => {
      setStoreToShowing(makeOffer({ rewards: makeRewards(2) }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      expect(screen.getByRole('img', { name: 'Gold Coins' })).toBeInTheDocument()
      expect(screen.getByRole('img', { name: 'Free Sweepstake Coins' })).toBeInTheDocument()
    })
  })

  describe('CheckoutView', () => {
    it('shows timer paused with remaining seconds', () => {
      setStoreToCheckout()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const checkoutView = screen.getByTestId('flash-offer-checkout-view')
      expect(checkoutView).toHaveTextContent('Timer paused')
      expect(checkoutView).toHaveTextContent('15s remaining')
    })

    it('renders all rewards in order summary', () => {
      setStoreToCheckout(makeOffer({ rewards: makeRewards(4) }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const checkoutView = screen.getByTestId('flash-offer-checkout-view')
      expect(checkoutView).toHaveTextContent('Gold Coins')
      expect(checkoutView).toHaveTextContent('Free Sweepstake Coins')
      expect(checkoutView).toHaveTextContent('Free Spins')
      expect(checkoutView).toHaveTextContent('Mystery Chest')
    })

    it('shows benefits as included in order summary', () => {
      setStoreToCheckout()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const checkoutView = screen.getByTestId('flash-offer-checkout-view')
      expect(checkoutView).toHaveTextContent('Live Chat Access')
      expect(checkoutView).toHaveTextContent('Exclusive GC Games')
      expect(checkoutView).toHaveTextContent('Included')
    })

    it('shows total price', () => {
      setStoreToCheckout(makeOffer({ price: 49.99 }))
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const checkoutView = screen.getByTestId('flash-offer-checkout-view')
      expect(checkoutView).toHaveTextContent('$49.99')
      expect(checkoutView).toHaveTextContent('Total')
    })

    it('transitions to processing on confirm purchase', () => {
      setStoreToCheckout()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      fireEvent.click(screen.getByTestId('flash-offer-dialog-confirm-purchase'))
      expect(useFlashOfferStore.getState().status).toBe('processing')
    })

    it('returns to showing on cancel', () => {
      setStoreToCheckout()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      fireEvent.click(screen.getByTestId('flash-offer-dialog-cancel-checkout'))
      expect(useFlashOfferStore.getState().status).toBe('showing')
    })
  })

  describe('CountdownTimer', () => {
    it('renders timer with seconds display', () => {
      setStoreToShowing()
      render(
        <Wrapper>
          <FlashOfferDialog />
        </Wrapper>,
      )

      const timer = screen.getByTestId('flash-offer-timer')
      expect(timer).toHaveTextContent(/\d+s/)
    })
  })
})
