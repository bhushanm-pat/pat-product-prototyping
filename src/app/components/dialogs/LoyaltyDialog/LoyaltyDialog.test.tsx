import { render, screen, fireEvent } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { LoyaltyDialog } from './LoyaltyDialog'

vi.mock('@/app/providers')

function renderDialog(props: Partial<React.ComponentProps<typeof LoyaltyDialog>> = {}) {
  const defaultProps: React.ComponentProps<typeof LoyaltyDialog> = {
    isOpen: true,
    onClose: vi.fn(),
    levelType: 'NAMED',
    levelCurrent: {
      rank: 1,
      name: 'Newcomer',
      icon: '/assets/images/loyalty/levels/newcomer.webp',
    },
    levelNext: {
      rank: 2,
      name: 'Rising Star',
      icon: '/assets/images/loyalty/levels/rising_star.webp',
    },
    progressPercentage: 42,
    xpCurrent: 1250,
    xpVariant: {
      variantName: 'FamePoints',
      variantAbbreviation: 'FP',
    },
    detailsUrl: 'https://www.playfame.com/loyalty-program',
    termsUrl: 'https://www.playfame.com/terms',
  }

  return render(<LoyaltyDialog {...defaultProps} {...props} />)
}

describe('LoyaltyDialog', () => {
  it('opens details URL when Learn More is clicked', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Learn More' }))

    expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/loyalty-program')
    openSpy.mockRestore()
  })

  it('opens terms URL when Terms & Conditions is clicked', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)
    renderDialog()

    fireEvent.click(screen.getByRole('button', { name: 'Terms & Conditions' }))

    expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/terms')
    openSpy.mockRestore()
  })

  it('applies custom className to modal content', () => {
    renderDialog({ className: 'loyalty-test-class' })
    expect(screen.getByTestId('modal-content')).toHaveClass('loyalty-test-class')
  })

  it('does not render terms button when termsUrl is omitted', () => {
    renderDialog({ termsUrl: undefined })
    expect(screen.queryByRole('button', { name: 'Terms & Conditions' })).not.toBeInTheDocument()
  })
})
