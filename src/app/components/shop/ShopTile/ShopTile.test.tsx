/**
 * ShopTile V2 Component Tests
 *
 * Tests the redesigned ShopTile component rendering and interactions.
 * @see frontend/b2-playfame-ui/src/components/ShopTile/redesign/index.tsx
 */

import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { ShopTile } from './ShopTile'
import type { ProcessedShopOffer } from '@/app/types/shop'

const createMockOffer = (overrides: Partial<ProcessedShopOffer> = {}): ProcessedShopOffer => ({
  code: 'test-offer',
  title: 'Test Offer',
  goldMoney: 10000,
  sweepstakeMoney: 5,
  price: 4.99,
  currency: 'USD',
  basePrice: 4.99,
  baseCurrency: 'USD',
  platform: 'web',
  offerType: 'permanent',
  priority: 11,
  showStickybar: false,
  showTimeLeft: false,
  freeSpins: 0,
  tags: [],
  vipLevel: 0,
  vipPoints: 45,
  homepageBannerImageUrl: '',
  bannerImageUrl: '',
  popUpImageUrl: '',
  specialOfferUrl: '',
  specialEventOffer: {
    iconImageUrl: '',
    backgroundImageUrl: '',
    backgroundBorder: '',
  },
  badgeType: 'coins',
  isVip: false,
  isSpecial: false,
  headerText: 'GOLD COINS PACKAGE',
  formattedGoldCoins: '10,000',
  formattedSweepCoins: 'FREE SC 5',
  formattedPrice: '$4.99',
  ...overrides,
})

describe('ShopTile', () => {
  describe('rendering', () => {
    it('renders the gold coin amount', () => {
      const offer = createMockOffer({ formattedGoldCoins: '50,000' })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('50,000')).toBeInTheDocument()
    })

    it('renders the "Gold Coins" sublabel', () => {
      const offer = createMockOffer()
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('Gold Coins')).toBeInTheDocument()
    })

    it('renders the display tag text in the header band', () => {
      const offer = createMockOffer({ tags: ['special_offer', 'MEGA OFFER'] })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('MEGA OFFER')).toBeInTheDocument()
    })

    it('renders default tag when no display tags', () => {
      const offer = createMockOffer({ tags: [] })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('Gold Coins Package')).toBeInTheDocument()
    })

    it('renders the price on the buy button', () => {
      const offer = createMockOffer({ formattedPrice: '$9.99' })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('$9.99')).toBeInTheDocument()
    })

    it('renders the SC pill when sweepstakeMoney is present', () => {
      const offer = createMockOffer({ sweepstakeMoney: 10 })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText(/FREE SC 10/)).toBeInTheDocument()
    })

    it('does not render SC pill when sweepstakeMoney is 0', () => {
      const offer = createMockOffer({ sweepstakeMoney: 0 })
      render(<ShopTile offer={offer} />)

      expect(screen.queryByText(/FREE SC/)).not.toBeInTheDocument()
    })

    it('does not render SC pill when sweepstakeMoney is undefined', () => {
      const offer = createMockOffer({ sweepstakeMoney: undefined })
      render(<ShopTile offer={offer} />)

      expect(screen.queryByText(/FREE SC/)).not.toBeInTheDocument()
    })

    it('renders the old price with "Was" prefix inside button', () => {
      const offer = createMockOffer({ formattedOldPrice: '$24.99' })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('Was $24.99')).toBeInTheDocument()
    })

    it('renders the offer icon image with correct coin level', () => {
      const offer = createMockOffer({ badgeType: 'coins', goldMoney: 10000 })
      render(<ShopTile offer={offer} />)

      const images = screen.getAllByRole('presentation', { hidden: true })
      const badgeIcon = images.find((img) => (img as HTMLImageElement).src.includes('CoinsLevel'))
      expect(badgeIcon).toHaveAttribute('src', '/assets/images/shop/CoinsLevel3.webp')
    })

    it('renders free spins pill when present in tags', () => {
      const offer = createMockOffer({ tags: ['+10 Free Spins'] })
      render(<ShopTile offer={offer} />)

      expect(screen.getByText('+10 FREE SPINS')).toBeInTheDocument()
    })

    it('does not render free spins pill when no free spins tag', () => {
      const offer = createMockOffer({ tags: ['some_other_tag'] })
      render(<ShopTile offer={offer} />)

      expect(screen.queryByText(/FREE SPINS/)).not.toBeInTheDocument()
    })
  })

  describe('VIP variant', () => {
    it('applies VIP root class when isVip is true', () => {
      const offer = createMockOffer({
        isVip: true,
        badgeType: 'ruby',
        tags: ['vip_offer', 'VIP Offer - 33% EXTRA'],
      })
      render(<ShopTile offer={offer} />)

      expect(screen.getByTestId('shop-tile').className).toMatch(/stv2--vip/)
    })

    it('applies VIP tag header class', () => {
      const offer = createMockOffer({ isVip: true, tags: ['vip_offer'] })
      render(<ShopTile offer={offer} />)

      expect(screen.getByTestId('shop-tile').className).toMatch(/stv2--vip/)
    })

    it('does not apply VIP class when isVip is false', () => {
      const offer = createMockOffer({ isVip: false })
      render(<ShopTile offer={offer} />)

      expect(screen.getByTestId('shop-tile').className).not.toMatch(/stv2--vip/)
    })
  })

  describe('special variant', () => {
    it('applies special class when isSpecial and not VIP', () => {
      const offer = createMockOffer({
        isSpecial: true,
        isVip: false,
        badgeType: 'medal',
        tags: ['special_offer', '50% OFF BUNDLE'],
      })
      render(<ShopTile offer={offer} />)

      expect(screen.getByTestId('shop-tile').className).toMatch(/stv2--special/)
    })

    it('VIP wins over special when both are true', () => {
      const offer = createMockOffer({
        isSpecial: true,
        isVip: true,
        tags: ['vip_offer', 'special_offer'],
      })
      render(<ShopTile offer={offer} />)

      expect(screen.getByTestId('shop-tile').className).not.toMatch(/stv2--special/)
      expect(screen.getByTestId('shop-tile').className).toMatch(/stv2--vip/)
    })
  })

  describe('carousel variant', () => {
    it('applies carousel class when variant is carousel', () => {
      const offer = createMockOffer()
      render(<ShopTile offer={offer} variant='carousel' />)

      expect(screen.getByTestId('shop-tile').className).toMatch(/stv2--carousel/)
    })

    it('does not apply carousel class for grid variant', () => {
      const offer = createMockOffer()
      render(<ShopTile offer={offer} variant='grid' />)

      expect(screen.getByTestId('shop-tile').className).not.toMatch(/stv2--carousel/)
    })
  })

  describe('interactions', () => {
    it('calls onBuy when the buy button is clicked', () => {
      const onBuy = vi.fn()
      const offer = createMockOffer()
      render(<ShopTile offer={offer} onBuy={onBuy} />)

      const buyButton = screen.getByRole('button')
      fireEvent.click(buyButton)

      expect(onBuy).toHaveBeenCalledTimes(1)
      expect(onBuy).toHaveBeenCalledWith(offer)
    })

    it('does not throw when onBuy is not provided', () => {
      const offer = createMockOffer()
      render(<ShopTile offer={offer} />)

      const buyButton = screen.getByRole('button')
      expect(() => fireEvent.click(buyButton)).not.toThrow()
    })
  })
})
