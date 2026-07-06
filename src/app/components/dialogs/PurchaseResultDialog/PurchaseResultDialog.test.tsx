import { fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { PurchaseErrorDialog, PurchaseSuccessDialog } from './PurchaseResultDialog'

vi.mock('@/app/providers')
vi.mock('@/app/brands')

describe('PurchaseSuccessDialog', () => {
  it('shows purchased items, total paid, and bank statement brand copy', () => {
    render(
      <PurchaseSuccessDialog
        isOpen={true}
        onClose={() => {}}
        onContinue={() => {}}
        purchasedItems={[
          { type: 'GC', amount: 12_500 },
          { type: 'SC', amount: 40 },
          { type: 'FS', amount: 5 },
          { type: 'XP', amount: 1_250 },
        ]}
        totalSpent='$19.99'
      />,
    )

    expect(screen.getByText('Gold Coins')).toBeInTheDocument()
    expect(screen.getByText('+12,500')).toBeInTheDocument()
    expect(screen.getByText('Sweepstake Coins')).toBeInTheDocument()
    expect(screen.getByText('+40')).toBeInTheDocument()
    expect(screen.getByText('Free Spins')).toBeInTheDocument()
    expect(screen.getByText('+5')).toBeInTheDocument()
    expect(screen.getByText('XP Points')).toBeInTheDocument()
    expect(screen.getByText('+1,250')).toBeInTheDocument()
    expect(screen.getByText('Total paid')).toBeInTheDocument()
    expect(screen.getByText('$19.99')).toBeInTheDocument()
    expect(screen.getByText('This purchase will appear on your bank statement as "PlayFame"')).toBeInTheDocument()
  })

  it('calls onContinue before onClose when continuing', () => {
    const onClose = vi.fn()
    const onContinue = vi.fn()

    render(
      <PurchaseSuccessDialog
        isOpen={true}
        onClose={onClose}
        onContinue={onContinue}
        purchasedItems={[{ type: 'GC', amount: 1_000 }]}
        totalSpent='$4.99'
      />,
    )

    fireEvent.click(screen.getByTestId('purchase-result-dialog-continue'))

    expect(onContinue).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(onContinue.mock.invocationCallOrder[0] ?? 0).toBeLessThan(onClose.mock.invocationCallOrder[0] ?? 0)
  })
})

describe('PurchaseErrorDialog', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('opens support page in a hardened new tab', () => {
    const openSpy = vi.spyOn(window, 'open').mockImplementation(() => null)

    render(<PurchaseErrorDialog isOpen={true} onClose={() => {}} description='Your payment could not be processed.' />)

    fireEvent.click(screen.getByRole('button', { name: 'Contact Us' }))

    expect(openSpy).toHaveOpenedSecureTab('https://www.playfame.com/support')
  })
})
