import { render, screen } from '@testing-library/react'
import { LazyMotion, domAnimation } from 'motion/react'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { PaymentSection } from '@/app/components/profile/PaymentSection/PaymentSection'
import { StandardACHPaymentSection } from '@/app/components/profile/PaymentSection/StandardACHPaymentSection'
import { useBankAccountStore } from '@/app/stores/core/useBankAccountStore'

function renderWithMotion(ui: React.ReactNode) {
  return render(<LazyMotion features={domAnimation}>{ui}</LazyMotion>)
}

/**
 * Both creator payment sections share BasePaymentSection. These tests lock in the
 * section-specific differences (testid prefix, method badge, subtitle copy) that the
 * dedupe must preserve, driving both wrappers from the same shared store state.
 */
describe('PaymentSection wrappers', () => {
  beforeEach(() => {
    useBankAccountStore.getState().resetBankAccounts()
  })
  afterEach(() => {
    useBankAccountStore.getState().resetBankAccounts()
  })

  describe('empty store state', () => {
    beforeEach(() => {
      useBankAccountStore.setState({ bankAccounts: [], creatorPayoutAccountId: null })
    })

    it('renders the PaymentSection empty-state testid, subtitle, and no method badge', () => {
      renderWithMotion(<PaymentSection />)

      expect(screen.getByTestId('payment-section-add-bank-account')).toBeInTheDocument()
      expect(screen.queryByTestId('standard-achpayment-section-add-bank-account')).not.toBeInTheDocument()
      expect(screen.getByText('Bank account for receiving creator earnings')).toBeInTheDocument()
      expect(screen.queryByText('Standard ACH')).not.toBeInTheDocument()
    })

    it('renders the StandardACH empty-state testid, ACH subtitle, and method badge', () => {
      renderWithMotion(<StandardACHPaymentSection />)

      expect(screen.getByTestId('standard-achpayment-section-add-bank-account')).toBeInTheDocument()
      expect(screen.queryByTestId('payment-section-add-bank-account')).not.toBeInTheDocument()
      expect(screen.getByText('Bank account for receiving creator earnings via ACH transfer')).toBeInTheDocument()
      expect(screen.getByText('Standard ACH')).toBeInTheDocument()
    })
  })

  describe('seeded default-account state', () => {
    it('renders distinct add-bank-account testids from the same default-account store state', () => {
      const { unmount } = renderWithMotion(<PaymentSection />)
      expect(screen.getByTestId('payment-section-add-bank-account-3')).toBeInTheDocument()
      unmount()

      renderWithMotion(<StandardACHPaymentSection />)
      expect(screen.getByTestId('standard-achpayment-section-add-bank-account-3')).toBeInTheDocument()
      expect(screen.getByText('Standard ACH')).toBeInTheDocument()
    })
  })
})
