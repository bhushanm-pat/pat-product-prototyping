/**
 * RedeemPage tests.
 *
 * Verifies narrow-phone copy regressions in the logged-in SC-mode redeem mock.
 */

import { act, fireEvent, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import type { BankAccount } from '@/app/types/bankAccount'
import { renderWithMotion } from '@/tests/test-utils'

const mockState = vi.hoisted(
  (): {
    bankAccounts: BankAccount[]
    navigate: ReturnType<typeof vi.fn>
    selectedBankAccount: BankAccount
    setRedemptionAccount: ReturnType<typeof vi.fn>
    setSC: ReturnType<typeof vi.fn>
  } => {
    const selectedBankAccount: BankAccount = {
      accountId: 'bank-001',
      bankName: 'Chase',
      accountNumber: '****7890',
      holderName: 'J**** D****',
      accountType: 'Checking',
      isDefaultPayout: true,
      selected: false,
    }

    return {
      bankAccounts: [selectedBankAccount],
      navigate: vi.fn(),
      selectedBankAccount,
      setRedemptionAccount: vi.fn(),
      setSC: vi.fn(),
    }
  },
)

vi.mock('@/app/brands', () => ({
  useBrand: () => ({
    id: 'ace',
    label: 'Ace',
    logo: '/assets/images/brands/ace/logo.svg',
  }),
}))

vi.mock('@/app/stores/core/useWalletStore', () => ({
  useWalletBalance: () => ({ gc: 12_500, sc: 1_000 }),
  useWalletActions: () => ({ setSC: mockState.setSC }),
}))

vi.mock('@/app/stores/core/useBankAccountStore', () => ({
  useBankAccountData: () => ({
    bankAccounts: mockState.bankAccounts,
    redemptionAccountId: 'bank-001',
  }),
  useBankAccountActions: () => ({ setRedemptionAccount: mockState.setRedemptionAccount }),
}))

vi.mock('@/app/components/dialogs/RedeemDialog/StandardACHRedeemFlow', async () => {
  const { Button } = await vi.importActual<typeof import('@/app/components/ui/Button')>('@/app/components/ui/Button')

  return {
    StandardACHRedeemFlow: function MockRedeemBankFlow({
      onBack,
      onBankSelected,
    }: {
      onBack: () => void
      onBankSelected: (account: BankAccount) => void
    }) {
      return (
        <div data-testid='mock-redeem-bank-flow'>
          <p>Bank account selection</p>
          <Button
            variant='outline'
            size='sm'
            onClick={() => {
              onBankSelected(mockState.selectedBankAccount)
            }}
          >
            Select Chase ****7890
          </Button>
          <Button variant='outline' size='sm' onClick={onBack}>
            Back
          </Button>
        </div>
      )
    },
  }
})

vi.mock('@/shared/logger', () => ({
  logger: {
    warn: vi.fn(),
  },
}))

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom')
  return {
    ...actual,
    useNavigate: () => mockState.navigate,
  }
})

describe('RedeemPage', () => {
  beforeEach(() => {
    mockState.navigate.mockReset()
    mockState.setRedemptionAccount.mockReset()
    mockState.setSC.mockReset()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('allows the older-redemptions button to wrap on narrow phones', async () => {
    const { RedeemPage } = await import('../RedeemPage')

    renderWithMotion(<RedeemPage />)

    const historyButton = screen.getByRole('button', { name: 'VIEW OLDER REDEMPTION REQUESTS' })

    expect(historyButton).toHaveClass('h-auto')
    expect(historyButton).toHaveClass('py-2')
  })

  it('shows user-facing gift-card copy instead of integration placeholder copy', async () => {
    const { RedeemPage } = await import('../RedeemPage')

    renderWithMotion(<RedeemPage />)
    expect(screen.getByText('Will be emailed to your verified email')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'REDEEM GIFT CARDS' }))

    expect(screen.getByText(/Choose a digital gift card for delivery to your verified email/)).toBeInTheDocument()
    expect(screen.getByText(/Available brands and final delivery details/)).toBeInTheDocument()
    expect(screen.queryByText(/Prizeout widget/)).not.toBeInTheDocument()
    expect(screen.queryByText(/third-party integration/)).not.toBeInTheDocument()
    expect(screen.queryByText(/patrianna/i)).not.toBeInTheDocument()
  })

  it('submits a cash-prize redemption through the selected bank account', async () => {
    vi.useFakeTimers()
    const { RedeemPage } = await import('../RedeemPage')

    renderWithMotion(<RedeemPage />)
    fireEvent.click(screen.getByRole('button', { name: 'REDEEM CASH PRIZE' }))

    expect(screen.getByTestId('mock-redeem-bank-flow')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Select Chase ****7890' }))

    expect(screen.getByTestId('redeem-page-confirm')).toHaveTextContent('Confirm Redemption')
    expect(screen.getByText('SC 110.00')).toBeInTheDocument()
    expect(screen.getByText('$110.00')).toBeInTheDocument()
    expect(screen.getByText(/Chase \*\*\*\*7890/)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Confirm Redemption' }))

    expect(mockState.setRedemptionAccount).toHaveBeenCalledWith('bank-001')
    expect(mockState.setSC).not.toHaveBeenCalled()
    expect(screen.getByRole('button', { name: 'Processing...' })).toBeDisabled()

    act(() => {
      vi.advanceTimersByTime(2000)
    })

    expect(mockState.setSC).toHaveBeenCalledWith(890)
    expect(screen.getByText('Redemption Submitted!')).toBeInTheDocument()
    expect(screen.getByText(/Your redemption of SC 110\.00 \(\$110\.00\) has been submitted/)).toBeInTheDocument()
    expect(
      screen.getByText(/Funds will be deposited to Chase \*\*\*\*7890 within 3-5 business days/),
    ).toBeInTheDocument()
  })
})
