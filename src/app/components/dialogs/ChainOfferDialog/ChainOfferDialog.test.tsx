import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChainOfferDialog, type ChainOfferDialogProps } from './ChainOfferDialog'

vi.mock('@/app/providers')

const defaultItems: ChainOfferDialogProps['items'] = [
  {
    id: 'item-1',
    name: 'Offer 1',
    position: 1,
    status: 'UNLOCKED',
    type: 'FREE',
    rewards: [{ type: 'GC', amount: 5000 }],
  },
  {
    id: 'item-2',
    name: 'Offer 2',
    position: 2,
    status: 'LOCKED',
    type: 'PURCHASE',
    rewards: [{ type: 'SC', amount: 10 }],
    price: 4.99,
  },
]

function renderDialog(overrides: Partial<ChainOfferDialogProps> = {}) {
  const props: ChainOfferDialogProps = {
    isOpen: true,
    imageSrc: '/assets/images/chainoffer/header.webp',
    endTime: Date.now() + 60_000,
    title: 'Test Chain Offer',
    items: defaultItems,
    onClose: vi.fn(),
    ...overrides,
  }
  return render(<ChainOfferDialog {...props} />)
}

describe('ChainOfferDialog', () => {
  describe('rendering', () => {
    it('renders header image and title', () => {
      renderDialog()
      expect(screen.getByAltText('Test Chain Offer')).toBeInTheDocument()
    })

    it('renders action button for UNLOCKED item', () => {
      renderDialog()
      expect(screen.getByRole('button', { name: 'Claim free offer' })).toBeInTheDocument()
    })

    it('does not render when isOpen is false', () => {
      renderDialog({ isOpen: false })
      expect(screen.queryByText('Test Chain Offer')).not.toBeInTheDocument()
    })
  })

  describe('expired state', () => {
    it('disables item action buttons when the offer is already expired', () => {
      renderDialog({ endTime: Date.now() - 1000 })
      const actionButton = screen.getByRole('button', { name: 'Claim free offer' })
      expect(actionButton).toBeDisabled()
    })
  })

  describe('item interaction', () => {
    it('calls onItemButtonClick with item id when action button is clicked', () => {
      const onItemButtonClick = vi.fn()
      renderDialog({ onItemButtonClick })

      fireEvent.click(screen.getByRole('button', { name: 'Claim free offer' }))
      expect(onItemButtonClick).toHaveBeenCalledWith('item-1')
    })
  })

  describe('close', () => {
    it('calls onClose when close button is clicked', () => {
      const onClose = vi.fn()
      renderDialog({ onClose })

      fireEvent.click(screen.getByLabelText('Close modal'))
      expect(onClose).toHaveBeenCalledTimes(1)
    })
  })

  describe('terms', () => {
    it('renders terms link when termsUrl is provided', () => {
      renderDialog({ termsUrl: 'https://example.com/terms' })
      expect(screen.getByText('Terms & Conditions')).toBeInTheDocument()
    })

    it('does not render terms link when termsUrl is omitted', () => {
      renderDialog({ termsUrl: undefined })
      expect(screen.queryByText('Terms & Conditions')).not.toBeInTheDocument()
    })
  })
})
