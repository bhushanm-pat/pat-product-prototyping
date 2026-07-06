import { fireEvent, render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { INITIAL_BANK_ACCOUNTS, useBankAccountStore } from '@/app/stores/core/useBankAccountStore'
import { BankAccountsSection } from '@/demo-ui/components/sections/BankAccountsSection'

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

describe('BankAccountsSection', () => {
  beforeEach(() => {
    localStorage.clear()
    useBankAccountStore.getState().resetBankAccounts()
  })

  it('shows modified state with demo-ui warning token and resets accounts', () => {
    useBankAccountStore.getState().addBankAccount({
      accountId: 'bank-extra',
      accountNumber: '****0000',
      accountType: 'Checking',
      bankName: 'Demo Bank',
      holderName: 'D**** U****',
      isDefaultPayout: false,
      selected: false,
    })

    render(<BankAccountsSection />)
    fireEvent.click(screen.getByTestId('bank-accounts-section-toggle'))

    expect(screen.getByRole('status', { name: 'Bank accounts status' })).toHaveTextContent('Linked accounts')
    expect(screen.getByRole('group', { name: 'Linked bank accounts' })).toBeInTheDocument()
    expect(screen.getByText('State modified from initial')).toHaveClass('text-text-warning')

    fireEvent.click(screen.getByTestId('bank-accounts-section-reset'))

    expect(useBankAccountStore.getState().bankAccounts).toHaveLength(INITIAL_BANK_ACCOUNTS.length)
  })

  it('treats redemption default changes as modified state', () => {
    useBankAccountStore.getState().setRedemptionAccount('bank-002')

    render(<BankAccountsSection />)
    fireEvent.click(screen.getByTestId('bank-accounts-section-toggle'))

    expect(screen.getByText('Default redemption')).toBeInTheDocument()
    expect(screen.getByText('Wells Fargo')).toBeInTheDocument()
    expect(screen.getByTestId('bank-account-bank-001-payout-badge')).toHaveTextContent('PAYOUT')
    expect(screen.getByTestId('bank-account-bank-002-redemption-badge')).toHaveTextContent('REDEEM')
    expect(screen.getByText('State modified from initial')).toBeInTheDocument()
    expect(screen.getByTestId('bank-accounts-section-reset')).not.toBeDisabled()

    fireEvent.click(screen.getByTestId('bank-accounts-section-reset'))

    expect(useBankAccountStore.getState().redemptionAccountId).toBe('bank-001')
  })

  it('treats existing account detail changes as modified state', () => {
    useBankAccountStore.setState({
      bankAccounts: INITIAL_BANK_ACCOUNTS.map((account) =>
        account.accountId === 'bank-001' ? { ...account, bankName: 'Edited Chase' } : account,
      ),
    })

    render(<BankAccountsSection />)
    fireEvent.click(screen.getByTestId('bank-accounts-section-toggle'))

    expect(screen.getByText('Edited Chase ****7890')).toBeInTheDocument()
    expect(screen.getByText('State modified from initial')).toBeInTheDocument()
    expect(screen.getByTestId('bank-accounts-section-reset')).not.toBeDisabled()

    fireEvent.click(screen.getByTestId('bank-accounts-section-reset'))

    expect(useBankAccountStore.getState().bankAccounts[0]?.bankName).toBe('Chase')
  })

  it('surfaces stale default account ids instead of hiding them as none', () => {
    useBankAccountStore.setState({
      redemptionAccountId: 'bank-missing',
    })

    render(<BankAccountsSection />)
    fireEvent.click(screen.getByTestId('bank-accounts-section-toggle'))

    expect(screen.getByRole('status', { name: 'Bank accounts status' })).toHaveTextContent(
      'Default redemptionMissing bank-missing',
    )
    expect(screen.getByText('Missing bank-missing')).toHaveClass('text-text-warning')
    expect(screen.getByTestId('bank-accounts-section-reset')).not.toBeDisabled()
  })
})
