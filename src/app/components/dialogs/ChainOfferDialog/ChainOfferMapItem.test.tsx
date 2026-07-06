import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ChainOfferMapItem, type ChainOfferMapItemProps } from './ChainOfferMapItem'

const rewards = [{ type: 'GC' as const, amount: 1000 }]

const baseProps: ChainOfferMapItemProps = {
  id: 'item-1',
  name: 'Offer 1',
  position: 1,
  status: 'UNLOCKED',
  type: 'FREE',
  rewards,
}

describe('ChainOfferMapItem', () => {
  describe('background image', () => {
    it('sets background image from prop', () => {
      render(<ChainOfferMapItem {...baseProps} backgroundImage='https://cdn.example.com/offer-a.webp' />)

      const item = screen.getByTestId('chain-offer-map-item')
      expect(item.style.backgroundImage).toContain('offer-a.webp')
    })

    it('clears stale background image when backgroundImage prop is removed', () => {
      const { rerender } = render(
        <ChainOfferMapItem {...baseProps} backgroundImage='https://cdn.example.com/offer-a.webp' />,
      )

      const item = screen.getByTestId('chain-offer-map-item')
      expect(item.style.backgroundImage).toContain('offer-a.webp')

      rerender(<ChainOfferMapItem {...baseProps} />)

      expect(item.style.backgroundImage).toBe('')
    })
  })

  describe('button interaction', () => {
    it('calls onButtonClick with item id when UNLOCKED free item is clicked', () => {
      const onButtonClick = vi.fn()
      render(<ChainOfferMapItem {...baseProps} onButtonClick={onButtonClick} />)

      fireEvent.click(screen.getByRole('button', { name: 'Claim free offer' }))
      expect(onButtonClick).toHaveBeenCalledWith('item-1')
    })

    it('disables button when status is LOCKED', () => {
      render(<ChainOfferMapItem {...baseProps} status='LOCKED' />)
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
      expect(screen.getByTestId('chain-offer-map-lock-badge')).toHaveTextContent('Locked')
    })

    it('disables button when status is CLAIMED', () => {
      render(<ChainOfferMapItem {...baseProps} status='CLAIMED' />)
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
    })

    it('disables button when canInteract is false (offer completed)', () => {
      render(<ChainOfferMapItem {...baseProps} canInteract={false} />)
      const button = screen.getByRole('button')
      expect(button).toBeDisabled()
    })

    it('does not call onButtonClick when button is disabled', () => {
      const onButtonClick = vi.fn()
      render(<ChainOfferMapItem {...baseProps} status='LOCKED' onButtonClick={onButtonClick} />)

      fireEvent.click(screen.getByRole('button'))
      expect(onButtonClick).not.toHaveBeenCalled()
    })
  })

  describe('claimed overlay', () => {
    it('renders dark overlay when item is CLAIMED', () => {
      render(<ChainOfferMapItem {...baseProps} status='CLAIMED' />)
      expect(screen.getByTestId('chain-offer-claimed-overlay')).toBeInTheDocument()
    })

    it('does not render overlay when item is UNLOCKED', () => {
      render(<ChainOfferMapItem {...baseProps} status='UNLOCKED' />)
      expect(screen.queryByTestId('chain-offer-claimed-overlay')).not.toBeInTheDocument()
    })
  })

  describe('arrow divider', () => {
    it('shows text divider when isLast is false', () => {
      render(<ChainOfferMapItem {...baseProps} isLast={false} />)
      const divider = screen.getByTestId('chain-offer-arrow-divider')
      expect(divider).toHaveTextContent('Next')
    })

    it('hides divider when isLast is true', () => {
      render(<ChainOfferMapItem {...baseProps} isLast={true} />)
      expect(screen.queryByTestId('chain-offer-arrow-divider')).not.toBeInTheDocument()
    })
  })
})
